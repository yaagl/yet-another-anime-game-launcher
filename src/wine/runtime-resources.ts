import { Aria2, Aria2OverallProgress } from "@aria2";
import type { TaskProgram, TaskProgressCommand } from "@tasks/task-program";
import {
  exec,
  forceMove,
  formatDownloadSpeed,
  humanFileSize,
  mkdirp,
  rmrf_dangerously,
} from "@runtime";
import { getKeyOrDefault, setKey } from "@runtime/storage";
import { downloadPercent } from "@runtime/format";
import { warn } from "@logging/logger";
import {
  DownloadFailedError,
  isDownloadCancelledError,
} from "../download/control";
import {
  fileOrDirExists,
  removeFileIfExists,
  stats,
  writeFile,
} from "@platform/neutralino";
import { resolve } from "@platform/neutralino/path";
import type { Wine } from "./wine";
import { join } from "path-browserify";

const CURRENT_MVK_VERSION = "1.2.2";
const CURRENT_DXVK_VERSION = "1.10.4-alpha.20230402";
const CURRENT_JADEITE_VERSION = "4.1.0";
type JadeiteBuild = {
  version: string;
  url: string;
  checksum?: `sha-256=${string}`;
};
const JADEITE_ARM64_BUILD: JadeiteBuild = {
  version: `${CURRENT_JADEITE_VERSION}-arm64-ready`,
  url: `https://web.aws.riverfog7.com/files/jadeite/v${CURRENT_JADEITE_VERSION}-arm64-ready.zip`,
  checksum:
    "sha-256=13f9877dd7bf54287e5860fb9211d8667a3bb1ee4263bb0c0c6559f41dcd647b",
};
const JADEITE_X86_64_BUILD: JadeiteBuild = {
  version: CURRENT_JADEITE_VERSION,
  url: `https://codeberg.org/mkrsym1/jadeite/releases/download/v${CURRENT_JADEITE_VERSION}/v${CURRENT_JADEITE_VERSION}.zip`,
};
const CURRENT_DXMT_VERSION = "0060b56";
const DXMT_BUILD = "0060b56d03e841f345dd6c261342b43a8cf8ad4a";
const DXMT_CHECKSUM =
  "sha-256=40eaeb0c2e0f26aadd51cde0724e0bb7b590c05a6835509859464bc79438a5c0";
/**
 * The ARM64 pair in this archive is rebuilt from DXMT 0060b56, which contains
 * the #265 fix (initialize ArgumentEncodingContext members in declaration
 * order). The x86_64/i386 pair is kept at 654f547 so only Apple silicon Wine
 * picks up the new runtime. The asset is mirrored on efwfds/yaagl-dxmt until
 * the same tag is published to yaagl/anime-game-wine.
 */
const DXMT_RELEASE_REPOSITORY = "efwfds/yaagl-dxmt";
const CURRENT_RESHADE_VERSION = "5.8.0";

export type DXMTArchitecture = "aarch64" | "x86_64";
export type JadeiteArchitecture = "arm64" | "x86_64";

const DXMT_ARCHITECTURES: DXMTArchitecture[] = ["x86_64", "aarch64"];

/**
 * DXMT ships both runtimes in a single archive. The active Wine decides which
 * pair is injected: an ARM64 Wine loads the aarch64 DLLs and its winemetal.so,
 * every other build keeps the x86_64 pair.
 *
 * Both pairs stay installed side by side in `./dxmt/<arch>-windows|unix`, so a
 * combined launcher can run games on different Wine architectures without
 * re-downloading DXMT whenever the selection changes.
 */
export function getDXMTArchitecture(
  wine?: Pick<Wine, "attributes">
): DXMTArchitecture {
  return wine?.attributes.architecture === "arm64" ? "aarch64" : "x86_64";
}

export function dxmtWindowsDirectory(architecture: DXMTArchitecture) {
  return `./dxmt/${architecture}-windows`;
}

export function dxmtUnixDirectory(architecture: DXMTArchitecture) {
  return `./dxmt/${architecture}-unix`;
}

/** Source path of a DXMT Windows DLL, per target architecture. */
export function dxmtWindowsRuntimeFile(
  file: string,
  architecture: DXMTArchitecture
) {
  return `${dxmtWindowsDirectory(architecture)}/${file}`;
}

/** Source path of a DXMT unix-side library, per target architecture. */
export function dxmtUnixRuntimeFile(
  file: string,
  architecture: DXMTArchitecture
) {
  return `${dxmtUnixDirectory(architecture)}/${file}`;
}

export function getJadeiteArchitecture(
  wine?: Pick<Wine, "attributes">
): JadeiteArchitecture {
  return wine?.attributes.architecture === "arm64" ? "arm64" : "x86_64";
}

/**
 * Jadeite ships one archive per architecture and both are patched differently,
 * so each build keeps its own directory instead of overwriting a shared
 * `jadeite.exe` that another running game may already have loaded.
 */
export function jadeiteDirectory(wine?: Pick<Wine, "attributes">) {
  return `./jadeite/${getJadeiteArchitecture(wine)}`;
}

export function jadeiteExecutable(wine?: Pick<Wine, "attributes">) {
  return `${jadeiteDirectory(wine)}/jadeite.exe`;
}

function jadeiteVersionKey(architecture: JadeiteArchitecture) {
  return `installed_jadeite_version_${architecture}`;
}

function jadeiteBuild(architecture: JadeiteArchitecture) {
  return architecture === "arm64" ? JADEITE_ARM64_BUILD : JADEITE_X86_64_BUILD;
}

// Different games share runtime directories and can start in parallel.
const pendingArchiveInstalls = new Map<string, Promise<void>>();

async function* installRuntimeArchive(
  archive: string,
  program: TaskProgram
): TaskProgram {
  const previous = pendingArchiveInstalls.get(archive);
  let release!: () => void;
  const pending = new Promise<void>(resolve => {
    release = resolve;
  });
  pendingArchiveInstalls.set(archive, pending);
  try {
    await previous;
    yield* program;
  } finally {
    release();
    if (pendingArchiveInstalls.get(archive) === pending) {
      pendingArchiveInstalls.delete(archive);
    }
  }
}

async function removeRuntimeInstaller(path: string) {
  try {
    await removeFileIfExists(path);
  } catch (error) {
    await warn(
      `Could not remove runtime installer ${path}: ${String(error)}`
    ).catch(() => undefined);
  }
}

export const DXVK_FILES = [
  "d3d9.dll",
  "d3d10core.dll",
  "d3d11.dll",
  "dxgi.dll",
];
export const DXMT_FILES = ["d3d10core.dll", "d3d11.dll", "dxgi.dll"];

const DXMT_WINDOWS_FILES = [
  ...DXMT_FILES,
  "nvapi64.dll",
  "nvngx.dll",
  "winemetal.dll",
];

async function hasRuntimeFile(path: string): Promise<boolean> {
  try {
    const info = await stats(path);
    return info.isFile && info.size > 0;
  } catch {
    return false;
  }
}

async function hasRuntimeFiles(directory: string, files: string[]) {
  const present = await Promise.all(
    files.map(file => hasRuntimeFile(join(directory, file)))
  );
  return present.every(Boolean);
}

async function isDXMTInstalledForArchitecture(
  architecture: DXMTArchitecture
): Promise<boolean> {
  return (
    (await hasRuntimeFiles(
      dxmtWindowsDirectory(architecture),
      DXMT_WINDOWS_FILES
    )) &&
    (await hasRuntimeFile(`${dxmtUnixDirectory(architecture)}/winemetal.so`))
  );
}

/**
 * DXMT is installed as one download that covers both architectures, so the
 * runtime counts as ready only when the marker matches and both pairs are
 * complete. A game switching Wine architecture then never re-downloads it.
 */
export async function isDXMTInstalled(): Promise<boolean> {
  if (
    (await getKeyOrDefault("installed_dxmt_version", "")) !==
    CURRENT_DXMT_VERSION
  )
    return false;
  for (const architecture of DXMT_ARCHITECTURES) {
    if (!(await isDXMTInstalledForArchitecture(architecture))) return false;
  }
  return true;
}

function downloadProgress(progress: {
  completedLength: bigint;
  totalLength: bigint;
  downloadSpeed: bigint;
}): TaskProgressCommand {
  return [
    "setStateText",
    "DOWNLOADING_ENVIRONMENT_SPEED",
    formatDownloadSpeed(Number(progress.downloadSpeed)),
    `${humanFileSize(Number(progress.completedLength))}`,
    `${humanFileSize(Number(progress.totalLength))}`,
    downloadPercent(progress.completedLength, progress.totalLength),
  ];
}

export async function* checkAndDownloadMoltenVK(aria2: Aria2): TaskProgram {
  if (
    CURRENT_MVK_VERSION ===
      (await getKeyOrDefault("installed_moltenvk_version", "")) &&
    (await hasRuntimeFile("./moltenvk/libMoltenVK.dylib"))
  )
    return;
  await mkdirp("./moltenvk");
  const target = resolve("./moltenvk/libMoltenVK.dylib");
  yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
  try {
    for await (const progress of aria2.doStreamingDownload({
      uri: "https://github.com/3Shain/winecx/releases/download/gi-wine-1.0/libMoltenVK.dylib",
      absDst: target,
    })) {
      yield [
        "setProgress",
        Number((progress.completedLength * BigInt(100)) / progress.totalLength),
      ];
      yield downloadProgress(progress);
    }
  } catch (error) {
    if (isDownloadCancelledError(error)) throw error;
    // A partial dylib would otherwise be treated as installed next time.
    await removeRuntimeInstaller(target);
    throw new DownloadFailedError(`MoltenVK download failed: ${String(error)}`);
  }
  await setKey("installed_moltenvk_version", CURRENT_MVK_VERSION);
}

export async function* checkAndDownloadDXVK(aria2: Aria2): TaskProgram {
  if (
    CURRENT_DXVK_VERSION ===
      (await getKeyOrDefault("installed_dxvk_version", "")) &&
    (await hasRuntimeFiles("./dxvk", DXVK_FILES))
  )
    return;
  await mkdirp("./dxvk");
  yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
  const overall = new Aria2OverallProgress();
  for (const [fileNumber, file] of DXVK_FILES.entries()) {
    const target = resolve(`./dxvk/${file}`);
    try {
      for await (const progress of aria2.doStreamingDownload({
        uri: `https://github.com/3Shain/winecx/releases/download/gi-wine-1.0/${file}`,
        absDst: target,
      })) {
        const current = overall.current(progress);
        yield ["setProgress", overall.step(progress)];
        yield [
          "setStateText",
          "DOWNLOADING_ENVIRONMENT_SPEED",
          formatDownloadSpeed(Number(progress.downloadSpeed)),
          `${humanFileSize(Number(current.completed))}`,
          `${humanFileSize(Number(current.total))}`,
          downloadPercent(current.completed, current.total),
          String(fileNumber + 1),
          String(DXVK_FILES.length),
        ];
      }
    } catch (error) {
      if (isDownloadCancelledError(error)) throw error;
      // Drop the partial library; the version marker stays unset so the next
      // launch downloads the whole set again.
      await removeRuntimeInstaller(target);
      throw new DownloadFailedError(
        `DXVK download failed for ${file}: ${String(error)}`
      );
    }
    overall.finishFile();
  }
  await setKey("installed_dxvk_version", CURRENT_DXVK_VERSION);
}

export function checkAndDownloadJadeite(
  aria2: Aria2,
  wine?: Pick<Wine, "attributes">,
  downloadKey?: string
): TaskProgram {
  const architecture = getJadeiteArchitecture(wine);
  const directory = jadeiteDirectory(wine);
  // aria2 is spawned with `-d /`, so a relative destination makes it create
  // the directory at the filesystem root and fail with code 18.
  const archive = resolve(`${directory}/archive.zip`);
  const build = jadeiteBuild(architecture);
  return installRuntimeArchive(
    archive,
    installJadeite(aria2, directory, archive, build, architecture, downloadKey)
  );
}

async function* installJadeite(
  aria2: Aria2,
  directory: string,
  archive: string,
  build: JadeiteBuild,
  architecture: JadeiteArchitecture,
  downloadKey?: string
): TaskProgram {
  if (
    build.version ===
      (await getKeyOrDefault(jadeiteVersionKey(architecture), "")) &&
    (await hasRuntimeFile(`${directory}/jadeite.exe`))
  ) {
    await removeRuntimeInstaller(archive);
    return;
  }
  // Earlier builds unpacked a single `jadeite.exe` into the shared directory.
  // Drop that flat payload so the per-architecture directories are the only
  // copies the launcher can pick from.
  if (
    (await fileOrDirExists(resolve("./jadeite/jadeite.exe"))) ||
    (await fileOrDirExists(resolve("./jadeite/archive.zip")))
  ) {
    await removeRuntimeInstaller(resolve("./jadeite/jadeite.exe"));
    await removeRuntimeInstaller(resolve("./jadeite/archive.zip"));
  }
  await rmrf_dangerously(resolve(directory));
  await mkdirp(directory);
  yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
  for await (const progress of aria2.doStreamingDownload({
    uri: build.url,
    absDst: archive,
    checksum: build.checksum,
    runtimeName: `jadeite-${build.version}.zip`,
    downloadKey,
  })) {
    yield [
      "setProgress",
      Number((progress.completedLength * BigInt(100)) / progress.totalLength),
    ];
    yield downloadProgress(progress);
  }
  yield ["setStateText", "EXTRACT_ENVIRONMENT"];
  yield ["setUndeterminedProgress"];
  try {
    await exec(["/usr/bin/unzip", "-oq", archive, "-d", resolve(directory)]);
  } catch (error) {
    if (isDownloadCancelledError(error)) throw error;
    // Remove both the installer and any partially extracted payload so a
    // retry starts from a clean directory.
    await removeRuntimeInstaller(archive);
    await rmrf_dangerously(resolve(directory));
    throw new DownloadFailedError(
      `Jadeite extraction failed: ${String(error)}`
    );
  }
  await setKey(jadeiteVersionKey(architecture), build.version);
  await removeRuntimeInstaller(archive);
}

export function checkAndDownloadDXMT(
  aria2: Aria2,
  downloadKey?: string
): TaskProgram {
  const directory = resolve("./dxmt");
  return installRuntimeArchive(
    directory,
    installDXMTWithRetry(aria2, directory, downloadKey)
  );
}

/**
 * A corrupt or incomplete DXMT payload must not leave a half-swapped runtime.
 * Clean up the staging area, restore the previous runtime when it was moved
 * aside, and try the download once more before reporting a download failure.
 */
async function* installDXMTWithRetry(
  aria2: Aria2,
  directory: string,
  downloadKey: string | undefined
): TaskProgram {
  for (let attempt = 0; attempt <= 1; attempt++) {
    try {
      yield* installDXMT(aria2, directory, downloadKey);
      return;
    } catch (error) {
      if (isDownloadCancelledError(error)) throw error;
      await restoreDXMTRuntime(directory);
      if (attempt > 0) {
        throw new DownloadFailedError(
          `DXMT runtime installation failed: ${String(error)}`
        );
      }
    }
  }
}

async function restoreDXMTRuntime(directory: string) {
  const staging = resolve("./dxmt-staging");
  const backup = resolve("./dxmt-backup");
  await rmrf_dangerously(staging);
  if (!(await fileOrDirExists(directory)) && (await fileOrDirExists(backup))) {
    await forceMove(backup, directory);
  } else {
    await rmrf_dangerously(backup);
  }
}

async function* installDXMT(
  aria2: Aria2,
  directory: string,
  downloadKey: string | undefined
): TaskProgram {
  const staging = resolve("./dxmt-staging");
  const backup = resolve("./dxmt-backup");
  const archiveName = `dxmt-${DXMT_BUILD}.zip`;
  const archive = join(staging, archiveName);
  const tarName = `dxmt-${DXMT_BUILD}.tar.gz`;
  const payload = join(staging, "runtime");

  // Recover an interrupted directory swap before deciding whether to download.
  if ((await fileOrDirExists(backup)) && !(await fileOrDirExists(directory))) {
    await forceMove(backup, directory);
  }
  await rmrf_dangerously(staging);
  if (await isDXMTInstalled()) {
    await rmrf_dangerously(backup);
    return;
  }

  try {
    await mkdirp(payload);
    yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
    for await (const progress of aria2.doStreamingDownload({
      uri: `https://github.com/${DXMT_RELEASE_REPOSITORY}/releases/download/dxmt-${CURRENT_DXMT_VERSION}/${archiveName}`,
      absDst: archive,
      checksum: DXMT_CHECKSUM,
      runtimeName: archiveName,
      downloadKey,
    })) {
      yield [
        "setProgress",
        Number((progress.completedLength * BigInt(100)) / progress.totalLength),
      ];
      yield downloadProgress(progress);
    }
    yield ["setStateText", "EXTRACT_ENVIRONMENT"];
    yield ["setUndeterminedProgress"];
    const { stdOut } = await exec(["/usr/bin/shasum", "-a", "256", archive]);
    if (`sha-256=${stdOut.trim().split(/\s+/)[0]}` !== DXMT_CHECKSUM) {
      throw new Error("DXMT archive checksum mismatch");
    }
    await exec(["/usr/bin/unzip", "-oq", archive, tarName, "-d", staging]);
    await exec(["/usr/bin/tar", "-xf", join(staging, tarName), "-C", staging]);
    // Keep both architecture pairs: choosing a different Wine then only
    // changes which directory patch.ts reads from.
    for (const architecture of DXMT_ARCHITECTURES) {
      for (const platform of ["windows", "unix"]) {
        const name = `${architecture}-${platform}`;
        await forceMove(join(staging, DXMT_BUILD, name), join(payload, name));
      }
    }
    for (const architecture of DXMT_ARCHITECTURES) {
      if (
        !(await hasRuntimeFiles(
          join(payload, `${architecture}-windows`),
          DXMT_WINDOWS_FILES
        ))
      ) {
        throw new Error(
          `DXMT archive is missing the ${architecture} Windows runtime`
        );
      }
      if (
        !(await hasRuntimeFile(
          join(payload, `${architecture}-unix`, "winemetal.so")
        ))
      ) {
        throw new Error(
          `DXMT archive is missing the ${architecture} winemetal.so`
        );
      }
    }

    await rmrf_dangerously(backup);
    if (await fileOrDirExists(directory)) await forceMove(directory, backup);
    try {
      await forceMove(payload, directory);
    } catch (error) {
      if (await fileOrDirExists(backup)) await forceMove(backup, directory);
      throw error;
    }
    await setKey("installed_dxmt_version", CURRENT_DXMT_VERSION);
    await rmrf_dangerously(backup);
  } finally {
    await rmrf_dangerously(staging);
  }
}

export function checkAndDownloadReshade(
  aria2: Aria2,
  wine: Wine,
  gameDir: string
): TaskProgram {
  const reshaderDir = resolve("./reshade");
  const installer = join(reshaderDir, "install.exe");
  return installRuntimeArchive(
    installer,
    installReshade(aria2, wine, gameDir, reshaderDir, installer)
  );
}

async function* installReshade(
  aria2: Aria2,
  wine: Wine,
  gameDir: string,
  reshaderDir: string,
  installer: string
): TaskProgram {
  const legacyArchive = join(reshaderDir, "install.zip");
  if (
    CURRENT_RESHADE_VERSION ===
      (await getKeyOrDefault("installed_reshade", "")) &&
    (await hasRuntimeFiles(reshaderDir, ["dxgi.dll", "d3dcompiler_47.dll"]))
  ) {
    await removeRuntimeInstaller(legacyArchive);
    await removeRuntimeInstaller(installer);
    return;
  }
  await mkdirp(reshaderDir);
  await mkdirp(join(reshaderDir, "Shaders"));
  await mkdirp(join(reshaderDir, "Textures"));
  yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
  for (const [uri, absDst] of [
    [
      `https://reshade.me/downloads/ReShade_Setup_${CURRENT_RESHADE_VERSION}_Addon.exe`,
      installer,
    ],
    [
      "https://lutris.net/files/tools/dll/d3dcompiler_47.dll",
      join(reshaderDir, "d3dcompiler_47.dll"),
    ],
  ]) {
    for await (const progress of aria2.doStreamingDownload({ uri, absDst })) {
      yield [
        "setProgress",
        Number((progress.completedLength * BigInt(100)) / progress.totalLength),
      ];
      yield downloadProgress(progress);
    }
  }
  yield ["setStateText", "EXTRACT_ENVIRONMENT"];
  yield ["setUndeterminedProgress"];
  // macOS tar reads the ZIP payload directly from the self-extracting EXE.
  try {
    await exec(["/usr/bin/tar", "-xf", installer, "-C", reshaderDir]);
  } catch (error) {
    if (isDownloadCancelledError(error)) throw error;
    await removeRuntimeInstaller(installer);
    throw new DownloadFailedError(
      `ReShade extraction failed: ${String(error)}`
    );
  }
  await forceMove(
    join(reshaderDir, "ReShade64.dll"),
    join(reshaderDir, "dxgi.dll")
  );
  await writeFile(
    join(gameDir, "ReShade.ini"),
    `[GENERAL]\nEffectSearchPaths=${wine.toWinePath(
      resolve("./reshade/Shaders")
    )}\nTextureSearchPaths=${wine.toWinePath(resolve("./reshade/Textures"))}`
  );
  await setKey("installed_reshade", CURRENT_RESHADE_VERSION);
  await removeRuntimeInstaller(legacyArchive);
  await removeRuntimeInstaller(installer);
}
