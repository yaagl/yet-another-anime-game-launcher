import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Aria2 } from "@aria2";
import type { Config } from "@config";
import type { Server } from "@constants";
import type { Locale } from "@locale";
import type { Storage } from "@runtime/storage";
import type { TaskProgram } from "@tasks/task-program";
import type { Wine } from "@wine";
import type {
  GameProcessMonitor,
  GameProcessMonitorState,
} from "@wine/game-process-monitor";
import { createLogFileTail } from "@logging/game-log-tail";
import {
  readBinary,
  removeFileIfExists,
  writeBinary,
  writeFile,
} from "@platform/neutralino";
import {
  blockPrivilegedHosts,
  legacyBlockHosts,
} from "@system/privileged-hosts";
import {
  applyRuntimeReplacements,
  hasRuntimeReplacementJournal,
  patchRevertProgram,
  revertRuntimeReplacements,
  RuntimeReplacementConfigInvalidError,
  withoutRuntimeReplacements,
} from "@src/clients/mhy/patch";
import { getGameRegistryKey } from "@src/clients/game-data-paths";
import { launchHygProgram } from "@src/clients/mhy/hyg/program-launch-game";
import {
  WEBVIEW_RENDER_METHOD_ABTEST_PREFIX,
  WEBVIEW_RENDER_METHOD_VALUE,
} from "@src/clients/secret";

vi.mock("@logging/logger", () => ({ log: vi.fn(async () => undefined) }));
vi.mock("@logging/game-log-tail", () => ({ createLogFileTail: vi.fn() }));
vi.mock("@platform/neutralino", () => ({
  readBinary: vi.fn(async () => new ArrayBuffer(0)),
  removeFileIfExists: vi.fn(async () => undefined),
  resolve: (path: string) => `/launcher/${path}`,
  writeBinary: vi.fn(async () => undefined),
  writeFile: vi.fn(async () => undefined),
}));
vi.mock("@runtime/macos-filesystem", () => ({
  mkdirp: vi.fn(async () => undefined),
}));
vi.mock("@system/privileged-hosts", () => ({
  blockPrivilegedHosts: vi.fn(async () => undefined),
  legacyBlockHosts: vi.fn(async () => undefined),
}));
vi.mock("@src/clients/mhy/patch", async () => ({
  ...(await vi.importActual<typeof import("@src/clients/mhy/patch")>(
    "@src/clients/mhy/patch"
  )),
  applyRuntimeReplacements: vi.fn(async () => false),
  hasRuntimeReplacementJournal: vi.fn(async () => false),
  patchProgram: vi.fn(async function* () {}),
  patchRevertProgram: vi.fn(async function* () {}),
  revertRuntimeReplacements: vi.fn(async () => undefined),
}));
vi.mock("@wine/runtime-resources", () => ({
  checkAndDownloadReshade: vi.fn(async function* () {}),
}));

const config = {
  dxmtRefreshRate: { enabled: false, rate: 60, displayRate: 60 },
} as Config;
const replacementSettings: Partial<Config> = {
  runtimeReplacementsEnabled: true,
  runtimeReplacements: [
    {
      enabled: true,
      targetRelativePath: "runtime-data.bin",
      replacementPath: "/fixtures/runtime-data.bin",
    },
  ],
};
const hostsSettings: Partial<Config> = {
  blockNet: true,
  blockNetDuration: 15,
  blockNetHostsText: "example.test 0.0.0.0\nexample.test ::1",
};
const hosts = [
  ["example.test", "0.0.0.0"],
  ["example.test", "::1"],
];
const server: Server = {
  id: "hyg_cn",
  cps: "",
  channel_id: 1,
  subchannel_id: 1,
  update_url: "",
  adv_url: "",
  dataDir: "Data",
  executable: "Target.exe",
  product_name: "test",
  THE_REAL_COMPANY_NAME: "test",
  patched: [],
  removed: [],
  added: [],
  hosts: "",
};

function pending<T>() {
  return new Promise<T>(() => undefined);
}

function launch(
  backend: Wine["attributes"]["renderBackend"],
  overrides: Partial<Config> = {}
) {
  const monitor = {
    isRunning: vi.fn(async () => false),
    waitForStart: vi.fn<
      Parameters<GameProcessMonitor["waitForStart"]>,
      ReturnType<GameProcessMonitor["waitForStart"]>
    >(async () => "started"),
    waitForExit: vi.fn<
      Parameters<GameProcessMonitor["waitForExit"]>,
      ReturnType<GameProcessMonitor["waitForExit"]>
    >(async () => "exited"),
  };
  const rawWine = {
    prefix: "/prefix",
    attributes: { renderBackend: backend },
    createGameProcessMonitor: vi.fn(() => monitor),
    setProps: vi.fn(async () => undefined),
    setNVExtension: vi.fn(async () => undefined),
    clearNVExtension: vi.fn(async () => undefined),
    waitUntilServerOff: vi.fn(async () => undefined),
    waitForWineServerExit: vi.fn(async () => true),
    exec: vi.fn<Parameters<Wine["exec"]>, ReturnType<Wine["exec"]>>(
      async () => ({
        exitCode: 0,
        pid: 0,
        stdErr: "",
        stdOut: "",
      })
    ),
    exec2: vi.fn<Parameters<Wine["exec2"]>, ReturnType<Wine["exec2"]>>(
      program =>
        program === "cmd"
          ? pending()
          : Promise.resolve({ exitCode: 0, pid: 0, stdErr: "", stdOut: "" })
    ),
    toWinePath: (path: string) => `Z:${path.replaceAll("/", "\\")}`,
  };
  const program = launchHygProgram({
    aria2: {} as Aria2,
    config: { ...config, ...overrides },
    gameDir: "/games/Target Game",
    locale: { currentLanguage: "en" } as Locale,
    server,
    storage: {} as Storage,
    wine: rawWine as unknown as Wine,
  });
  return { program, monitor, rawWine };
}

async function states(program: TaskProgram) {
  const result: string[] = [];
  for await (const command of program) {
    if (command[0] === "setStateText") result.push(command[1]);
  }
  return result;
}

describe("HYG launch lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createLogFileTail).mockReturnValue(vi.fn());
  });

  it("starts with an absolute executable and records the D3D11 session", async () => {
    const { program, rawWine } = launch("dxmt");
    await expect(states(program)).resolves.toEqual([
      "GAME_STARTING",
      "GAME_RUNNING",
      "REVERT_PATCHING",
    ]);
    expect(writeFile).toHaveBeenCalledWith(
      expect.stringMatching(/\.bat$/),
      expect.stringContaining(
        '"%YAAGLM_GAME_EXE%" -force-d3d11 -logFile "%YAAGLM_GAME_LOG%"'
      )
    );
    expect(rawWine.exec2).toHaveBeenCalledWith(
      "cmd",
      expect.any(Array),
      expect.objectContaining({
        WINEDLLOVERRIDES: "d3d10core,d3d11,dxgi,winemetal=b",
        YAAGLM_GAME_EXE: "Z:\\games\\Target Game\\Target.exe",
        YAAGLM_GAME_LOG: expect.stringMatching(/Player\.log$/),
      }),
      expect.stringMatching(/game_hyg_cn-\d+\.log$/)
    );
    expect(rawWine.waitUntilServerOff).toHaveBeenCalledWith(5_000);
    expect(patchRevertProgram).toHaveBeenCalledOnce();
    expect(rawWine.clearNVExtension).toHaveBeenCalledOnce();
    expect(removeFileIfExists).toHaveBeenCalledOnce();
  });

  it("reports a graphics failure without waiting for the startup deadline", async () => {
    const { program, monitor, rawWine } = launch("d3dmetal");
    monitor.waitForStart.mockImplementation(pending<GameProcessMonitorState>);
    vi.mocked(createLogFileTail).mockImplementationOnce(({ onLine }) => {
      queueMicrotask(() => onLine("Failed to initialize graphics.\r"));
      return vi.fn();
    });
    await expect(states(program)).rejects.toThrow(
      /Direct3D 11 initialization failed.[\s\S]*Player\.log/
    );
    expect(monitor.waitForStart.mock.calls[0][0]?.signal?.aborted).toBe(true);
    expect(monitor.waitForExit).not.toHaveBeenCalled();
    expect(rawWine.waitUntilServerOff).toHaveBeenCalledWith(5_000);
  });

  it("allows a successful Wine wrapper to hand off to the game process", async () => {
    const { program, monitor, rawWine } = launch("d3dmetal");
    rawWine.exec2.mockResolvedValue({
      pid: 0,
      exitCode: 0,
      stdOut: "",
      stdErr: "",
    });
    monitor.waitForStart.mockImplementation(
      () =>
        new Promise<GameProcessMonitorState>(resolve =>
          setTimeout(() => resolve("started"), 0)
        )
    );

    await expect(states(program)).resolves.toEqual([
      "GAME_STARTING",
      "GAME_RUNNING",
    ]);
  });

  it("reports a Wine wrapper error before the startup monitor completes", async () => {
    const { program, monitor, rawWine } = launch("d3dmetal");
    monitor.waitForStart.mockImplementation(pending<GameProcessMonitorState>);
    rawWine.exec2.mockRejectedValue(new Error("Wine exited with status 1"));

    await expect(states(program)).rejects.toThrow(
      "The game process ended before startup completed."
    );
    expect(monitor.waitForStart.mock.calls[0][0]?.signal?.aborted).toBe(true);
    expect(monitor.waitForExit).not.toHaveBeenCalled();
  });

  it("does not announce a running game when startup cannot be confirmed", async () => {
    const { program, monitor, rawWine } = launch("d3dmetal");
    monitor.waitForStart.mockResolvedValue("unknown");
    rawWine.waitForWineServerExit.mockResolvedValue(false);

    await expect(states(program)).rejects.toThrow(
      "Could not confirm that the game started."
    );
    expect(monitor.waitForStart).toHaveBeenCalledTimes(2);
    expect(monitor.waitForExit).not.toHaveBeenCalled();
    expect(rawWine.waitUntilServerOff).not.toHaveBeenCalled();
  });

  it("defers DXMT recovery when Wine may still be using the runtime", async () => {
    const { program, monitor, rawWine } = launch("dxmt", replacementSettings);
    vi.mocked(applyRuntimeReplacements).mockResolvedValueOnce(true);
    monitor.waitForExit.mockResolvedValue("unknown");
    rawWine.waitForWineServerExit.mockResolvedValue(false);

    await expect(states(program)).rejects.toThrow(
      "Could not confirm that the game exited."
    );
    expect(rawWine.waitForWineServerExit).toHaveBeenCalledWith({
      timeoutMs: 5_000,
    });
    expect(patchRevertProgram).not.toHaveBeenCalled();
    expect(rawWine.clearNVExtension).not.toHaveBeenCalled();
    expect(applyRuntimeReplacements).toHaveBeenCalledOnce();
    expect(revertRuntimeReplacements).not.toHaveBeenCalled();
  });

  it("never requests Hosts permissions for an empty enabled rules list", async () => {
    const { program } = launch("d3dmetal", {
      ...hostsSettings,
      blockNetHostsText: "",
    });

    await expect(states(program)).resolves.toContain("GAME_RUNNING");
    expect(blockPrivilegedHosts).not.toHaveBeenCalled();
    expect(legacyBlockHosts).not.toHaveBeenCalled();
  });

  it("applies only the configured Hosts rules after replacement and before spawn", async () => {
    const { program, rawWine } = launch("dxmt", {
      ...hostsSettings,
      ...replacementSettings,
    });
    vi.mocked(applyRuntimeReplacements).mockResolvedValueOnce(true);
    vi.mocked(blockPrivilegedHosts).mockImplementationOnce(
      async (_entries, _ttl, fallback) => fallback()
    );

    await expect(states(program)).resolves.toContain("GAME_RUNNING");
    expect(blockPrivilegedHosts).toHaveBeenCalledOnce();
    expect(blockPrivilegedHosts).toHaveBeenCalledWith(
      hosts,
      15,
      expect.any(Function)
    );
    expect(legacyBlockHosts).toHaveBeenCalledOnce();
    expect(legacyBlockHosts).toHaveBeenCalledWith(hosts, 15);

    const [applyOrder] = vi.mocked(applyRuntimeReplacements).mock
      .invocationCallOrder;
    const [hostsOrder] =
      vi.mocked(blockPrivilegedHosts).mock.invocationCallOrder;
    const launchIndex = rawWine.exec2.mock.calls.findIndex(
      ([command]) => command === "cmd"
    );
    expect(launchIndex).toBeGreaterThanOrEqual(0);
    expect(applyOrder).toBeLessThan(hostsOrder);
    expect(hostsOrder).toBeLessThan(
      rawWine.exec2.mock.invocationCallOrder[launchIndex]
    );
    const [revertOrder] = vi.mocked(revertRuntimeReplacements).mock
      .invocationCallOrder;
    const [wineRevertOrder] =
      vi.mocked(patchRevertProgram).mock.invocationCallOrder;
    expect(revertOrder).toBeLessThan(wineRevertOrder);
  });

  it("restores replacements without spawning the game when Hosts setup fails", async () => {
    const { program, rawWine } = launch("d3dmetal", {
      ...hostsSettings,
      ...replacementSettings,
    });
    const error = new Error("Hosts helper unavailable");
    vi.mocked(applyRuntimeReplacements).mockResolvedValueOnce(true);
    vi.mocked(blockPrivilegedHosts).mockRejectedValueOnce(error);

    await expect(states(program)).rejects.toBe(error);
    expect(applyRuntimeReplacements).toHaveBeenCalledOnce();
    expect(revertRuntimeReplacements).toHaveBeenCalledOnce();
    expect(revertRuntimeReplacements).toHaveBeenCalledWith(
      "/games/Target Game"
    );
    expect(
      rawWine.exec2.mock.calls.some(([command]) => command === "cmd")
    ).toBe(false);
  });

  it("preserves replacement validation errors and skips apply on the retry", async () => {
    const { program, rawWine } = launch("d3dmetal", replacementSettings);
    const error = new RuntimeReplacementConfigInvalidError(
      "Missing source selection"
    );
    vi.mocked(applyRuntimeReplacements).mockRejectedValueOnce(error);

    await expect(states(program)).rejects.toBe(error);
    expect(
      rawWine.exec2.mock.calls.some(([command]) => command === "cmd")
    ).toBe(false);

    const retry = launch(
      "d3dmetal",
      withoutRuntimeReplacements(replacementSettings)
    );
    await expect(states(retry.program)).resolves.toContain("GAME_RUNNING");
    expect(applyRuntimeReplacements).toHaveBeenCalledOnce();
  });

  it("recovers a prior session journal before applying new replacements", async () => {
    const { program, rawWine } = launch("d3dmetal", replacementSettings);
    vi.mocked(hasRuntimeReplacementJournal).mockResolvedValueOnce(true);
    vi.mocked(applyRuntimeReplacements).mockResolvedValueOnce(true);

    await expect(states(program)).resolves.toContain("GAME_RUNNING");
    expect(rawWine.waitForWineServerExit).toHaveBeenCalledOnce();
    expect(revertRuntimeReplacements).toHaveBeenCalledTimes(2);
    const [recoverOrder, cleanupOrder] = vi.mocked(revertRuntimeReplacements)
      .mock.invocationCallOrder;
    const [applyOrder] = vi.mocked(applyRuntimeReplacements).mock
      .invocationCallOrder;
    expect(recoverOrder).toBeLessThan(applyOrder);
    expect(applyOrder).toBeLessThan(cleanupOrder);
  });

  it("keeps a prior session journal while Wine may still be using it", async () => {
    const { program, monitor, rawWine } = launch(
      "d3dmetal",
      replacementSettings
    );
    vi.mocked(hasRuntimeReplacementJournal).mockResolvedValueOnce(true);
    rawWine.waitForWineServerExit.mockResolvedValueOnce(false);

    await expect(states(program)).rejects.toBeInstanceOf(Error);
    expect(monitor.waitForStart).not.toHaveBeenCalled();
    expect(applyRuntimeReplacements).not.toHaveBeenCalled();
    expect(revertRuntimeReplacements).not.toHaveBeenCalled();
  });

  it("imports webview deletes from a file when the registry log is not UTF-8", async () => {
    const { program, rawWine } = launch("dxmt");
    const key = getGameRegistryKey(server.id);
    if (!key) throw new Error("Missing game registry key");
    const abtest = `${WEBVIEW_RENDER_METHOD_ABTEST_PREFIX}sample`;
    const encoded = new TextEncoder().encode(
      `\nIGNORED_VALUE    REG_SZ    1\n${abtest}    REG_SZ    1\r\n`
    );
    const log = new Uint8Array(encoded.length + 1);
    log[0] = 0xff;
    log.set(encoded, 1);
    const payload = log.buffer.slice(
      log.byteOffset,
      log.byteOffset + log.byteLength
    );
    vi.mocked(readBinary).mockResolvedValueOnce(payload);

    await expect(states(program)).resolves.toContain("GAME_RUNNING");
    expect(rawWine.exec).toHaveBeenNthCalledWith(
      1,
      "reg",
      ["query", key],
      {},
      "/launcher/fix_webview.log"
    );
    expect(rawWine.exec).toHaveBeenNthCalledWith(
      2,
      "reg",
      ["import", rawWine.toWinePath("/launcher/./fix_webview.reg")],
      {},
      "/dev/null"
    );
    expect(
      rawWine.exec2.mock.calls.some(([command]) => command === "reg")
    ).toBe(false);

    expect(writeBinary).toHaveBeenCalledWith(
      "/launcher/fix_webview.reg",
      expect.any(ArrayBuffer)
    );
    const registry = new Uint8Array(
      vi.mocked(writeBinary).mock.calls[0][1] as ArrayBuffer
    );
    expect([...registry.subarray(0, 2)]).toEqual([0xff, 0xfe]);
    expect(new TextDecoder("utf-16le").decode(registry.subarray(2))).toBe(
      [
        "Windows Registry Editor Version 5.00",
        "",
        `[${key}]`,
        `"${WEBVIEW_RENDER_METHOD_VALUE}"=-`,
        `"${abtest}"=-`,
      ].join("\r\n")
    );
  });

  it("fails before launching if the runtime has no supported backend", async () => {
    const { program, rawWine } = launch(undefined);
    await expect(states(program)).rejects.toThrow("DXMT or D3DMetal");
    expect(rawWine.exec2).not.toHaveBeenCalled();
  });
});
