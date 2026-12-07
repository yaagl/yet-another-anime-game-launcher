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
import { removeFileIfExists, writeFile } from "@platform/neutralino";
import { patchRevertProgram } from "@src/clients/mhy/patch";
import { launchHygProgram } from "@src/clients/mhy/hyg/program-launch-game";

vi.mock("@logging/logger", () => ({ log: vi.fn(async () => undefined) }));
vi.mock("@logging/game-log-tail", () => ({ createLogFileTail: vi.fn() }));
vi.mock("@platform/neutralino", () => ({
  removeFileIfExists: vi.fn(async () => undefined),
  resolve: (path: string) => `/launcher/${path}`,
  writeFile: vi.fn(async () => undefined),
}));
vi.mock("@runtime/macos-filesystem", () => ({
  mkdirp: vi.fn(async () => undefined),
}));
vi.mock("@src/clients/mhy/patch", () => ({
  patchProgram: vi.fn(async function* () {}),
  patchRevertProgram: vi.fn(async function* () {}),
}));
vi.mock("@wine/runtime-resources", () => ({
  checkAndDownloadReshade: vi.fn(async function* () {}),
}));

const config = {
  dxmtRefreshRate: { enabled: false, rate: 60, displayRate: 60 },
} as Config;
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

function launch(backend: Wine["attributes"]["renderBackend"]) {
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
    exec2: vi.fn<Parameters<Wine["exec2"]>, ReturnType<Wine["exec2"]>>(
      program =>
        program === "reg"
          ? Promise.resolve({ exitCode: 0, stdOut: "", stdErr: "", pid: 0 })
          : pending()
    ),
    toWinePath: (path: string) => `Z:${path.replaceAll("/", "\\")}`,
  };
  const program = launchHygProgram({
    aria2: {} as Aria2,
    config,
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
    const { program, monitor, rawWine } = launch("dxmt");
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
  });

  it("fails before launching if the runtime has no supported backend", async () => {
    const { program, rawWine } = launch(undefined);
    await expect(states(program)).rejects.toThrow("DXMT or D3DMetal");
    expect(rawWine.exec2).not.toHaveBeenCalled();
  });
});
