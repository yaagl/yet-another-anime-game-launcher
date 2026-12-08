import { join } from "path-browserify";
import { getCustomEnvironmentVariables, type Config } from "@config";
import { dxmtFrameRateOverride } from "@config/dxmt-refresh-rate";
import { normalizeHttpProxy } from "@config/proxy";
import type { Server } from "@constants";
import type { Locale } from "@locale";
import { createLogFileTail } from "@logging/game-log-tail";
import { log } from "@logging/logger";
import {
  readBinary,
  removeFileIfExists,
  resolve,
  writeBinary,
  writeFile,
} from "@platform/neutralino";
import { utf16le } from "@runtime/binary";
import { mkdirp } from "@runtime/macos-filesystem";
import type { Storage } from "@runtime/storage";
import {
  blockPrivilegedHosts,
  legacyBlockHosts,
} from "@system/privileged-hosts";
import { TaskFailedError, type TaskProgram } from "@tasks/task-program";
import type { Wine } from "@wine";
import { checkAndDownloadReshade } from "@wine/runtime-resources";
import type { Aria2 } from "@aria2";
import { getGameRegistryKey } from "../../game-data-paths";
import { GameAlreadyRunningError } from "../../launch-errors";
import {
  WEBVIEW_RENDER_METHOD_ABTEST_PREFIX,
  WEBVIEW_RENDER_METHOD_VALUE,
} from "../../secret";
import { buildBlockHosts } from "../block-hosts";
import {
  applyRuntimeReplacements,
  hasRuntimeReplacementJournal,
  patchProgram,
  patchRevertProgram,
  revertRuntimeReplacements,
} from "../patch";

async function fixWebview(wine: Wine, server: Server) {
  const key = getGameRegistryKey(server.id);
  if (!key) return;

  const reg = [
    `Windows Registry Editor Version 5.00`,
    ``,
    `[${key}]`,
    `"${WEBVIEW_RENDER_METHOD_VALUE}"=-`,
  ];

  try {
    await wine.exec("reg", ["query", key], {}, resolve("fix_webview.log"));

    // the output contains malformed CJK characters
    const decoder = new TextDecoder("utf-8", { fatal: false });
    const output = decoder.decode(await readBinary(resolve("fix_webview.log")));

    for (let line of output.split("\n")) {
      line = line.trim();
      if (line.startsWith(WEBVIEW_RENDER_METHOD_ABTEST_PREFIX)) {
        const abtest = line.split(" ", 2)[0];
        reg.push(`"${abtest}"=-`);
      }
    }
  } catch (e: unknown) {
    return;
  }

  await writeBinary(resolve("fix_webview.reg"), utf16le(reg.join("\r\n")));
  await wine.exec(
    "reg",
    ["import", `${wine.toWinePath(resolve("./fix_webview.reg"))}`],
    {},
    "/dev/null"
  );
}

function resolutionArguments(config: Config) {
  if (!config.resolutionCustom) return [];
  const { resolutionWidth, resolutionHeight } = config;
  if (
    ![resolutionWidth, resolutionHeight].every(value =>
      /^[1-9]\d{0,4}$/.test(value)
    )
  ) {
    throw new TaskFailedError(
      "The window width and height must be positive integers."
    );
  }
  return [
    "-screen-width",
    resolutionWidth,
    "-screen-height",
    resolutionHeight,
    "-screen-fullscreen",
    "0",
  ];
}

export async function restoreHygRuntimeFiles(
  directory: string,
  wine: Wine,
  locale: Locale
) {
  if (!directory || !(await hasRuntimeReplacementJournal(directory))) return;
  if (!(await wine.waitForWineServerExit({ timeoutMs: 5_000 }))) {
    throw new TaskFailedError(
      locale.currentLanguage.startsWith("zh")
        ? "请关闭游戏后再试，启动器需要先还原运行时替换的文件。"
        : "Close the game before retrying so the launcher can restore its original files."
    );
  }
  await revertRuntimeReplacements(directory);
}

export async function* launchHygProgram({
  aria2,
  gameDir,
  config,
  locale,
  server,
  storage,
  wine,
}: {
  aria2: Aria2;
  gameDir: string;
  config: Config;
  locale: Locale;
  server: Server;
  storage: Storage;
  wine: Wine;
}): TaskProgram {
  const chinese = locale.currentLanguage.startsWith("zh");
  const backend = wine.attributes.renderBackend;
  if (backend !== "dxmt" && backend !== "d3dmetal") {
    throw new TaskFailedError(
      chinese
        ? "请为此游戏选择支持 DXMT 或 D3DMetal 的 Wine。"
        : "Choose a Wine runtime with DXMT or D3DMetal for this game."
    );
  }
  const executable = join(gameDir, server.executable);
  const monitor = wine.createGameProcessMonitor(executable, {
    exitOnWindowClose: config.exitOnWindowClose === true,
  });
  if (await monitor.isRunning()) throw new GameAlreadyRunningError(executable);
  const args = resolutionArguments(config);
  const blockHosts = config.blockNet ? buildBlockHosts(config, []) : [];
  const dxmt = backend === "dxmt";
  const reshade = dxmt && config.reshade;
  yield ["setUndeterminedProgress"];
  yield ["setStateText", "GAME_STARTING"];
  await restoreHygRuntimeFiles(gameDir, wine, locale);
  if (reshade) {
    yield* checkAndDownloadReshade(aria2, wine, gameDir);
  }
  await fixWebview(wine, server);
  await wine.setProps(config);
  const logDir = resolve("logs");
  const runId = `${server.id}-${Date.now()}`;
  const diagnosticsDir = join(wine.prefix, "yaaglm-logs", server.id, runId);
  await mkdirp(logDir);
  await mkdirp(diagnosticsDir);
  const unityLog = join(diagnosticsDir, "Player.log");
  const launchScript = join(logDir, `${runId}.bat`);
  const logfile = join(logDir, `game_${runId}.log`);
  const controller = new AbortController();
  let stopLogTail: (() => void) | undefined;
  let preparedDxmt = false;
  let replacedFiles = false;
  let deferRuntimeRecovery = false;

  function launchError(reason: string) {
    return new TaskFailedError(
      chinese
        ? `${reason}\n游戏日志：${unityLog}\nWine 日志：${logfile}`
        : `${reason}\nGame log: ${unityLog}\nWine log: ${logfile}`
    );
  }

  async function finishWineSession() {
    try {
      await wine.waitUntilServerOff(5_000);
    } catch (error) {
      deferRuntimeRecovery = true;
      throw error;
    }
  }

  async function failLaunch(reason: string): Promise<never> {
    controller.abort();
    try {
      await finishWineSession();
    } catch (error) {
      await log(
        `[hyg] Wine cleanup ended after startup failure: ${String(error)}`
      );
    }
    throw launchError(reason);
  }

  const graphicsFailure = chinese
    ? "Direct3D 11 初始化失败。请检查此游戏使用的 Wine 和渲染后端。"
    : "Direct3D 11 initialization failed. Check this game's Wine runtime and graphics backend.";
  try {
    await writeFile(
      launchScript,
      [
        "@echo off",
        "setlocal DisableDelayedExpansion",
        'cd /d "%YAAGLM_GAME_DIR%" || exit /b 1',
        `"%YAAGLM_GAME_EXE%" -force-d3d11 -logFile "%YAAGLM_GAME_LOG%" ${args.join(
          " "
        )}`,
        "",
      ].join("\r\n")
    );
    if (
      config.runtimeReplacementsEnabled &&
      config.runtimeReplacements?.some(entry => entry.enabled)
    ) {
      replacedFiles = await applyRuntimeReplacements(gameDir, config, {
        reservedTargets: reshade ? ["dxgi.dll", "d3dcompiler_47.dll"] : [],
      });
    }
    if (dxmt) {
      preparedDxmt = true;
      await wine.setNVExtension();
      yield* patchProgram(gameDir, wine, server, config, undefined, storage);
    }
    if (blockHosts.length > 0) {
      await blockPrivilegedHosts(blockHosts, config.blockNetDuration, () =>
        legacyBlockHosts(blockHosts, config.blockNetDuration)
      );
    }
    const graphicsFailed = new Promise<"graphics-failed">(signal => {
      stopLogTail = createLogFileTail({
        getGameTarget: () => undefined,
        getManualPaths: () => [unityLog, logfile],
        onLine(line) {
          const message = line.trim();
          if (/^Version:\s+Direct3D 11\.0\b/i.test(message)) {
            stopLogTail?.();
          } else if (
            /^(?:Failed to initialize graphics\.?|(?:PlayerInitEngineGraphics: )?InitializeEngineGraphics failed)$/i.test(
              message
            )
          ) {
            signal("graphics-failed");
            stopLogTail?.();
          }
        },
      });
    });
    const proxy = config.proxyEnabled
      ? normalizeHttpProxy(config.proxyHost)
      : "";
    const processFailed = new Promise<"process-failed">(signal => {
      void wine
        .exec2(
          "cmd",
          ["/c", wine.toWinePath(launchScript)],
          {
            MTL_HUD_ENABLED: config.metalHud ? "1" : "0",
            ...(dxmt
              ? {
                  WINEMSYNC: "1",
                  DXMT_LOG_PATH: diagnosticsDir,
                  DXMT_CONFIG: [
                    dxmtFrameRateOverride(config.dxmtRefreshRate),
                    config.vsyncDisable ? "dxgi.syncInterval=0;" : "",
                    config.metalFxEnable
                      ? `d3d11.metalSpatialUpscaleFactor=${config.metalFxFactor};`
                      : "",
                    "dxgi.customVendorId=10de;dxgi.customDeviceId=2684",
                  ].join(""),
                  DXMT_CONFIG_FILE: resolve("dxmt.conf"),
                  DXMT_ENABLE_NVEXT: "1",
                  DXMT_METALFX_SPATIAL_SWAPCHAIN: config.metalFxEnable
                    ? "1"
                    : "0",
                  GST_PLUGIN_FEATURE_RANK: "atdec:MAX,avdec_h264:MAX",
                  WINEDLLOVERRIDES: config.reshade
                    ? "d3d10core,d3d11,winemetal=b;dxgi=n,b"
                    : "d3d10core,d3d11,dxgi,winemetal=b",
                }
              : { WINEESYNC: "1" }),
            HTTP_PROXY: proxy,
            HTTPS_PROXY: proxy,
            ...getCustomEnvironmentVariables(config),
            YAAGLM_GAME_DIR: wine.toWinePath(gameDir),
            YAAGLM_GAME_EXE: wine.toWinePath(executable),
            YAAGLM_GAME_LOG: wine.toWinePath(unityLog),
          },
          logfile
        )
        .catch(() => signal("process-failed"));
    });
    const waitForStartup = (timeoutMs: number) =>
      Promise.race([
        monitor.waitForStart({ timeoutMs, signal: controller.signal }),
        processFailed,
        graphicsFailed,
      ]);
    let start = await waitForStartup(dxmt ? 45_000 : 180_000);
    if (start === "unknown") start = await waitForStartup(8_000);
    if (start === "graphics-failed") {
      await failLaunch(graphicsFailure);
    }
    if (start === "process-failed") {
      await failLaunch(
        chinese
          ? "游戏进程在启动完成前结束。"
          : "The game process ended before startup completed."
      );
    }
    if (start === "unknown") {
      deferRuntimeRecovery = !(await wine.waitForWineServerExit({
        timeoutMs: 5_000,
      }));
      throw launchError(
        chinese
          ? "无法确认游戏是否已启动。请检查游戏窗口或日志。"
          : "Could not confirm that the game started. Check the game window or logs."
      );
    }
    if (start === "timed-out") {
      await failLaunch(
        chinese
          ? "游戏进程启动超时。"
          : "The game process did not start before the timeout."
      );
    }
    yield ["setStateText", "GAME_RUNNING"];
    const exit = await Promise.race([
      monitor.waitForExit({ signal: controller.signal }),
      graphicsFailed,
    ]);
    if (exit === "graphics-failed") {
      await failLaunch(graphicsFailure);
    }
    if (exit === "unknown") {
      deferRuntimeRecovery = !(await wine.waitForWineServerExit({
        timeoutMs: 5_000,
      }));
      if (deferRuntimeRecovery) {
        throw launchError(
          chinese
            ? "无法确认游戏是否已退出。请关闭游戏后重试。"
            : "Could not confirm that the game exited. Close the game before trying again."
        );
      }
    } else {
      await finishWineSession();
    }
    if (exit === "crashed") yield ["setStateText", "GAME_CRASHED"];
  } finally {
    controller.abort();
    stopLogTail?.();
    try {
      await removeFileIfExists(launchScript);
    } finally {
      if (!deferRuntimeRecovery && (replacedFiles || preparedDxmt)) {
        yield ["setStateText", "REVERT_PATCHING"];
        try {
          if (replacedFiles) await revertRuntimeReplacements(gameDir);
        } finally {
          if (preparedDxmt) {
            try {
              yield* patchRevertProgram(gameDir, wine, server, config, storage);
            } finally {
              await wine.clearNVExtension();
            }
          }
        }
      }
    }
  }
}
