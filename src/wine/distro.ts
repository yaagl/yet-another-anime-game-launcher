import { fileOrDirExists, resolve, stats } from "@platform/neutralino";
import { join } from "path-browserify";
import { coerce, gte } from "semver";
import { exec } from "@runtime/command-runner";
import { getKey, setKey } from "@runtime/storage";
import { warn } from "@logging/logger";
import {
  ensureActiveWineCompatLink,
  getWineInstallDir,
  isWineDistroInstalled,
} from "./wine";
import {
  type CustomWineEntry,
  findConfiguredWine,
  getCustomWineId,
  GPTK_WINE_ID,
  readCustomWineEntries,
  registerSystemWineRoot,
} from "./system-wine";
import { D3DMETAL_RUNTIMES, isD3DMetalRuntimeId } from "./d3dmetal";

export interface WineDistributionAttributes {
  /** Host architecture the build targets. Unknown for system/custom Wine. */
  architecture?: "x86_64" | "arm64";
  /** Oldest macOS release that can run the build, as a dotted version. */
  minimumMacOSVersion?: string;
  renderBackend: "dxmt" | "d3dmetal";
  supportsD3d12: boolean;
  winePath: string; // Path to the wine directory inside the archive
}

/** Host facts used to hide Wine builds this Mac cannot run. */
export type WineHostCriteria = {
  architecture?: "arm64" | "x64";
  macOSVersion?: string;
};

export function isWineRuntimeReady(
  attributes: Partial<WineDistributionAttributes>,
  dxmtInstalled: boolean
) {
  return attributes.renderBackend !== "dxmt" || dxmtInstalled;
}

export interface WineDistribution {
  id: string;
  displayName: string;
  remoteUrl: string;
  checksum?: `sha-256=${string}`;
  attributes: Partial<WineDistributionAttributes>;
  /** A Wine root supplied by a system application rather than downloaded. */
  systemWineRoot?: string;
  /** The persisted entry selected for a user-managed local Wine. */
  customWine?: CustomWineEntry;
}

const GPTK_APP_PATH = "/Applications/Game Porting Toolkit.app";
const GPTK_WINE_ROOT = `${GPTK_APP_PATH}/Contents/Resources/wine`;

export const RECOMMENDED_WINE_DISTRO_ID =
  "11.0-1-crossover-signed-experimental";

/**
 * Apple Silicon build recommended instead of the x86_64 Crossover build.
 * It is the same entry as the first `YAAGL_BUILTIN_WINE` item.
 */
export const ARM64_RECOMMENDED_WINE_DISTRO_ID = "wine-11-22-alpha-1-arm64";

/** Host facts detected at boot; an empty object means "unknown host". */
let recommendedWineHost: WineHostCriteria = {};

const RECOMMENDED_WINE_DISTRO: WineDistribution = {
  id: RECOMMENDED_WINE_DISTRO_ID,
  displayName: "Wine 11.0-1 Crossover (signed, experimental)",
  remoteUrl:
    "https://github.com/yaagl/anime-game-wine/releases/download/wine-crossover-11.0-1-signed/wine-crossover-11.0-1-osx64-signed.tar.xz",
  checksum:
    "sha-256=89fa7e90fb626523a90d5867a03c6be785d017176739c6320a3b86c7838c3a35",
  attributes: {
    architecture: "x86_64",
    minimumMacOSVersion: "15.0.0",
    renderBackend: "dxmt",
    winePath: "wine",
  },
};

/**
 * Picks the recommended Wine for the host detected at boot.
 *
 * Apple Silicon on a macOS release the arm64 build supports gets Wine 11.22;
 * Intel Macs, older macOS releases and hosts whose facts cannot be detected
 * keep the x86_64 Crossover build.
 */
export function resolveRecommendedWineDistro(): WineDistribution {
  const arm64Distro = YAAGL_BUILTIN_WINE.find(
    distro => distro.id === ARM64_RECOMMENDED_WINE_DISTRO_ID
  );
  if (
    arm64Distro &&
    recommendedWineHost.architecture === "arm64" &&
    meetsMinimumMacOS(recommendedWineHost, arm64Distro)
  ) {
    return arm64Distro;
  }
  return RECOMMENDED_WINE_DISTRO;
}

/**
 * Detects the host architecture and macOS version once at boot so the
 * synchronous `resolveRecommendedWineDistro()` used by UI and settings stays
 * cheap.
 */
export async function initRecommendedWineDistro(
  detectHost: () => Promise<WineHostCriteria> = detectWineHost
): Promise<WineDistribution> {
  recommendedWineHost = await detectHost().catch(() => ({}));
  return resolveRecommendedWineDistro();
}

/**
 * Requires both a known macOS version and one the build declares it supports.
 * An unknown version stays on the x86_64 build instead of guessing.
 */
function meetsMinimumMacOS(
  host: WineHostCriteria,
  distribution: WineDistribution
): boolean {
  const minimum = distribution.attributes.minimumMacOSVersion;
  if (!minimum) return true;
  if (!host.macOSVersion) return false;
  const version = coerce(host.macOSVersion);
  if (!version) return false;
  try {
    return gte(version, minimum);
  } catch {
    return false;
  }
}

export const YAAGL_BUILTIN_WINE: WineDistribution[] = [
  {
    id: "wine-11-22-alpha-1-arm64",
    displayName: "Wine 11.22 ARM64 (Alpha)",
    remoteUrl:
      "https://github.com/yaagl/anime-game-wine/releases/download/wine-11-22-alpha1/wine-11.22-alpha-1-arm64.tar.xz",
    checksum:
      "sha-256=45480533a1b4bb7cbf6d1dc2ae05dee4546b2e655dd064b661621c3efd506ba1",
    attributes: {
      architecture: "arm64",
      minimumMacOSVersion: "26.4.0",
      renderBackend: "dxmt",
      winePath: "wine",
    },
  },
  RECOMMENDED_WINE_DISTRO,
  {
    id: "11.0-dxmt-signed-with-patches",
    displayName: "Wine 11.0 DXMT (signed, with patches)",
    remoteUrl:
      "https://github.com/yaagl/anime-game-wine/releases/download/wine-11.0-signed/wine-devel-11.0-osx64-signed.tar.xz",
    checksum:
      "sha-256=4ebba536115e937c3826fa5808dbed50cd5e91c8454999b54cbe0cd2a43d8b4c",
    attributes: {
      architecture: "x86_64",
      minimumMacOSVersion: "15.0.0",
      renderBackend: "dxmt",
      winePath: "wine",
    },
  },
  {
    id: "11.8-dxmt-signed-experimental",
    displayName: "Wine 11.8 DXMT (signed, experimental)",
    remoteUrl:
      "https://github.com/yaagl/anime-game-wine/releases/download/wine-11.8-signed/wine-devel-11.8-osx64-signed.tar.xz",
    checksum:
      "sha-256=42430b7e8398642d7121e7cbac0aa03ce7312b4500e4ddf7eb75a7c8f2407a9c",
    attributes: {
      architecture: "x86_64",
      minimumMacOSVersion: "15.0.0",
      renderBackend: "dxmt",
      winePath: "wine",
    },
  },
  {
    id: "11.4-dxmt-signed",
    displayName: "Wine 11.4 DXMT (signed)",
    remoteUrl:
      "https://github.com/dawn-winery/dawn-signed/releases/download/wine-gcenx-11.4-osx64/wine-devel-11.4-osx64-signed.tar.xz",
    attributes: {
      architecture: "x86_64",
      minimumMacOSVersion: "15.0.0",
      renderBackend: "dxmt",
      winePath: "wine-devel-11.4-osx64-signed/Contents/Resources/wine",
    },
  },
  {
    id: "11.0-dxmt-signed",
    displayName: "Wine 11.0 DXMT (signed)",
    remoteUrl:
      "https://github.com/dawn-winery/dawn-signed/releases/download/wine-stable-gcenx-11.0-osx64/wine-stable-11.0-osx64-signed.tar.xz",
    attributes: {
      architecture: "x86_64",
      minimumMacOSVersion: "15.0.0",
      renderBackend: "dxmt",
      winePath: "Wine Stable.app/Contents/Resources/wine",
    },
  },

  ...D3DMETAL_RUNTIMES.map(runtime => ({
    id: runtime.id,
    displayName: runtime.displayName,
    remoteUrl: runtime.url,
    checksum: `sha-256=${runtime.sha256}` as const,
    attributes: {
      architecture: "arm64" as const,
      minimumMacOSVersion: runtime.minimumMacOSVersion,
      renderBackend: "d3dmetal" as const,
      supportsD3d12: true,
      winePath: "wine",
    },
  })),
  {
    id: "9.9-dxmt",
    displayName: "Wine 9.9 DXMT",
    remoteUrl:
      "https://github.com/3Shain/wine/releases/download/v9.9-mingw/wine.tar.gz",
    attributes: {
      architecture: "x86_64",
      minimumMacOSVersion: "15.0.0",
      renderBackend: "dxmt",
    },
  },
];

/**
 * Reads the host facts that decide whether an architecture-specific build can
 * run. Both probes are best effort: an unknown host keeps every build visible,
 * which is what non-macOS development hosts and tests rely on.
 */
export async function detectWineHost(): Promise<WineHostCriteria> {
  const host: WineHostCriteria = {};
  try {
    const { stdOut } = await exec(["/usr/bin/uname", "-m"]);
    const machine = stdOut.trim().toLowerCase();
    if (machine === "arm64" || machine === "aarch64")
      host.architecture = "arm64";
    else if (machine === "x86_64" || machine === "amd64")
      host.architecture = "x64";
  } catch {
    // Fall back to the Neutralino runtime API below.
  }
  if (!host.architecture) {
    try {
      const arch = await Neutralino.computer.getArch();
      if (arch === "arm") host.architecture = "arm64";
      else if (arch === "x64") host.architecture = "x64";
    } catch {
      // Unknown runtime: leave the architecture unset.
    }
  }
  try {
    const { stdOut } = await exec(["/usr/bin/sw_vers", "-productVersion"]);
    const version = coerce(stdOut.trim());
    if (version) host.macOSVersion = version.version;
  } catch {
    // Non-macOS hosts and failing probes leave the version unset.
  }
  return host;
}

/**
 * Explains why a build cannot run on this host, or returns undefined when it
 * can. An ARM Mac can still run x86_64 builds through Rosetta 2, so only an
 * Intel Mac rejects them; every build also has to satisfy its declared
 * minimum macOS version. Unknown host facts never reject a build, which keeps
 * non-macOS development hosts and tests working.
 */
export function describeWineHostIncompatibility(
  distribution: WineDistribution,
  host: WineHostCriteria
): string | undefined {
  const { architecture, minimumMacOSVersion } = distribution.attributes;
  if (host.architecture === "x64" && architecture === "arm64") {
    return "requires Apple silicon";
  }
  const hostVersion = host.macOSVersion ? coerce(host.macOSVersion) : null;
  if (minimumMacOSVersion && hostVersion) {
    try {
      if (!gte(hostVersion, minimumMacOSVersion)) {
        return `requires macOS ${minimumMacOSVersion} or later`;
      }
    } catch {
      // An unparsable minimum version must not hide an otherwise usable build.
    }
  }
  return undefined;
}

/**
 * Hides builds this Mac cannot run.
 */
export function filterWineDistributionsForHost(
  distributions: WineDistribution[],
  host: WineHostCriteria
): WineDistribution[] {
  return distributions.filter(
    distribution =>
      describeWineHostIncompatibility(distribution, host) === undefined
  );
}

export async function getWineDistributions(): Promise<WineDistribution[]> {
  const gptk = await getSystemGPTKWineDistribution();
  const customWines = await getCustomWineDistributions();
  const host = await detectWineHost();
  const builtin = filterWineDistributionsForHost(YAAGL_BUILTIN_WINE, host);
  return [...(gptk ? [gptk] : []), ...customWines, ...builtin];
}

/**
 * GPTK is installed as an application bundle, so it must be detected rather
 * than treated as an archive-managed Wine distribution. The application's
 * Info.plist version is used so all GPTK releases are accepted and labelled
 * with the version that is actually installed.
 */
async function getSystemGPTKWineDistribution(): Promise<WineDistribution | null> {
  try {
    await stats(`${GPTK_WINE_ROOT}/bin/wine64`);
    const version = (
      await exec([
        "/usr/bin/plutil",
        "-extract",
        "CFBundleShortVersionString",
        "raw",
        `${GPTK_APP_PATH}/Contents/Info.plist`,
      ])
    ).stdOut.trim();
    if (!version) return null;

    return {
      id: GPTK_WINE_ID,
      displayName: `Game Porting Toolkit ${version}`,
      remoteUrl: "",
      attributes: { renderBackend: "d3dmetal", supportsD3d12: true },
      systemWineRoot: registerSystemWineRoot(GPTK_WINE_ID, GPTK_WINE_ROOT),
    };
  } catch {
    return null;
  }
}

async function getCustomWineDistributions(): Promise<WineDistribution[]> {
  const entries = await readCustomWineEntries();
  const wines = await Promise.all(
    entries.map(async entry => ({
      entry,
      wine: await findConfiguredWine(entry.binary),
    }))
  );
  const roots = new Set<string>();
  const distributions: WineDistribution[] = [];
  for (const { entry, wine } of wines) {
    if (!wine || wine.root == GPTK_WINE_ROOT || roots.has(wine.root)) {
      continue;
    }
    roots.add(wine.root);
    const id = getCustomWineId(wine.root);
    distributions.push({
      id,
      displayName: entry.name,
      remoteUrl: "",
      attributes: await detectCustomWineGraphics(wine.root, wine.binary),
      systemWineRoot: registerSystemWineRoot(id, wine.root),
      customWine: entry,
    });
  }
  return distributions;
}

async function detectCustomWineGraphics(
  root: string,
  binary: string
): Promise<Partial<WineDistributionAttributes>> {
  if (
    await fileOrDirExists(
      join(root, "lib/external/D3DMetal.framework/D3DMetal")
    )
  ) {
    return { renderBackend: "d3dmetal", supportsD3d12: true };
  }

  const dxmtArchitectures = [
    { host: "arm64", wine: "aarch64" },
    { host: "x86_64", wine: "x86_64" },
  ] as const;
  const installed = (
    await Promise.all(
      dxmtArchitectures.map(async architecture => {
        const windows = join(
          root,
          `lib/wine/${architecture.wine}-windows/winemetal.dll`
        );
        const unix = join(
          root,
          `lib/wine/${architecture.wine}-unix/winemetal.so`
        );
        if ((await fileOrDirExists(windows)) && (await fileOrDirExists(unix))) {
          return architecture.host;
        }
        return undefined;
      })
    )
  ).filter(architecture => architecture !== undefined);
  if (installed.length === 1) {
    return { renderBackend: "dxmt", architecture: installed[0] };
  }
  if (installed.length > 1) {
    // A custom root may contain DLLs for both Wine builds. Follow the loader
    // so the launcher does not replace libraries for the inactive architecture.
    const loader = await exec(["/usr/bin/lipo", "-archs", binary]).catch(
      () => undefined
    );
    const architecture = installed.find(arch => loader?.stdOut.trim() === arch);
    if (architecture) return { renderBackend: "dxmt", architecture };
  }
  return {};
}

export type WineStatus =
  | {
      wineReady: false;
      wineDistribution: WineDistribution;
    }
  | {
      wineReady: true;
      wineDistribution: WineDistribution;
    };

/**
 * Reads the persisted Wine state for the distribution selected by the channel.
 * The channel owns this default, so Wine never imports client registration/UI.
 */
export async function checkWine(
  defaultWineDistroTag: string
): Promise<WineStatus> {
  const wine_versions = await getWineDistributions();
  const defaultDistro = wine_versions.find(x => x.id == defaultWineDistroTag);
  if (!defaultDistro) {
    // A channel can name a distribution that this build no longer ships.
    // Treat it as "Wine not installed" and offer the recommended build, so
    // boot shows the existing initialization flow instead of exiting.
    await warn(
      `can not find default wine version: ${defaultWineDistroTag}; falling back to ${RECOMMENDED_WINE_DISTRO_ID}`
    );
    return {
      wineReady: false,
      wineDistribution: resolveRecommendedWineDistro(),
    };
  }
  try {
    const wineState = await getKey("wine_state");
    if (wineState == "update") {
      const update_wine_tag = await getKey("wine_update_tag");
      const wineDistribution =
        wine_versions.find(x => x.id == update_wine_tag) ?? defaultDistro;
      return {
        wineReady: false,
        wineDistribution,
      } as const;
    }
    if (wineState != "ready") {
      return {
        wineReady: false,
        wineDistribution: defaultDistro,
      };
    }
    const currrent_wine_tag = await getKey("wine_tag");
    const wineDistribution = wine_versions.find(x => x.id == currrent_wine_tag);
    if (wineDistribution) {
      await migrateLegacyWineDir(currrent_wine_tag);
      // Reset deletes the shared prefix but leaves the "ready" marker behind.
      // A prefix without system.reg is either missing or empty, so setup has
      // to run again before the environment can be considered usable.
      const wineReady =
        (await isWineDistroInstalled(currrent_wine_tag)) &&
        (await sharedPrefixInitialized());
      if (wineReady) {
        await ensureActiveWineCompatLink(currrent_wine_tag);
        return { wineReady: true, wineDistribution } as const;
      }
      return {
        wineReady: false,
        wineDistribution,
      };
    } else {
      // Force re-install for unknown wine version
      return {
        wineReady: false,
        wineDistribution: defaultDistro,
      };
    }
  } catch (e) {
    await migrateLegacyWineDir(defaultDistro.id);
    if (
      (await getKey("wine_state").catch(() => undefined)) == "ready" &&
      (await isWineDistroInstalled(defaultDistro.id)) &&
      (await sharedPrefixInitialized())
    ) {
      await ensureActiveWineCompatLink(defaultDistro.id);
      await setKey("wine_tag", defaultDistro.id);
      return {
        wineReady: true,
        wineDistribution: defaultDistro,
      };
    }
    return {
      wineReady: false,
      wineDistribution: defaultDistro,
    } as const;
  }
}

async function sharedPrefixInitialized() {
  return await fileOrDirExists(join(resolve("./wineprefix"), "system.reg"));
}

async function migrateLegacyWineDir(distroId: string) {
  if (
    isD3DMetalRuntimeId(distroId) ||
    distroId === GPTK_WINE_ID ||
    distroId.startsWith("custom-wine-")
  )
    return;
  const legacyWineDir = resolve("./wine");
  const versionedWineDir = getWineInstallDir(distroId);
  if (await isWineDistroInstalled(distroId)) return;
  if (!(await fileOrDirExists(legacyWineDir))) return;
  try {
    await exec(["test", "-L", legacyWineDir]);
    return;
  } catch {
    // Not a symlink: this is the legacy single-version Wine directory.
  }
  await exec(["mkdir", "-p", resolve("./wines")]);
  await exec(["mv", legacyWineDir, versionedWineDir]);
}
