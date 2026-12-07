import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@platform/neutralino", () => ({
  stats: vi.fn(),
  fileOrDirExists: vi.fn(),
  resolve: (p: string) => p,
}));
vi.mock("@runtime/command-runner", () => ({ exec: vi.fn() }));
vi.mock("@runtime/storage", () => ({ getKey: vi.fn(), setKey: vi.fn() }));
vi.mock("@logging/logger", () => ({ warn: vi.fn() }));
vi.mock("@wine/wine", () => ({
  ensureActiveWineCompatLink: vi.fn(),
  getWineInstallDir: (id: string) => `/wines/${id}`,
  isWineDistroInstalled: vi.fn(),
}));
vi.mock("@wine/system-wine", () => ({
  GPTK_WINE_ID: "gptk3-system",
  readCustomWineEntries: vi.fn(),
  findConfiguredWine: vi.fn(),
  getCustomWineId: (root: string) => root,
  registerSystemWineRoot: (_id: string, root: string) => root,
}));
import { stats, fileOrDirExists } from "@platform/neutralino";
import { exec } from "@runtime/command-runner";
import { getKey, setKey } from "@runtime/storage";
import { warn } from "@logging/logger";
import { ensureActiveWineCompatLink, isWineDistroInstalled } from "@wine/wine";
import { readCustomWineEntries, findConfiguredWine } from "@wine/system-wine";
import {
  checkWine,
  describeWineHostIncompatibility,
  filterWineDistributionsForHost,
  getWineDistributions,
  isWineRuntimeReady,
  YAAGL_BUILTIN_WINE,
} from "@wine/distro";

const defaultId = "11.0-1-crossover-signed-experimental";
let values: Record<string, string>;
beforeEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  values = {};
  vi.mocked(getKey).mockImplementation(async key => {
    if (!(key in values)) throw new Error("missing");
    return values[key];
  });
  vi.mocked(stats).mockRejectedValue(new Error("not installed"));
  // The shared prefix counts as initialized only when system.reg is present.
  vi.mocked(fileOrDirExists).mockImplementation(async path =>
    path.endsWith("wineprefix/system.reg")
  );
  vi.mocked(readCustomWineEntries).mockResolvedValue([]);
  vi.mocked(isWineDistroInstalled).mockResolvedValue(false);
});

describe("Wine distribution discovery and activation", () => {
  it("detects a system installation and its actual version", async () => {
    vi.mocked(stats).mockResolvedValue({} as never);
    vi.mocked(exec).mockResolvedValue({ stdOut: "3.1\n" } as never);
    expect((await getWineDistributions())[0]).toMatchObject({
      id: "gptk3-system",
      displayName: "Game Porting Toolkit 3.1",
      remoteUrl: "",
    });
  });
  it("ignores a system installation without a version", async () => {
    vi.mocked(stats).mockResolvedValue({} as never);
    vi.mocked(exec).mockResolvedValue({ stdOut: " \n" } as never);
    expect(
      (await getWineDistributions()).some(d => d.id === "gptk3-system")
    ).toBe(false);
  });
  it("offers each valid custom root only once", async () => {
    vi.mocked(readCustomWineEntries).mockResolvedValue([
      { name: "A", binary: "/a" },
      { name: "Alias", binary: "/alias" },
      { name: "Gone", binary: "/gone" },
    ]);
    vi.mocked(findConfiguredWine).mockImplementation(async binary =>
      binary === "/gone" ? undefined : { root: "/custom", binary }
    );
    const custom = (await getWineDistributions()).filter(d => d.customWine);
    expect(custom).toHaveLength(1);
    expect(custom[0]).toMatchObject({
      displayName: "A",
      systemWineRoot: "/custom",
    });
  });
  it("advertises DX12 only for managed D3DMetal or recognized toolkit roots", async () => {
    vi.mocked(stats).mockResolvedValue({} as never);
    vi.mocked(exec).mockImplementation(async segments => {
      const args = segments as string[];
      if (args[0] === "/usr/bin/uname") return { stdOut: "arm64\n" } as never;
      if (args[0] === "/usr/bin/sw_vers")
        return { stdOut: "26.0.0\n" } as never;
      return { stdOut: "4.0\n" } as never;
    });
    vi.mocked(readCustomWineEntries).mockResolvedValue([
      { name: "Custom toolkit", binary: "/local/bin/wine64" },
      { name: "Plain Wine", binary: "/plain/bin/wine64" },
    ]);
    vi.mocked(findConfiguredWine).mockImplementation(async binary => ({
      root: binary.startsWith("/local") ? "/local" : "/plain",
      binary,
    }));
    vi.mocked(fileOrDirExists).mockImplementation(
      async path => path === "/local/lib/external/D3DMetal.framework/D3DMetal"
    );
    const distributions = await getWineDistributions();
    expect(
      distributions.filter(d => d.attributes.supportsD3d12).map(d => d.id)
    ).toEqual([
      "gptk3-system",
      "/local",
      "wine-11.20-d3dmetal-gptk4.0b3-3",
      "wine-11.17-d3dmetal-gptk4.0b2-10",
    ]);
    expect(distributions.find(d => d.id === "/plain")?.systemWineRoot).toBe(
      "/plain"
    );
  });

  it.each([
    ["x86_64", "x86_64"],
    ["arm64", "aarch64"],
  ] as const)(
    "recognizes an imported %s DXMT build with both runtime files",
    async (architecture, wineArchitecture) => {
      vi.mocked(readCustomWineEntries).mockResolvedValue([
        { name: "Imported Wine", binary: "/imported/bin/wine" },
        { name: "Incomplete Wine", binary: "/incomplete/bin/wine" },
      ]);
      vi.mocked(findConfiguredWine).mockImplementation(async binary => ({
        root: binary.startsWith("/imported") ? "/imported" : "/incomplete",
        binary,
      }));
      vi.mocked(fileOrDirExists).mockImplementation(
        async path =>
          path.endsWith(`/${wineArchitecture}-windows/winemetal.dll`) ||
          path === `/imported/lib/wine/${wineArchitecture}-unix/winemetal.so`
      );

      const distributions = await getWineDistributions();
      expect(distributions.find(d => d.id === "/imported")?.attributes).toEqual(
        {
          renderBackend: "dxmt",
          architecture,
        }
      );
      expect(
        distributions.find(d => d.id === "/incomplete")?.attributes
      ).toEqual({});
    }
  );

  it("uses the loader architecture if both DXMT pairs are present", async () => {
    vi.mocked(readCustomWineEntries).mockResolvedValue([
      { name: "Imported Wine", binary: "/imported/bin/wine" },
    ]);
    vi.mocked(findConfiguredWine).mockResolvedValue({
      root: "/imported",
      binary: "/imported/bin/wine",
    });
    vi.mocked(fileOrDirExists).mockImplementation(async path =>
      /\/winemetal\.(dll|so)$/.test(path)
    );
    vi.mocked(exec).mockImplementation(async command => ({
      pid: 0,
      stdOut: command[0] === "/usr/bin/lipo" ? "x86_64\n" : "",
      stdErr: "",
      exitCode: 0,
    }));
    const distributions = await getWineDistributions();
    expect(distributions.find(d => d.id === "/imported")?.attributes).toEqual({
      renderBackend: "dxmt",
      architecture: "x86_64",
    });
  });

  it("keeps a legacy Wine directory out of the new managed D3DMetal root", async () => {
    values = {
      wine_state: "ready",
      wine_tag: "wine-11.17-d3dmetal-gptk4.0b2-10",
    };
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
      wineDistribution: { id: values.wine_tag },
    });
    expect(exec).not.toHaveBeenCalledWith([
      "mv",
      "./wine",
      `/wines/${values.wine_tag}`,
    ]);
  });
  it("requires DXMT files only while using a DXMT runtime", () => {
    expect(isWineRuntimeReady({ renderBackend: "d3dmetal" }, false)).toBe(true);
    expect(isWineRuntimeReady({}, false)).toBe(true);
    expect(isWineRuntimeReady({ renderBackend: "dxmt" }, false)).toBe(false);
    expect(isWineRuntimeReady({ renderBackend: "dxmt" }, true)).toBe(true);
  });
  it("falls back to the recommended build for an unknown channel default", async () => {
    await expect(checkWine("unknown")).resolves.toMatchObject({
      wineReady: false,
      wineDistribution: { id: defaultId },
    });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("can not find default wine version: unknown")
    );
  });
  it("returns the default when state is missing or not ready", async () => {
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
      wineDistribution: { id: defaultId },
    });
    values.wine_state = "installing";
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
    });
  });
  it.each([defaultId, "removed-version"])(
    "resumes pending selection %s with a safe default",
    async tag => {
      values = { wine_state: "update", wine_update_tag: tag };
      await expect(checkWine(defaultId)).resolves.toMatchObject({
        wineReady: false,
        wineDistribution: { id: defaultId },
      });
    }
  );
  it("activates only an installed persisted selection", async () => {
    values = { wine_state: "ready", wine_tag: defaultId };
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: true,
    });
    expect(ensureActiveWineCompatLink).toHaveBeenCalledWith(defaultId);
    vi.mocked(isWineDistroInstalled).mockResolvedValue(false);
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
    });
  });
  it("falls back from an unrecognized persisted selection", async () => {
    values = { wine_state: "ready", wine_tag: "removed-version" };
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
      wineDistribution: { id: defaultId },
    });
  });
  it("requires the shared prefix, not just the ready marker", async () => {
    values = { wine_state: "ready", wine_tag: defaultId };
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    vi.mocked(fileOrDirExists).mockResolvedValue(false);
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: false,
      wineDistribution: { id: defaultId },
    });
    expect(ensureActiveWineCompatLink).not.toHaveBeenCalled();
  });
  it("recovers an installed default when its persisted tag is missing", async () => {
    values.wine_state = "ready";
    vi.mocked(isWineDistroInstalled).mockResolvedValue(true);
    await expect(checkWine(defaultId)).resolves.toMatchObject({
      wineReady: true,
    });
    expect(setKey).toHaveBeenCalledWith("wine_tag", defaultId);
  });
  it("moves a legacy directory but preserves a compatibility symlink", async () => {
    values = { wine_state: "ready", wine_tag: defaultId };
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    vi.mocked(exec).mockImplementation(async segments => {
      const args = segments as string[];
      if (args[0] === "/usr/bin/uname") return { stdOut: "arm64\n" } as never;
      if (args[0] === "/usr/bin/sw_vers") return { stdOut: "26.4\n" } as never;
      if (args[0] === "test") throw new Error("not a symlink");
      return {} as never;
    });
    await checkWine(defaultId);
    expect(exec).toHaveBeenCalledWith(["mv", "./wine", `/wines/${defaultId}`]);
    vi.mocked(exec)
      .mockClear()
      .mockResolvedValue({} as never);
    await checkWine(defaultId);
    expect(exec).not.toHaveBeenCalledWith([
      "mv",
      "./wine",
      `/wines/${defaultId}`,
    ]);
  });
});

describe("Wine build availability by host", () => {
  const wine1122 = YAAGL_BUILTIN_WINE.find(
    wine => wine.id === "wine-11-22-alpha-1-arm64"
  );

  it("pins Wine 11.22 ARM64 to the upstream release asset", () => {
    expect(wine1122).toMatchObject({
      displayName: "Wine 11.22 ARM64 (Alpha)",
      checksum:
        "sha-256=45480533a1b4bb7cbf6d1dc2ae05dee4546b2e655dd064b661621c3efd506ba1",
      attributes: {
        architecture: "arm64",
        minimumMacOSVersion: "26.4.0",
        renderBackend: "dxmt",
        winePath: "wine",
      },
    });
    expect(wine1122?.remoteUrl).toContain(
      "releases/download/wine-11-22-alpha1/wine-11.22-alpha-1-arm64.tar.xz"
    );
  });

  it("offers Wine 11.22 only on an ARM Mac that meets its macOS floor", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "arm64",
      macOSVersion: "26.4.0",
    });
    expect(visible.map(wine => wine.id)).toContain("wine-11-22-alpha-1-arm64");
  });

  it("hides Wine 11.22 below its minimum macOS version", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "arm64",
      macOSVersion: "26.3.1",
    });
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11-22-alpha-1-arm64"
    );
  });

  it("hides D3DMetal runtimes below their macOS minimum", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "arm64",
      macOSVersion: "15.6",
    });
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11.20-d3dmetal-gptk4.0b3-3"
    );
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11.17-d3dmetal-gptk4.0b2-10"
    );
  });

  it("offers D3DMetal runtimes from macOS 26 on Apple silicon", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "arm64",
      macOSVersion: "26.0.0",
    });
    expect(visible.map(wine => wine.id)).toContain(
      "wine-11.20-d3dmetal-gptk4.0b3-3"
    );
    expect(visible.map(wine => wine.id)).toContain(
      "wine-11.17-d3dmetal-gptk4.0b2-10"
    );
  });

  it("hides ARM-only builds on an Intel Mac", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "x64",
      macOSVersion: "15.0.0",
    });
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11-22-alpha-1-arm64"
    );
    expect(visible.map(wine => wine.id)).toContain(
      "11.0-1-crossover-signed-experimental"
    );
  });

  it("explains why a build cannot run on this Mac", () => {
    const recommended = YAAGL_BUILTIN_WINE.find(wine => wine.id === defaultId);
    expect(recommended).toBeDefined();
    expect(
      describeWineHostIncompatibility(recommended!, {
        architecture: "x64",
        macOSVersion: "14.6",
      })
    ).toBe("requires macOS 15.0.0 or later");
    expect(
      describeWineHostIncompatibility(recommended!, {
        architecture: "arm64",
        macOSVersion: "15.0.0",
      })
    ).toBeUndefined();
    expect(
      describeWineHostIncompatibility(wine1122!, {
        architecture: "x64",
        macOSVersion: "26.4.0",
      })
    ).toBe("requires Apple silicon");
  });

  it("has no compatible built-in Wine on Intel Macs below macOS 15", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {
      architecture: "x64",
      macOSVersion: "14.6",
    });
    expect(visible).toEqual([]);
  });

  it("keeps every build visible when the host is unknown", () => {
    const visible = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, {});
    expect(visible).toHaveLength(YAAGL_BUILTIN_WINE.length);
  });

  it("recognizes an Intel host from uname", async () => {
    vi.mocked(exec).mockImplementation(async segments => {
      const args = segments as string[];
      if (args[0] === "/usr/bin/uname") return { stdOut: "x86_64\n" } as never;
      if (args[0] === "/usr/bin/sw_vers")
        return { stdOut: "15.0.0\n" } as never;
      return {} as never;
    });
    const visible = await getWineDistributions();
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11-22-alpha-1-arm64"
    );
  });

  it("falls back to the Neutralino runtime for the host architecture", async () => {
    vi.stubGlobal("Neutralino", {
      computer: { getArch: vi.fn().mockResolvedValue("x64") },
    });
    vi.mocked(exec).mockImplementation(async segments => {
      const args = segments as string[];
      if (args[0] === "/usr/bin/uname") throw new Error("uname unavailable");
      if (args[0] === "/usr/bin/sw_vers")
        return { stdOut: "15.0.0\n" } as never;
      return {} as never;
    });
    const visible = await getWineDistributions();
    expect(visible.map(wine => wine.id)).not.toContain(
      "wine-11-22-alpha-1-arm64"
    );
  });
});
