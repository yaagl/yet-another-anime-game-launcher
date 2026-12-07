import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@logging/logger", () => ({ log: vi.fn(async () => undefined) }));
vi.mock("@platform/neutralino", () => ({
  fileOrDirExists: vi.fn(async () => false),
  readFile: vi.fn(async () => ""),
  removeFile: vi.fn(async () => undefined),
  removeFileIfExists: vi.fn(async () => undefined),
  resolve: (path: string) => `/launcher/${path.replace(/^\.\//, "")}`,
  resolveResource: (path: string) => `/resources/${path}`,
  writeBinary: vi.fn(async () => undefined),
  writeFile: vi.fn(async () => undefined),
}));
vi.mock("@runtime/command-runner", () => ({ exec: vi.fn() }));
vi.mock("@runtime/macos-filesystem", () => ({
  cp: vi.fn(async () => undefined),
  forceMove: vi.fn(async () => undefined),
  mkdirp: vi.fn(async () => undefined),
}));
vi.mock("@runtime/patching", () => ({
  md5: vi.fn(async () => ""),
  xdelta3: vi.fn(async () => undefined),
}));

import { fileOrDirExists } from "@platform/neutralino";
import { exec } from "@runtime/command-runner";
import { cp, forceMove } from "@runtime/macos-filesystem";
import type { Storage } from "@runtime/storage";
import {
  applyMhypBaseReplacement,
  applyRuntimeReplacements,
  patchProgram,
  patchRevertProgram,
  RuntimeReplacementConfigInvalidError,
  RuntimeReplacementFileMissingError,
  RuntimeReplacementImpossibleError,
  RuntimeReplacementVerificationError,
  withoutRuntimeReplacements,
} from "@src/clients/mhy/patch";
import type { Config } from "@config";
import type { Server } from "@constants";
import type { Wine } from "@wine";
import { DXMT_FILES } from "@wine/runtime-resources";

const gameDir = "/Games/AnimeGame";
const source = "/tmp/replacement.dll";

function configWith(entries: Array<Record<string, unknown>>): Config {
  return {
    runtimeReplacementsEnabled: true,
    runtimeReplacements: entries,
  } as unknown as Config;
}

const fileOrDirExistsMock = vi.mocked(fileOrDirExists);
const execMock = vi.mocked(exec);

beforeEach(() => {
  vi.clearAllMocks();
  fileOrDirExistsMock.mockImplementation(
    async path =>
      path === source ||
      (path.startsWith(gameDir) && !path.includes(".yaagl-runtime"))
  );
  execMock.mockImplementation(async command => {
    // Both the source and the target "exist" unless a row is unsafe.
    if (command[0] === "test") {
      return { exitCode: 0, stdOut: "", stdErr: "" } as never;
    }
    if (command[0] === "cmp") {
      // Source and target differ; the temporary copy also differs so the
      // verification path can be exercised.
      throw new Error("files differ");
    }
    return { exitCode: 0, stdOut: "", stdErr: "" } as never;
  });
});

describe("runtime replacement failures", () => {
  it("asks before skipping when an enabled row has no source path", async () => {
    await expect(
      applyMhypBaseReplacement(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "runtime.dll",
            replacementPath: "",
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementConfigInvalidError);
  });

  it("keeps the missing-source modal for a source file that is not there", async () => {
    execMock.mockImplementation(async command => {
      if (command[0] === "test") throw new Error("missing");
      return { exitCode: 0, stdOut: "", stdErr: "" } as never;
    });

    await expect(
      applyMhypBaseReplacement(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "runtime.dll",
            replacementPath: "/tmp/absent.dll",
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementFileMissingError);
  });

  it("skips a structurally unsafe target without asking", async () => {
    await expect(
      applyMhypBaseReplacement(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "../../Documents/runtime.dll",
            replacementPath: source,
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementImpossibleError);
  });

  it("skips duplicate targets without asking", async () => {
    await expect(
      applyMhypBaseReplacement(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "runtime.dll",
            replacementPath: source,
          },
          {
            enabled: true,
            targetRelativePath: "runtime.dll",
            replacementPath: source,
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementImpossibleError);
  });

  it("keeps a replacement under a symlinked directory out of the plan", async () => {
    await expect(
      applyRuntimeReplacements(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "linked/runtime.dll",
            replacementPath: source,
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementImpossibleError);
    expect(execMock).toHaveBeenCalledWith(
      ["test", "-L", `${gameDir}/linked`],
      {},
      false
    );
    expect(cp).not.toHaveBeenCalled();
    expect(forceMove).not.toHaveBeenCalled();
  });

  it("reserves the renderer files when another launcher setting manages them", async () => {
    await expect(
      applyRuntimeReplacements(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "./DXGI.dll",
            replacementPath: source,
          },
        ]),
        { reservedTargets: ["dxgi.dll"] }
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementImpossibleError);
    expect(cp).not.toHaveBeenCalled();
    expect(forceMove).not.toHaveBeenCalled();
  });

  it("does not apply legacy file overrides in the generic control", async () => {
    const legacyOnly = {
      workaround4: true,
      mhypBaseReplacementPath: source,
    } as Config;
    await expect(applyRuntimeReplacements(gameDir, legacyOnly)).resolves.toBe(
      false
    );
    expect(cp).not.toHaveBeenCalled();
    expect(forceMove).not.toHaveBeenCalled();
  });

  it("asks when the temporary copy fails verification", async () => {
    await expect(
      applyMhypBaseReplacement(
        gameDir,
        configWith([
          {
            enabled: true,
            targetRelativePath: "runtime.dll",
            replacementPath: source,
          },
        ])
      )
    ).rejects.toBeInstanceOf(RuntimeReplacementVerificationError);
  });

  it("disables every replacement source for a skip-and-launch retry", () => {
    const disabled = withoutRuntimeReplacements({
      runtimeReplacementsEnabled: true,
      runtimeReplacements: [{ enabled: true }],
      workaround4: true,
      mhypBaseReplacementPath: "/tmp/file",
    });

    expect(disabled.runtimeReplacementsEnabled).toBe(false);
    expect(disabled.runtimeReplacements).toEqual([]);
    expect(disabled.workaround4).toBe(false);
    expect(disabled.mhypBaseReplacementPath).toBe("");
  });
});

it("restores the DXMT originals after the first runtime copy fails", async () => {
  const wine = {
    prefix: "/prefix",
    wineRoot: "/wine",
    attributes: { renderBackend: "dxmt", architecture: "arm64" },
  } as unknown as Wine;
  const server: Server = {
    id: "hyg_cn",
    update_url: "",
    adv_url: "",
    cps: "",
    channel_id: 1,
    subchannel_id: 1,
    product_name: "HYG",
    executable: "Game.exe",
    dataDir: "Game_Data",
    THE_REAL_COMPANY_NAME: "Company",
    patched: [],
    added: [],
    removed: [],
    hosts: "",
  };
  const config = configWith([]);
  let patchState: string | null = null;
  const storage: Storage = {
    async getKey() {
      if (patchState === null) throw new Error("Missing patch marker");
      return patchState;
    },
    async getKeyOrDefault(_key, fallback) {
      return patchState ?? fallback;
    },
    async setKey(_key, value) {
      patchState = value;
    },
  };
  const firstLibrary = `/wine/lib/wine/aarch64-windows/${DXMT_FILES[0]}`;
  const backup = firstLibrary + ".bak";
  fileOrDirExistsMock.mockImplementation(async path => path === backup);
  vi.mocked(cp).mockRejectedValueOnce(new Error("Copy interrupted"));

  const apply = patchProgram(gameDir, wine, server, config, undefined, storage);
  await expect(apply.next()).rejects.toThrow("Copy interrupted");
  expect(patchState).toBe("pending:/prefix");
  expect(forceMove).toHaveBeenCalledWith(firstLibrary, backup);
  vi.mocked(forceMove).mockClear();

  const revert = patchRevertProgram(gameDir, wine, server, config, storage);
  for await (const _step of revert) {
    // Drain the progress commands to perform the restore.
  }
  expect(forceMove).toHaveBeenCalledTimes(1);
  expect(forceMove).toHaveBeenCalledWith(backup, firstLibrary);
  expect(patchState).toBeNull();
});
