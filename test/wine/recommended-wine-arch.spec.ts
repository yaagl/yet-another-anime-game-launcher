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

import {
  ARM64_RECOMMENDED_WINE_DISTRO_ID,
  RECOMMENDED_WINE_DISTRO_ID,
  initRecommendedWineDistro,
  resolveRecommendedWineDistro,
} from "@wine/distro";

describe("recommended Wine by host architecture and macOS version", () => {
  beforeEach(async () => {
    // Reset the cached host facts between cases.
    await initRecommendedWineDistro(async () => ({}));
  });

  it("recommends Wine 11.22 arm64 on a supported Apple Silicon Mac", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "arm64",
      macOSVersion: "27.0.0",
    }));
    expect(distro.id).toBe(ARM64_RECOMMENDED_WINE_DISTRO_ID);
    expect(distro.attributes.architecture).toBe("arm64");
    expect(resolveRecommendedWineDistro().id).toBe(
      ARM64_RECOMMENDED_WINE_DISTRO_ID
    );
  });

  it("keeps the Crossover build when macOS is older than the arm64 build", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "arm64",
      macOSVersion: "15.0.0",
    }));
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("keeps the Crossover build when the macOS version is unknown", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "arm64",
    }));
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("keeps the Crossover build when the macOS version cannot be parsed", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "arm64",
      macOSVersion: "not-a-version",
    }));
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("uses the arm64 build at the exact minimum macOS version", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "arm64",
      macOSVersion: "26.4.0",
    }));
    expect(distro.id).toBe(ARM64_RECOMMENDED_WINE_DISTRO_ID);
  });

  it("keeps the Crossover build on Intel Macs", async () => {
    const distro = await initRecommendedWineDistro(async () => ({
      architecture: "x64",
      macOSVersion: "27.0.0",
    }));
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
    expect(distro.attributes.architecture).toBe("x86_64");
  });

  it("falls back to Crossover when nothing can be detected", async () => {
    const distro = await initRecommendedWineDistro(async () => ({}));
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("falls back to Crossover when the default detection is unavailable", async () => {
    const distro = await initRecommendedWineDistro();
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("falls back to Crossover when detection throws", async () => {
    const distro = await initRecommendedWineDistro(async () => {
      throw new Error("uname failed");
    });
    expect(distro.id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });

  it("defaults to Crossover before detection runs", () => {
    expect(resolveRecommendedWineDistro().id).toBe(RECOMMENDED_WINE_DISTRO_ID);
  });
});
