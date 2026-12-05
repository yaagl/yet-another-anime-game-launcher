import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@runtime", () => ({
  exec: vi.fn(),
  forceMove: vi.fn(),
  mkdirp: vi.fn(),
  rmrf_dangerously: vi.fn(),
  formatDownloadSpeed: (n: number) => `${n} B/s`,
  humanFileSize: (n: number) => `${n} B`,
}));
vi.mock("@runtime/storage", () => ({
  getKeyOrDefault: vi.fn(),
  setKey: vi.fn(),
}));
vi.mock("@platform/neutralino", () => ({
  fileOrDirExists: vi.fn(),
  stats: vi.fn(),
  removeFileIfExists: vi.fn(),
  writeFile: vi.fn(),
}));
vi.mock("@logging/logger", () => ({ warn: vi.fn() }));
vi.mock("@platform/neutralino/path", () => ({
  resolve: vi.fn((p: string) => p),
}));
import { exec, forceMove, rmrf_dangerously } from "@runtime";
import { warn } from "@logging/logger";
import {
  fileOrDirExists,
  stats,
  removeFileIfExists,
  writeFile,
} from "@platform/neutralino";
import { getKeyOrDefault, setKey } from "@runtime/storage";
import { resolve } from "@platform/neutralino/path";
import {
  checkAndDownloadDXMT,
  checkAndDownloadDXVK,
  checkAndDownloadJadeite,
  checkAndDownloadMoltenVK,
  checkAndDownloadReshade,
  getDXMTArchitecture,
  isDXMTInstalled,
  jadeiteExecutable,
} from "@wine/runtime-resources";
import { DownloadCancelledError, DownloadFailedError } from "@download/control";
const download = vi.fn();
const checksum =
  "fbc0721fb72ebafd2bad0dbdd3d13a52056fd10c4a9a699cee2689363823255b";
const validFile = { size: 1, isFile: true, isDirectory: false };
const build = "654f547ffab4e0c395ee368aad52bb4586b04576";
const archive = `dxmt-${build}.zip`;
const aria2 = { doStreamingDownload: download } as never;
async function collect(program: AsyncGenerator<unknown>) {
  const commands: unknown[] = [];
  for await (const command of program) commands.push(command);
  return commands;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getKeyOrDefault).mockResolvedValue("0.0.0");
  vi.mocked(fileOrDirExists).mockResolvedValue(false);
  vi.mocked(stats).mockReset().mockResolvedValue(validFile);
  vi.mocked(exec)
    .mockReset()
    .mockResolvedValue({ stdOut: checksum } as never);
  vi.mocked(setKey).mockReset();
  vi.mocked(removeFileIfExists).mockReset();
  download.mockReset().mockImplementation(async function* () {
    yield { completedLength: 50n, totalLength: 100n, downloadSpeed: 10n };
  });
});

describe("Wine runtime resource installation", () => {
  it("checks the installed DXMT version", async () => {
    await expect(isDXMTInstalled()).resolves.toBe(false);
    for (const marker of ["0.80.0", "invalid"]) {
      vi.mocked(getKeyOrDefault).mockResolvedValue(marker);
      await expect(isDXMTInstalled()).resolves.toBe(false);
    }
    vi.mocked(getKeyOrDefault).mockResolvedValue("654f547");
    await expect(isDXMTInstalled()).resolves.toBe(true);
    for (const info of [
      { ...validFile, size: 0 },
      { ...validFile, isFile: false },
    ]) {
      vi.mocked(stats).mockResolvedValueOnce(info);
      await expect(isDXMTInstalled()).resolves.toBe(false);
    }
    vi.mocked(stats).mockRejectedValueOnce(new Error("Missing file"));
    await expect(isDXMTInstalled()).resolves.toBe(false);
  });
  it("requires the MoltenVK file as well as the version marker", async () => {
    vi.mocked(getKeyOrDefault).mockResolvedValue("1.2.2");
    await expect(collect(checkAndDownloadMoltenVK(aria2))).resolves.toEqual([]);
    vi.mocked(stats).mockRejectedValueOnce(new Error("Missing file"));
    expect(await collect(checkAndDownloadMoltenVK(aria2))).toContainEqual([
      "setProgress",
      50,
    ]);
    expect(setKey).toHaveBeenCalledWith("installed_moltenvk_version", "1.2.2");
  });
  it("keeps a cancelled MoltenVK download cancellable", async () => {
    download.mockImplementation(async function* () {
      throw new DownloadCancelledError();
    });
    await expect(
      collect(checkAndDownloadMoltenVK(aria2))
    ).rejects.toBeInstanceOf(DownloadCancelledError);
    expect(removeFileIfExists).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
  });
  it("cleans a partial DXVK library before reporting a typed failure", async () => {
    download.mockImplementation(async function* () {
      throw new Error("network");
    });
    await expect(collect(checkAndDownloadDXVK(aria2))).rejects.toBeInstanceOf(
      DownloadFailedError
    );
    expect(removeFileIfExists).toHaveBeenCalledWith("./dxvk/d3d9.dll");
    expect(setKey).not.toHaveBeenCalled();
  });
  it("keeps a cancelled DXVK download cancellable", async () => {
    download.mockImplementation(async function* () {
      throw new DownloadCancelledError();
    });
    await expect(collect(checkAndDownloadDXVK(aria2))).rejects.toBeInstanceOf(
      DownloadCancelledError
    );
    expect(removeFileIfExists).not.toHaveBeenCalled();
  });
  it("downloads all DXVK libraries before recording its installed version", async () => {
    const commands = await collect(checkAndDownloadDXVK(aria2));
    expect(download).toHaveBeenCalledTimes(4);
    expect(commands).toContainEqual(["setProgress", 50]);
    expect(setKey).toHaveBeenCalledWith(
      "installed_dxvk_version",
      expect.any(String)
    );
  });
  it("extracts Jadeite, records the version, then removes the installer ZIP", async () => {
    expect(
      await collect(checkAndDownloadJadeite(aria2, undefined, "game"))
    ).toContainEqual(["setProgress", 50]);
    expect(download).toHaveBeenCalledWith(
      expect.objectContaining({
        downloadKey: "game",
        runtimeName: "jadeite-4.1.0.zip",
      })
    );
    expect(exec).toHaveBeenCalledWith([
      "/usr/bin/unzip",
      "-oq",
      "./jadeite/x86_64/archive.zip",
      "-d",
      "./jadeite/x86_64",
    ]);
    expect(setKey).toHaveBeenCalledWith(
      "installed_jadeite_version_x86_64",
      "4.1.0"
    );
    expect(removeFileIfExists).toHaveBeenCalledWith(
      "./jadeite/x86_64/archive.zip"
    );
    expect(vi.mocked(exec).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(setKey).mock.invocationCallOrder[0]
    );
    const removalOrders =
      vi.mocked(removeFileIfExists).mock.invocationCallOrder;
    expect(vi.mocked(setKey).mock.invocationCallOrder[0]).toBeLessThan(
      Math.max(...removalOrders)
    );
  });
  it("resolves the Jadeite installer under the launcher data directory", async () => {
    vi.mocked(resolve).mockImplementation((p: string) =>
      p.startsWith("./") ? `/data/${p.slice(2)}` : p
    );
    try {
      await collect(checkAndDownloadJadeite(aria2));
      expect(download).toHaveBeenCalledWith(
        expect.objectContaining({
          absDst: "/data/jadeite/x86_64/archive.zip",
        })
      );
    } finally {
      vi.mocked(resolve).mockImplementation((p: string) => p);
    }
  });
  it("discards a Jadeite ZIP that cannot be extracted without saving the version", async () => {
    vi.mocked(exec).mockRejectedValueOnce(new Error("cannot unpack"));
    await expect(
      collect(checkAndDownloadJadeite(aria2))
    ).rejects.toBeInstanceOf(DownloadFailedError);
    expect(setKey).not.toHaveBeenCalled();
    expect(removeFileIfExists).toHaveBeenCalledWith(
      "./jadeite/x86_64/archive.zip"
    );
    expect(rmrf_dangerously).toHaveBeenCalledWith("./jadeite/x86_64");
  });
  it("keeps a cancelled Jadeite extraction cancellable", async () => {
    vi.mocked(exec).mockRejectedValueOnce(new DownloadCancelledError());
    await expect(
      collect(checkAndDownloadJadeite(aria2))
    ).rejects.toBeInstanceOf(DownloadCancelledError);
    expect(removeFileIfExists).not.toHaveBeenCalledWith(
      "./jadeite/x86_64/archive.zip"
    );
    expect(setKey).not.toHaveBeenCalled();
  });
  it("waits for a shared Jadeite install before checking for a leftover ZIP", async () => {
    const first = checkAndDownloadJadeite(aria2);
    await first.next();
    const second = collect(checkAndDownloadJadeite(aria2));
    vi.mocked(setKey).mockImplementation(async (_key, version) => {
      vi.mocked(getKeyOrDefault).mockResolvedValue(version ?? "0.0.0");
    });

    await collect(first);
    await expect(second).resolves.toEqual([]);
    expect(download).toHaveBeenCalledTimes(1);
    expect(removeFileIfExists).toHaveBeenCalledTimes(2);
  });
  it("drops the legacy flat Jadeite payload before installing per architecture", async () => {
    vi.mocked(fileOrDirExists).mockImplementation(
      async path => path === "./jadeite/jadeite.exe"
    );
    await collect(checkAndDownloadJadeite(aria2));
    expect(removeFileIfExists).toHaveBeenCalledWith("./jadeite/jadeite.exe");
    expect(removeFileIfExists).toHaveBeenCalledWith("./jadeite/archive.zip");
  });
  it("logs cleanup failures without blocking use of installed Jadeite", async () => {
    vi.mocked(getKeyOrDefault).mockResolvedValue("4.1.0");
    vi.mocked(removeFileIfExists).mockRejectedValueOnce(new Error("denied"));
    vi.mocked(warn).mockResolvedValue(undefined);
    await expect(collect(checkAndDownloadJadeite(aria2))).resolves.toEqual([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("denied"));
    expect(download).not.toHaveBeenCalled();
  });
  it("extracts DXMT and passes the per-game download key", async () => {
    await collect(checkAndDownloadDXMT(aria2, "game"));
    expect(download).toHaveBeenCalledWith({
      uri: `https://github.com/yaagl/anime-game-wine/releases/download/dxmt-654f547/${archive}`,
      absDst: `dxmt-staging/${archive}`,
      checksum: "sha-256=" + checksum,
      runtimeName: archive,
      downloadKey: "game",
    });
    expect(exec).toHaveBeenCalledWith([
      "/usr/bin/unzip",
      "-oq",
      `dxmt-staging/${archive}`,
      `dxmt-${build}.tar.gz`,
      "-d",
      "./dxmt-staging",
    ]);
    expect(exec).toHaveBeenCalledWith(
      expect.arrayContaining(["/usr/bin/tar", "-xf"])
    );
    for (const architecture of ["x86_64", "aarch64"]) {
      expect(forceMove).toHaveBeenCalledWith(
        `dxmt-staging/${build}/${architecture}-windows`,
        `dxmt-staging/runtime/${architecture}-windows`
      );
      expect(forceMove).toHaveBeenCalledWith(
        `dxmt-staging/${build}/${architecture}-unix`,
        `dxmt-staging/runtime/${architecture}-unix`
      );
    }
    expect(setKey).toHaveBeenCalledWith("installed_dxmt_version", "654f547");
    expect(rmrf_dangerously).toHaveBeenLastCalledWith("./dxmt-staging");
  });
  it("preserves the old DXMT runtime after extraction keeps failing", async () => {
    vi.mocked(exec).mockImplementation(async command => {
      if (command[0] === "/usr/bin/unzip") throw new Error("corrupt archive");
      return { stdOut: checksum } as never;
    });
    await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
      DownloadFailedError
    );
    expect(download).toHaveBeenCalledTimes(2);
    expect(forceMove).not.toHaveBeenCalledWith("./dxmt", "./dxmt-backup");
    expect(setKey).not.toHaveBeenCalled();
    expect(rmrf_dangerously).toHaveBeenCalledWith("./dxmt-staging");
  });
  it("retries a corrupt DXMT download once and succeeds", async () => {
    vi.mocked(exec)
      .mockResolvedValueOnce({ stdOut: "wrong-hash" } as never)
      .mockResolvedValue({ stdOut: checksum } as never);
    await collect(checkAndDownloadDXMT(aria2));
    expect(download).toHaveBeenCalledTimes(2);
    expect(setKey).toHaveBeenCalledWith("installed_dxmt_version", "654f547");
  });
  it("restores the backup runtime and retries when swapping fails", async () => {
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    vi.mocked(forceMove).mockImplementation(async source => {
      if (source === "dxmt-staging/runtime") throw new Error("Swap failed");
      return {} as never;
    });
    try {
      await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
        DownloadFailedError
      );
      expect(forceMove).toHaveBeenCalledWith("./dxmt-backup", "./dxmt");
      expect(setKey).not.toHaveBeenCalled();
      expect(rmrf_dangerously).toHaveBeenCalledWith("./dxmt-staging");
    } finally {
      vi.mocked(forceMove).mockReset();
    }
  });
  it("cleans a corrupt DXMT download before reporting the final failure", async () => {
    vi.mocked(exec).mockResolvedValue({ stdOut: "wrong-hash" } as never);
    await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
      DownloadFailedError
    );
    expect(download).toHaveBeenCalledTimes(2);
    expect(setKey).not.toHaveBeenCalled();
    expect(rmrf_dangerously).toHaveBeenCalledWith("./dxmt-staging");
  });
  it("keeps a cancelled DXMT download cancellable", async () => {
    download.mockImplementation(async function* () {
      throw new DownloadCancelledError();
    });
    await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
      DownloadCancelledError
    );
    expect(setKey).not.toHaveBeenCalled();
    expect(rmrf_dangerously).toHaveBeenCalledWith("./dxmt-staging");
  });
  it("reports missing DXMT runtime files as a download failure", async () => {
    vi.mocked(stats).mockRejectedValue(new Error("Missing file"));
    await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
      DownloadFailedError
    );
    expect(download).toHaveBeenCalledTimes(2);
    expect(setKey).not.toHaveBeenCalled();
    expect(rmrf_dangerously).toHaveBeenCalledWith("./dxmt-staging");
  });
  it("does not leave a half-swapped runtime when no backup exists", async () => {
    vi.mocked(forceMove).mockImplementation(async source => {
      if (source === "dxmt-staging/runtime") throw new Error("Swap failed");
      return {} as never;
    });
    try {
      await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
        DownloadFailedError
      );
      expect(forceMove).not.toHaveBeenCalledWith("./dxmt-backup", "./dxmt");
      expect(setKey).not.toHaveBeenCalled();
    } finally {
      vi.mocked(forceMove).mockReset();
    }
  });
  it("restores an existing backup when the runtime directory is missing", async () => {
    vi.mocked(fileOrDirExists).mockImplementation(
      async path => path === "./dxmt-backup"
    );
    vi.mocked(forceMove).mockImplementation(async source => {
      if (source === "dxmt-staging/runtime") throw new Error("Swap failed");
      return {} as never;
    });
    try {
      await expect(collect(checkAndDownloadDXMT(aria2))).rejects.toBeInstanceOf(
        DownloadFailedError
      );
      expect(forceMove).toHaveBeenCalledWith("./dxmt-backup", "./dxmt");
      expect(setKey).not.toHaveBeenCalled();
    } finally {
      vi.mocked(forceMove).mockReset();
    }
  });
  it("downloads DXMT once across simultaneous game requests", async () => {
    vi.mocked(setKey).mockImplementation(async (_key, version) => {
      vi.mocked(getKeyOrDefault).mockResolvedValue(version ?? "");
    });
    await Promise.all([
      collect(checkAndDownloadDXMT(aria2)),
      collect(checkAndDownloadDXMT(aria2)),
    ]);
    expect(download).toHaveBeenCalledTimes(1);
  });
  it("extracts the ReShade installer directly and writes paths for the selected prefix", async () => {
    await collect(
      checkAndDownloadReshade(
        aria2,
        { toWinePath: (p: string) => `Z:${p}` } as never,
        "/game"
      )
    );
    expect(exec).toHaveBeenCalledWith([
      "/usr/bin/tar",
      "-xf",
      "reshade/install.exe",
      "-C",
      "./reshade",
    ]);
    expect(forceMove).toHaveBeenCalledWith(
      "reshade/ReShade64.dll",
      "reshade/dxgi.dll"
    );
    expect(writeFile).toHaveBeenCalledWith(
      "/game/ReShade.ini",
      expect.stringContaining("EffectSearchPaths=Z:")
    );
    expect(setKey).toHaveBeenCalledWith("installed_reshade", "5.8.0");
    expect(removeFileIfExists).toHaveBeenCalledWith("reshade/install.zip");
    expect(removeFileIfExists).toHaveBeenCalledWith("reshade/install.exe");
    expect(removeFileIfExists).toHaveBeenCalledTimes(2);
  });
  it("removes leftover ReShade installers from a previous successful install", async () => {
    vi.mocked(getKeyOrDefault).mockResolvedValue("5.8.0");
    await collect(checkAndDownloadReshade(aria2, {} as never, "/game"));
    expect(removeFileIfExists).toHaveBeenCalledWith("reshade/install.zip");
    expect(removeFileIfExists).toHaveBeenCalledWith("reshade/install.exe");
    expect(download).not.toHaveBeenCalled();
  });
  it("discards a ReShade installer that cannot be extracted so retry can download it", async () => {
    vi.mocked(exec).mockRejectedValueOnce(new Error("invalid archive"));
    const program = collect(
      checkAndDownloadReshade(aria2, {} as never, "/game")
    );
    await expect(program).rejects.toBeInstanceOf(DownloadFailedError);
    await expect(program).rejects.toThrow("invalid archive");
    expect(forceMove).not.toHaveBeenCalled();
    expect(setKey).not.toHaveBeenCalled();
    expect(removeFileIfExists).toHaveBeenCalledWith("reshade/install.exe");
    expect(removeFileIfExists).toHaveBeenCalledTimes(1);
  });
  it("cleans a partial MoltenVK download before reporting a typed failure", async () => {
    download.mockImplementation(async function* () {
      throw new Error("network");
    });
    await expect(
      collect(checkAndDownloadMoltenVK(aria2))
    ).rejects.toBeInstanceOf(DownloadFailedError);
    expect(removeFileIfExists).toHaveBeenCalledWith(
      "./moltenvk/libMoltenVK.dylib"
    );
    expect(setKey).not.toHaveBeenCalled();
  });
  it.each([
    ["1.10.4-alpha.20230402", checkAndDownloadDXVK],
    ["4.1.0", checkAndDownloadJadeite],
    ["654f547", checkAndDownloadDXMT],
  ] as const)("skips an up-to-date runtime %s", async (version, install) => {
    vi.mocked(getKeyOrDefault).mockResolvedValue(version);
    await expect(collect(install(aria2))).resolves.toEqual([]);
    expect(download).not.toHaveBeenCalled();
  });
  it.each([
    ["1.2.2", checkAndDownloadMoltenVK],
    ["1.10.4-alpha.20230402", checkAndDownloadDXVK],
    ["4.1.0", checkAndDownloadJadeite],
    [
      "5.8.0",
      (manager: typeof aria2) =>
        checkAndDownloadReshade(manager, {} as never, "/game"),
    ],
  ] as const)(
    "redownloads runtime %s for malformed markers or missing files",
    async (version, install) => {
      for (const marker of ["invalid", version]) {
        vi.mocked(getKeyOrDefault).mockResolvedValue(marker);
        vi.mocked(stats).mockRejectedValue(new Error("Missing file"));
        const program = install(aria2);
        try {
          expect(await program.next()).toMatchObject({
            value: ["setStateText", "DOWNLOADING_ENVIRONMENT"],
          });
        } finally {
          await program.return(undefined);
        }
      }
    }
  );
});

describe("ARM64 Wine runtime selection", () => {
  const arm64Wine = {
    attributes: { architecture: "arm64", renderBackend: "dxmt" },
  } as never;
  const x64Wine = {
    attributes: { architecture: "x86_64", renderBackend: "dxmt" },
  } as never;

  it("maps the Wine architecture onto the DXMT runtime layout", () => {
    expect(getDXMTArchitecture(arm64Wine)).toBe("aarch64");
    expect(getDXMTArchitecture(x64Wine)).toBe("x86_64");
    expect(getDXMTArchitecture()).toBe("x86_64");
  });

  it("installs both DXMT architecture pairs from a single download", async () => {
    await collect(checkAndDownloadDXMT(aria2));
    expect(download).toHaveBeenCalledTimes(1);
    for (const architecture of ["x86_64", "aarch64"]) {
      expect(forceMove).toHaveBeenCalledWith(
        `dxmt-staging/${build}/${architecture}-windows`,
        `dxmt-staging/runtime/${architecture}-windows`
      );
      expect(forceMove).toHaveBeenCalledWith(
        `dxmt-staging/${build}/${architecture}-unix`,
        `dxmt-staging/runtime/${architecture}-unix`
      );
    }
    expect(setKey).toHaveBeenCalledWith("installed_dxmt_version", "654f547");
    expect(setKey).not.toHaveBeenCalledWith(
      "installed_dxmt_version",
      "654f547-aarch64"
    );
  });

  it("does not download DXMT again after a game switches Wine architecture", async () => {
    await collect(checkAndDownloadDXMT(aria2));
    expect(download).toHaveBeenCalledTimes(1);
    vi.mocked(getKeyOrDefault).mockResolvedValue("654f547");
    await expect(collect(checkAndDownloadDXMT(aria2))).resolves.toEqual([]);
    expect(download).toHaveBeenCalledTimes(1);
  });

  it("requires both DXMT architecture pairs before reporting the runtime ready", async () => {
    vi.mocked(getKeyOrDefault).mockResolvedValue("654f547");
    await expect(isDXMTInstalled()).resolves.toBe(true);
    vi.mocked(stats).mockImplementation(async path => {
      if (path.endsWith("aarch64-unix/winemetal.so"))
        throw new Error("Missing file");
      return validFile as never;
    });
    await expect(isDXMTInstalled()).resolves.toBe(false);
  });

  it("downloads the jadeite arm64-ready build into its own directory", async () => {
    await collect(checkAndDownloadJadeite(aria2, arm64Wine));
    expect(download).toHaveBeenCalledWith({
      uri: "https://web.aws.riverfog7.com/files/jadeite/v4.1.0-arm64-ready.zip",
      absDst: "./jadeite/arm64/archive.zip",
      checksum:
        "sha-256=13f9877dd7bf54287e5860fb9211d8667a3bb1ee4263bb0c0c6559f41dcd647b",
      runtimeName: "jadeite-4.1.0-arm64-ready.zip",
      downloadKey: undefined,
    });
    expect(exec).toHaveBeenCalledWith([
      "/usr/bin/unzip",
      "-oq",
      "./jadeite/arm64/archive.zip",
      "-d",
      "./jadeite/arm64",
    ]);
    expect(setKey).toHaveBeenCalledWith(
      "installed_jadeite_version_arm64",
      "4.1.0-arm64-ready"
    );
  });

  it("keeps the other architecture's Jadeite when one build is replaced", async () => {
    await collect(checkAndDownloadJadeite(aria2, x64Wine));
    expect(rmrf_dangerously).toHaveBeenCalledWith("./jadeite/x86_64");
    expect(rmrf_dangerously).not.toHaveBeenCalledWith("./jadeite/arm64");
  });

  it("points each architecture at its own jadeite.exe", () => {
    expect(jadeiteExecutable(arm64Wine)).toBe("./jadeite/arm64/jadeite.exe");
    expect(jadeiteExecutable(x64Wine)).toBe("./jadeite/x86_64/jadeite.exe");
    expect(jadeiteExecutable()).toBe("./jadeite/x86_64/jadeite.exe");
  });
});
