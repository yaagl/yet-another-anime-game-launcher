import { beforeEach, describe, expect, it, vi } from "vitest";
import { TaskFailedError } from "@tasks/task-program";

vi.mock("@platform/neutralino", () => ({
  fileOrDirExists: vi.fn(),
  removeFile: vi.fn(),
  removeFileIfExists: vi.fn(),
  resolve: (path: string) => path,
}));
vi.mock("@runtime/archive", () => ({
  tar_extract: vi.fn(),
  tar_extract_directory: vi.fn(),
}));
vi.mock("@runtime/binary", () => ({ generateRandomString: () => "1234567" }));
vi.mock("@runtime/command-runner", () => ({ exec: vi.fn() }));
vi.mock("@runtime/macos-filesystem", () => ({
  rmrf_dangerously: vi.fn(),
  xattrRemove: vi.fn(),
}));
vi.mock("@runtime/storage", () => ({ setKey: vi.fn() }));
vi.mock("@src/system/hosts", () => ({ ensureHosts: vi.fn() }));
vi.mock("@locale/authorization", () => ({
  getAuthorizationPrompt: async () => "authorization",
}));
vi.mock("@wine/wine", () => ({
  createWine: vi.fn(),
  ensureActiveWineCompatLink: vi.fn(),
  getWineInstallDir: (id: string) => `/wines/${id}`,
  isWineDistroInstalled: vi.fn(),
}));
vi.mock("@wine/distro", () => ({
  describeWineHostIncompatibility: vi.fn(() => undefined),
  detectWineHost: vi.fn(async () => ({
    architecture: "arm64",
    macOSVersion: "26.0.0",
  })),
}));
vi.mock("@wine/mf", () => ({
  installMediaFoundation: vi.fn(async function* () {}),
}));
vi.mock("@wine/cert", () => ({ addCertsToWine: vi.fn() }));
vi.mock("@wine/d3dmetal", () => ({
  D3DMETAL_RUNTIME_ID: "d3dmetal-test",
  assertD3DMetalHostSupported: vi.fn(),
  getD3DMetalRuntime: vi.fn((id: string) =>
    id === "d3dmetal-test"
      ? {
          id,
          size: 1,
          sha256: "0".repeat(64),
          bundledFramework: false,
        }
      : undefined
  ),
  isD3DMetalRuntimeId: (id: string) => id === "d3dmetal-test",
  isD3DMetalRuntimePrepared: vi.fn(async () => true),
  prepareD3DMetalWine: vi.fn(),
  requireD3DMetalLicense: vi.fn(),
  verifyD3DMetalArchive: vi.fn(),
}));

import {
  fileOrDirExists,
  removeFile,
  removeFileIfExists,
} from "@platform/neutralino";
import { tar_extract, tar_extract_directory } from "@runtime/archive";
import { exec } from "@runtime/command-runner";
import { rmrf_dangerously, xattrRemove } from "@runtime/macos-filesystem";
import { setKey } from "@runtime/storage";
import { createWine, isWineDistroInstalled } from "@wine/wine";
import { addCertsToWine } from "@wine/cert";
import { describeWineHostIncompatibility, detectWineHost } from "@wine/distro";
import { installMediaFoundation } from "@wine/mf";
import {
  assertD3DMetalHostSupported,
  getD3DMetalRuntime,
  isD3DMetalRuntimePrepared,
  prepareD3DMetalWine,
  requireD3DMetalLicense,
  verifyD3DMetalArchive,
} from "@wine/d3dmetal";

const D3DMETAL_RUNTIME_ID = "d3dmetal-test";
import {
  configureWineEnvironmentProgram,
  confirmWinePrefixReset,
  createWineInstallProgram,
  installWineEnvironmentProgram,
} from "@wine/wine-install-program";
import { PrefixInitializationFailedError } from "@wine/prefix-initialization-log";
import { DownloadCancelledError, DownloadFailedError } from "@download/control";

const distro = {
  id: "test",
  displayName: "Test Wine",
  remoteUrl: "https://example.invalid/wine.tar.gz",
  attributes: {},
};
const wine = { exec: vi.fn(async () => undefined) };
const download = vi.fn();
const options = () => ({
  aria2: { doStreamingDownload: download } as never,
  wineAbsPrefix: "/prefix",
  wineDistro: distro,
});
async function collect(program: AsyncGenerator<unknown>) {
  const commands: unknown[] = [];
  for await (const command of program) commands.push(command);
  return commands;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(exec).mockResolvedValue({
    stdOut: "logs/wine-initialization.test\n",
    stdErr: "",
    exitCode: 0,
    pid: 1,
  });
  vi.mocked(isWineDistroInstalled).mockResolvedValue(false);
  vi.mocked(fileOrDirExists).mockResolvedValue(false);
  vi.mocked(createWine).mockResolvedValue(wine as never);
  vi.mocked(tar_extract).mockReset();
  wine.exec.mockReset().mockResolvedValue(undefined);
  download.mockReset().mockImplementation(async function* () {
    yield { completedLength: 50n, totalLength: 100n, downloadSpeed: 10n };
  });
});

describe("Wine environment installation", () => {
  it("refuses to download a build this Mac cannot run", async () => {
    vi.mocked(describeWineHostIncompatibility).mockReturnValueOnce(
      "requires macOS 15.0.0 or later"
    );
    await expect(collect(createWineInstallProgram(options()))).rejects.toThrow(
      "Test Wine requires macOS 15.0.0 or later. Choose another Wine distribution."
    );
    expect(detectWineHost).toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();
  });

  it("downloads into a staging directory, then activates only after configuration", async () => {
    const commands = await collect(createWineInstallProgram(options()));
    expect(commands).toContainEqual(["setProgress", 50]);
    expect(tar_extract).toHaveBeenCalledWith(
      "./wine-test.tar.gz",
      "/wines/test.installing"
    );
    expect(removeFile).toHaveBeenCalledWith("./wine-test.tar.gz");
    expect(exec).toHaveBeenCalledWith([
      "mv",
      "/wines/test.installing",
      "/wines/test",
    ]);
    expect(addCertsToWine).toHaveBeenCalledWith("/wines/test.installing");
    expect(xattrRemove).toHaveBeenCalledWith(
      "com.apple.quarantine",
      "/wines/test.installing",
      "authorization"
    );
    expect(wine.exec).toHaveBeenCalledWith(
      "wineboot",
      ["-u"],
      {},
      "logs/wine-initialization.test/1-wineboot.log"
    );
    expect(wine.exec).toHaveBeenCalledWith(
      "winecfg",
      ["-v", "win10"],
      {},
      "logs/wine-initialization.test/2-winecfg.log"
    );
    expect(setKey).toHaveBeenCalledWith("wine_state", "ready");
    expect(setKey).toHaveBeenCalledWith("wine_netbiosname", "DESKTOP-1234567");
    expect(wine.exec.mock.invocationCallOrder.at(-1)).toBeLessThan(
      vi.mocked(setKey).mock.invocationCallOrder[0]
    );
    expect(commands.at(-1)).toEqual(["setStateText", "INSTALL_DONE"]);
  });

  it("extracts the selected subtree of xz archives and preserves the download namespace", async () => {
    await collect(
      installWineEnvironmentProgram({
        ...options(),
        activate: false,
        downloadKey: "game",
        wineDistro: {
          ...distro,
          remoteUrl: "https://example.invalid/wine.tar.xz",
          attributes: { winePath: "bundle/wine" },
        },
      })
    );
    expect(download).toHaveBeenCalledWith(
      expect.objectContaining({
        absDst: "./wine-test.tar.xz",
        downloadKey: "game",
      })
    );
    expect(tar_extract_directory).toHaveBeenCalledWith(
      "./wine-test.tar.xz",
      "/wines/test.installing",
      "bundle/wine",
      true
    );
    expect(removeFile).toHaveBeenCalledWith("./wine-test.tar.xz");
    expect(setKey).not.toHaveBeenCalled();
    expect(createWine).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    "verifies a pinned archive when aria2 reuses a completed result: %s",
    async cached => {
      if (cached) download.mockImplementation(async function* () {});
      const hash = "a".repeat(64);
      const wineDistro = { ...distro, checksum: `sha-256=${hash}` as const };
      vi.mocked(exec).mockResolvedValueOnce({
        stdOut: `${hash}  ./wine-test.tar.gz\n`,
        stdErr: "",
        exitCode: 0,
        pid: 1,
      });

      await collect(createWineInstallProgram({ ...options(), wineDistro }));

      expect(download).toHaveBeenCalledWith(
        expect.objectContaining({ checksum: wineDistro.checksum })
      );
      expect(exec).toHaveBeenNthCalledWith(1, [
        "/usr/bin/shasum",
        "-a",
        "256",
        "./wine-test.tar.gz",
      ]);
      expect(vi.mocked(exec).mock.invocationCallOrder[0]).toBeLessThan(
        vi.mocked(tar_extract).mock.invocationCallOrder[0]
      );
    }
  );

  it("rejects an invalid cached archive and lets a retry download it again", async () => {
    download.mockImplementation(async function* () {});
    const wineDistro = {
      ...distro,
      checksum: `sha-256=${"a".repeat(64)}` as const,
    };
    vi.mocked(exec).mockResolvedValueOnce({
      stdOut: `${"b".repeat(64)}  ./wine-test.tar.gz\n`,
      stdErr: "",
      exitCode: 0,
      pid: 1,
    });

    await expect(
      collect(createWineInstallProgram({ ...options(), wineDistro }))
    ).rejects.toBeInstanceOf(DownloadFailedError);
    expect(removeFileIfExists).toHaveBeenCalledWith("./wine-test.tar.gz");
    expect(tar_extract).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
  });

  it("cleans partial downloads on cancellation and does not mark the environment ready", async () => {
    download.mockImplementation(async function* () {
      throw new DownloadCancelledError();
    });
    await expect(
      collect(createWineInstallProgram(options()))
    ).rejects.toBeInstanceOf(DownloadCancelledError);
    expect(removeFileIfExists).toHaveBeenCalledWith("./wine-test.tar.gz");
    expect(rmrf_dangerously).toHaveBeenCalledWith("/wines/test.installing");
    expect(setKey).not.toHaveBeenCalled();
  });

  it("preserves failed transfers for retry without deleting an existing Wine", async () => {
    download.mockImplementation(async function* () {
      throw new Error("network");
    });
    await expect(collect(createWineInstallProgram(options()))).rejects.toThrow(
      "network"
    );
    expect(removeFileIfExists).not.toHaveBeenCalled();
    expect(rmrf_dangerously).not.toHaveBeenCalledWith("/wines/test");
    expect(setKey).not.toHaveBeenCalled();
  });

  it("does not replace the old installation when extraction fails", async () => {
    vi.mocked(tar_extract).mockRejectedValueOnce(new Error("corrupt archive"));
    await expect(collect(createWineInstallProgram(options()))).rejects.toThrow(
      "corrupt archive"
    );
    expect(exec).not.toHaveBeenCalledWith([
      "mv",
      "/wines/test.installing",
      "/wines/test",
    ]);
    expect(rmrf_dangerously).not.toHaveBeenCalledWith("/wines/test");
    expect(setKey).not.toHaveBeenCalled();
  });

  it.each([
    ["wineboot", "1-wineboot.log"],
    ["winecfg", "2-winecfg.log"],
  ])(
    "retries a fresh prefix once and reports the %s logs without ready state",
    async (program, file) => {
      vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
      const failure = new Error(`${program} failed`);
      if (program === "wineboot") {
        wine.exec.mockRejectedValueOnce(failure).mockRejectedValueOnce(failure);
      } else {
        wine.exec
          .mockResolvedValueOnce(undefined)
          .mockRejectedValueOnce(failure)
          .mockResolvedValueOnce(undefined)
          .mockRejectedValueOnce(failure);
      }
      await expect(
        collect(createWineInstallProgram(options()))
      ).rejects.toMatchObject({
        name: "PrefixInitializationFailedError",
        message: expect.stringContaining(
          `logs/wine-initialization.test/${file}`
        ),
      });
      // Two attempts: wineboot fails once per attempt; winecfg fails after a
      // successful wineboot in each attempt.
      expect(wine.exec).toHaveBeenCalledTimes(program === "wineboot" ? 2 : 4);
      expect(rmrf_dangerously).toHaveBeenCalledWith("/prefix");
      expect(setKey).not.toHaveBeenCalled();
    }
  );

  it("does not retry a prefix that succeeded on the first attempt", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    await collect(createWineInstallProgram(options()));
    expect(rmrf_dangerously).not.toHaveBeenCalledWith("/prefix");
    expect(setKey).toHaveBeenCalledWith("wine_state", "ready");
  });

  it("keeps a populated prefix when the user declines the reset", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    vi.mocked(exec).mockImplementation(async command => {
      if (command[0] === "ls") {
        return { stdOut: "drive_c\n", stdErr: "", exitCode: 0, pid: 1 };
      }
      return {
        stdOut: "logs/wine-initialization.test\n",
        stdErr: "",
        exitCode: 0,
        pid: 1,
      };
    });
    wine.exec.mockRejectedValue(new Error("wineboot failed"));
    const confirmPrefixReset = vi.fn(async () => false);
    const removePrefix = vi.fn(async () => undefined);

    await expect(
      collect(
        configureWineEnvironmentProgram({
          ...options(),
          confirmPrefixReset,
          removePrefix,
        })
      )
    ).rejects.toBeInstanceOf(PrefixInitializationFailedError);

    expect(confirmPrefixReset).toHaveBeenCalledWith("/prefix");
    expect(removePrefix).not.toHaveBeenCalled();
    expect(wine.exec).toHaveBeenCalledTimes(1);
    expect(setKey).not.toHaveBeenCalled();
  });

  it("resets a populated prefix after confirmation and retries once", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    vi.mocked(exec).mockImplementation(async command => {
      if (command[0] === "ls") {
        return { stdOut: "drive_c\n", stdErr: "", exitCode: 0, pid: 1 };
      }
      return {
        stdOut: "logs/wine-initialization.test\n",
        stdErr: "",
        exitCode: 0,
        pid: 1,
      };
    });
    wine.exec.mockRejectedValueOnce(new Error("wineboot failed"));
    const confirmPrefixReset = vi.fn(async () => true);
    const removePrefix = vi.fn(async () => undefined);

    await collect(
      configureWineEnvironmentProgram({
        ...options(),
        confirmPrefixReset,
        removePrefix,
      })
    );

    expect(confirmPrefixReset).toHaveBeenCalledWith("/prefix");
    expect(removePrefix).toHaveBeenCalledWith("/prefix");
    expect(setKey).toHaveBeenCalledWith("wine_state", "ready");
  });

  it("treats an unreadable prefix as populated and asks before resetting", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    vi.mocked(exec).mockImplementation(async command => {
      if (command[0] === "ls") throw new Error("permission denied");
      return {
        stdOut: "logs/wine-initialization.test\n",
        stdErr: "",
        exitCode: 0,
        pid: 1,
      };
    });
    wine.exec.mockRejectedValueOnce(new Error("wineboot failed"));
    const confirmPrefixReset = vi.fn(async () => true);
    const removePrefix = vi.fn(async () => undefined);

    await collect(
      configureWineEnvironmentProgram({
        ...options(),
        confirmPrefixReset,
        removePrefix,
      })
    );

    expect(confirmPrefixReset).toHaveBeenCalledWith("/prefix");
    expect(removePrefix).toHaveBeenCalledWith("/prefix");
    expect(setKey).toHaveBeenCalledWith("wine_state", "ready");
  });

  it("does not publish a bundled distribution when preparing its files fails", async () => {
    vi.mocked(xattrRemove).mockRejectedValueOnce(
      new Error("authorization cancelled")
    );
    await expect(
      collect(installWineEnvironmentProgram({ ...options(), activate: false }))
    ).rejects.toThrow("authorization cancelled");
    expect(exec).not.toHaveBeenCalledWith([
      "mv",
      "/wines/test.installing",
      "/wines/test",
    ]);
    expect(setKey).not.toHaveBeenCalled();
  });

  it("lets setup retry when applying settings fails before activation", async () => {
    const beforeActivate = vi
      .fn<[], Promise<void>>()
      .mockRejectedValueOnce(new Error("settings write failed"))
      .mockResolvedValue(undefined);
    const configure = () =>
      collect(
        configureWineEnvironmentProgram({ ...options(), beforeActivate })
      );
    await expect(configure()).rejects.toThrow("settings write failed");
    expect(setKey).not.toHaveBeenCalled();
    await expect(configure()).resolves.toContainEqual([
      "setStateText",
      "INSTALL_DONE",
    ]);
    expect(setKey).toHaveBeenLastCalledWith("wine_state", "ready");
  });

  it("skips all work for an already downloaded inactive environment", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    await expect(
      collect(
        installWineEnvironmentProgram({
          ...options(),
          activate: false,
          finishMessage: false,
        })
      )
    ).resolves.toEqual([]);
    expect(download).not.toHaveBeenCalled();
    expect(addCertsToWine).not.toHaveBeenCalled();
    expect(xattrRemove).not.toHaveBeenCalled();
  });

  it("requires a system installation to exist", async () => {
    await expect(
      collect(
        installWineEnvironmentProgram({
          ...options(),
          wineDistro: { ...distro, systemWineRoot: "/system/wine" },
        })
      )
    ).rejects.toThrow("System Wine is no longer available");
    expect(download).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    "keeps system Wine untouched when activation is %s",
    async activate => {
      vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
      const commands = await collect(
        installWineEnvironmentProgram({
          ...options(),
          activate,
          wineDistro: { ...distro, systemWineRoot: "/system/wine" },
        })
      );
      expect(download).not.toHaveBeenCalled();
      expect(addCertsToWine).not.toHaveBeenCalled();
      expect(xattrRemove).not.toHaveBeenCalled();
      expect(createWine).toHaveBeenCalledTimes(activate ? 1 : 0);
      expect(commands.at(-1)).toEqual(["setStateText", "INSTALL_DONE"]);
    }
  );

  it("keeps system Wine untouched without a completion message", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    const commands = await collect(
      installWineEnvironmentProgram({
        ...options(),
        activate: false,
        finishMessage: false,
        wineDistro: { ...distro, systemWineRoot: "/system/wine" },
      })
    );
    expect(commands).toEqual([]);
    expect(createWine).not.toHaveBeenCalled();
  });

  it("asks by default with a YES_NO prompt before resetting a prefix", async () => {
    const showMessageBox = vi.fn(async () => "YES");
    const globals = globalThis as unknown as { Neutralino?: unknown };
    globals.Neutralino = { os: { showMessageBox } };
    try {
      await expect(confirmWinePrefixReset("/prefix")).resolves.toBe(true);
      showMessageBox.mockResolvedValueOnce("NO");
      await expect(confirmWinePrefixReset("/prefix")).resolves.toBe(false);
      expect(showMessageBox).toHaveBeenCalledWith(
        "Wine 环境初始化失败",
        expect.stringContaining("重置该 prefix 并重试"),
        "YES_NO",
        "WARNING"
      );
    } finally {
      delete globals.Neutralino;
    }
  });

  it("installs media foundation for channels that need it", async () => {
    vi.stubEnv("YAAGL_CHANNEL_CLIENT", "bh3-test");
    try {
      await collect(createWineInstallProgram(options()));
      expect(installMediaFoundation).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("Experimental D3DMetal Wine installation", () => {
  const d3dMetal = {
    id: D3DMETAL_RUNTIME_ID,
    displayName: "D3DMetal",
    remoteUrl: "https://example.invalid/wine.tar.xz",
    attributes: {
      winePath: "wine",
      supportsD3d12: true,
      renderBackend: "d3dmetal",
    },
  } as const;
  const stage = "/wines/d3dmetal-test.installing";
  const destination = "/wines/d3dmetal-test";
  const archive = "./wine-d3dmetal-test.tar.xz";
  const install = (activate = true) =>
    collect(
      installWineEnvironmentProgram({
        ...options(),
        wineDistro: d3dMetal,
        activate,
      })
    );

  it("checks host and consent before download, and prepares the staged runtime before activation", async () => {
    await install();
    expect(requireD3DMetalLicense).toHaveBeenCalledOnce();
    expect(
      vi.mocked(assertD3DMetalHostSupported).mock.invocationCallOrder[0]
    ).toBeLessThan(
      vi.mocked(requireD3DMetalLicense).mock.invocationCallOrder[0]
    );
    expect(
      vi.mocked(requireD3DMetalLicense).mock.invocationCallOrder[0]
    ).toBeLessThan(download.mock.invocationCallOrder[0]);
    expect(verifyD3DMetalArchive).toHaveBeenCalledWith(
      archive,
      expect.objectContaining({ id: D3DMETAL_RUNTIME_ID })
    );
    expect(tar_extract_directory).toHaveBeenCalledWith(
      archive,
      stage,
      "wine",
      true
    );
    expect(prepareD3DMetalWine).toHaveBeenCalledWith(stage);
    expect(addCertsToWine).toHaveBeenCalledWith(stage);
    expect(
      vi.mocked(prepareD3DMetalWine).mock.invocationCallOrder[0]
    ).toBeLessThan(vi.mocked(createWine).mock.invocationCallOrder[0]);
    expect(exec).toHaveBeenCalledWith(["mv", stage, destination]);
    expect(setKey).toHaveBeenCalledWith("wine_tag", D3DMETAL_RUNTIME_ID);
  });

  it("activates a runtime that bundles the framework without preparing it", async () => {
    vi.mocked(getD3DMetalRuntime).mockReturnValueOnce({
      id: D3DMETAL_RUNTIME_ID,
      displayName: "Bundled D3DMetal",
      url: "https://example.invalid/wine.tar.xz",
      sha256: "0".repeat(64),
      size: 1,
      minimumMacOSVersion: "26.0.0",
      bundledFramework: true,
    });
    await install();
    expect(requireD3DMetalLicense).toHaveBeenCalledOnce();
    expect(prepareD3DMetalWine).not.toHaveBeenCalled();
    expect(isD3DMetalRuntimePrepared).toHaveBeenCalledWith(stage, true);
    expect(exec).toHaveBeenCalledWith(["mv", stage, destination]);
  });

  it("lets overlapping requests fail without blocking the first installation", async () => {
    const program = installWineEnvironmentProgram({
      ...options(),
      wineDistro: d3dMetal,
    });
    await program.next();
    await expect(install(false)).rejects.toThrow("already in progress");
    await program.return();
    await expect(install(false)).resolves.toBeDefined();
  });

  it("does not download a runtime after license decline", async () => {
    vi.mocked(requireD3DMetalLicense).mockRejectedValueOnce(
      new DownloadCancelledError()
    );
    await expect(install()).rejects.toBeInstanceOf(DownloadCancelledError);
    expect(download).not.toHaveBeenCalled();
    expect(exec).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
  });

  it("prepares Wine for per-game use without switching the global runtime", async () => {
    await install(false);
    expect(prepareD3DMetalWine).toHaveBeenCalledWith(stage);
    expect(exec).toHaveBeenCalledWith(["mv", stage, destination]);
    expect(setKey).not.toHaveBeenCalled();
  });

  it("keeps the verified archive for retry and never promotes a failed preparation", async () => {
    vi.mocked(prepareD3DMetalWine).mockRejectedValueOnce(
      new Error("signature failure")
    );
    await expect(install()).rejects.toThrow("signature failure");
    expect(rmrf_dangerously).toHaveBeenCalledWith(stage);
    expect(rmrf_dangerously).not.toHaveBeenCalledWith(destination);
    expect(exec).not.toHaveBeenCalledWith(["mv", stage, destination]);
    expect(removeFile).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
  });

  it("reuses an already prepared installation without touching its binaries", async () => {
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    await install();
    expect(download).not.toHaveBeenCalled();
    expect(requireD3DMetalLicense).not.toHaveBeenCalled();
    expect(prepareD3DMetalWine).not.toHaveBeenCalled();
    expect(addCertsToWine).not.toHaveBeenCalled();
    expect(createWine).toHaveBeenCalledOnce();
  });

  it("discards an archive that fails verification", async () => {
    vi.mocked(verifyD3DMetalArchive).mockRejectedValueOnce(
      new Error("bad signature")
    );
    await expect(install()).rejects.toBeInstanceOf(DownloadFailedError);
    expect(removeFileIfExists).toHaveBeenCalledWith(archive);
    expect(tar_extract_directory).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
  });

  it("reports an incomplete staged runtime as a task failure", async () => {
    vi.mocked(isD3DMetalRuntimePrepared).mockResolvedValueOnce(false);
    await expect(install()).rejects.toBeInstanceOf(TaskFailedError);
    expect(rmrf_dangerously).toHaveBeenCalledWith(stage);
    expect(exec).not.toHaveBeenCalledWith(["mv", stage, destination]);
    expect(setKey).not.toHaveBeenCalled();
  });

  it("preserves an authorization cancellation while preparing the runtime", async () => {
    vi.mocked(prepareD3DMetalWine).mockRejectedValueOnce(
      new Error("user cancelled")
    );
    await expect(install()).rejects.toThrow("user cancelled");
    expect(rmrf_dangerously).toHaveBeenCalledWith(stage);
    expect(setKey).not.toHaveBeenCalled();
  });
});
