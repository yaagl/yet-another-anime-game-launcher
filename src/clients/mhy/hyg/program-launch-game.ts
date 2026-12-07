import { join } from "path-browserify";
import { getCustomEnvironmentVariables, type Config } from "@config";
import { dxmtFrameRateOverride } from "@config/dxmt-refresh-rate";
import { normalizeHttpProxy } from "@config/proxy";
import type { Server } from "@constants";
import { log } from "@logging/logger";
import { removeFileIfExists, resolve, writeFile } from "@platform/neutralino";
import { mkdirp } from "@runtime/macos-filesystem";
import type { Storage } from "@runtime/storage";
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
import { patchProgram, patchRevertProgram } from "../patch";

async function resetWebviewRenderer(wine: Wine, server: Server) {
  const key = getGameRegistryKey(server.id);
  if (!key) return;
  const registry = await wine
    .exec("reg", ["query", key])
    .catch(() => undefined);
  if (!registry) return;
  const values = new Set([WEBVIEW_RENDER_METHOD_VALUE]);
  for (const line of registry.stdOut.split(/\r?\n/)) {
    const [name] = line.trim().split(/\s+/, 1);
    if (name.startsWith(WEBVIEW_RENDER_METHOD_ABTEST_PREFIX)) values.add(name);
  }
  for (const name of values) {
    await wine
      .exec("reg", ["delete", key, "/v", name, "/f"])
      .catch(() => undefined);
  }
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

export async function* launchHygProgram({
  aria2,
  gameDir,
  config,
  server,
  storage,
  wine,
}: {
  aria2: Aria2;
  gameDir: string;
  config: Config;
  server: Server;
  storage: Storage;
  wine: Wine;
}): TaskProgram {
  const executable = join(gameDir, server.executable);
  const monitor = wine.createGameProcessMonitor(executable, {
    exitOnWindowClose: config.exitOnWindowClose === true,
  });
  if (await monitor.isRunning()) throw new GameAlreadyRunningError(executable);
  const args = resolutionArguments(config);
  const dxmt = wine.attributes.renderBackend === "dxmt";
  yield ["setUndeterminedProgress"];
  yield ["setStateText", "GAME_STARTING"];
  if (dxmt && config.reshade) {
    yield* checkAndDownloadReshade(aria2, wine, gameDir);
  }
  await resetWebviewRenderer(wine, server);
  await wine.setProps(config);
  const logDir = resolve("logs");
  await mkdirp(logDir);
  const runId = `${server.id}-${Date.now()}`;
  const launchScript = join(logDir, `${runId}.bat`);
  const logfile = join(logDir, `game_${runId}.log`);
  try {
    await writeFile(
      launchScript,
      [
        "@echo off",
        "setlocal DisableDelayedExpansion",
        'cd /d "%YAAGLM_GAME_DIR%" || exit /b 1',
        `".\\${server.executable}" ${args.join(" ")}`,
        "",
      ].join("\r\n")
    );
    if (dxmt) {
      await wine.setNVExtension();
      yield* patchProgram(gameDir, wine, server, config, undefined, storage);
    }
    let launchError: unknown;
    const proxy = config.proxyEnabled
      ? normalizeHttpProxy(config.proxyHost)
      : "";
    const process = wine
      .exec2(
        "cmd",
        ["/c", wine.toWinePath(launchScript)],
        {
          MTL_HUD_ENABLED: config.metalHud ? "1" : "0",
          ...(dxmt
            ? {
                WINEMSYNC: "1",
                DXMT_LOG_PATH: resolve("."),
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
              }
            : { WINEESYNC: "1" }),
          HTTP_PROXY: proxy,
          HTTPS_PROXY: proxy,
          ...getCustomEnvironmentVariables(config),
          YAAGLM_GAME_DIR: wine.toWinePath(gameDir),
        },
        logfile
      )
      .catch(error => {
        launchError = error;
      });

    const start = await monitor.waitForStart(
      dxmt ? undefined : { timeoutMs: 180_000 }
    );
    if (start === "timed-out") {
      await wine.killAll();
      if (launchError) throw launchError;
      throw new TaskFailedError(
        "The game did not start within the startup timeout."
      );
    }
    yield ["setStateText", "GAME_RUNNING"];
    const exit = await monitor.waitForExit();
    if (exit === "unknown") {
      await wine.waitForWineServerExit({ timeoutMs: 0 });
    } else {
      await wine.waitForWineServerExit({ timeoutMs: 5_000 });
    }
    if (exit === "crashed") yield ["setStateText", "GAME_CRASHED"];
    await process;
    if (launchError) await log(String(launchError));
  } finally {
    await removeFileIfExists(launchScript);
    if (dxmt) {
      try {
        yield* patchRevertProgram(gameDir, wine, server, config, storage);
      } finally {
        await wine.clearNVExtension();
      }
    }
  }
}
