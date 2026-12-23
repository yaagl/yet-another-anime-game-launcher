import type { Aria2 } from "@aria2";
import type { CommonUpdateProgram } from "@common-update-ui";
import type { Config } from "@config";
import {
  cp,
  exec,
  getKeyOrDefault,
  humanFileSize,
  mkdirp,
  removeFile,
  resolve,
  rmrf_dangerously,
  setKey,
} from "@utils";
import { join } from "path-browserify";
import type { Wine } from "./wine";

export const CROSSARCH_TOOLKIT_VERSION = "4.0 beta 4";
const CROSSARCH_VERSION = "crossarchitecture-4-0-beta-4";
const CROSSARCH_URL = `https://github.com/yaagl/anime-game-wine/releases/download/wine-12-0-rc3-alpha1/${CROSSARCH_VERSION}.tar.xz`;
const CROSSARCH_SHA256 =
  "85194b87ea4f58e4396402bfed2fd889703b09aba97b5a7af199ebfd168533df";

const CROSSARCH_EMULATOR = "libcrossarchitecture.dll";
const DEFAULT_EMULATOR = "xtajit64.dll";

export function getX64Emulator(useCrossarch: boolean) {
  return useCrossarch ? CROSSARCH_EMULATOR : DEFAULT_EMULATOR;
}

async function* checkAndDownloadCrossarch(aria2: Aria2): CommonUpdateProgram {
  if (
    CROSSARCH_VERSION === (await getKeyOrDefault("installed_crossarch", ""))
  ) {
    return;
  }

  const directory = resolve("./crossarch");
  const archive = resolve(`./${CROSSARCH_VERSION}.tar.xz`);
  yield ["setStateText", "DOWNLOADING_ENVIRONMENT"];
  for await (const progress of aria2.doStreamingDownload({
    uri: CROSSARCH_URL,
    absDst: archive,
    checksum: `sha-256=${CROSSARCH_SHA256}`,
  })) {
    yield [
      "setProgress",
      Number((progress.completedLength * BigInt(100)) / progress.totalLength),
    ];
    yield [
      "setStateText",
      "DOWNLOADING_ENVIRONMENT_SPEED",
      `${humanFileSize(Number(progress.downloadSpeed))}`,
    ];
  }

  yield ["setStateText", "EXTRACT_ENVIRONMENT"];
  yield ["setUndeterminedProgress"];
  await rmrf_dangerously(directory);
  await mkdirp(directory);
  await exec(["tar", "-xf", archive, "--strip-components=1", "-C", directory]);
  await setKey("installed_crossarch", CROSSARCH_VERSION);
  await removeFile(archive);
}

// The files are inert until Wine.setProps selects the emulator in the registry,
// so they stay in place when the setting is turned off.
export async function* prepareCrossarch(
  aria2: Aria2,
  wine: Wine,
  config: Config
): CommonUpdateProgram {
  if (!config.useCrossarch || !wine.attributes.supportsCrossarch) return;
  yield* checkAndDownloadCrossarch(aria2);

  const dll = `./crossarch/wine/aarch64-windows/${CROSSARCH_EMULATOR}`;
  // Wine only opens a builtin DLL that also has a file in the prefix.
  await cp(dll, `./wine/lib/wine/aarch64-windows/${CROSSARCH_EMULATOR}`);
  await cp(
    dll,
    join(wine.prefix, "drive_c", "windows", "system32", CROSSARCH_EMULATOR)
  );
  // Must be a link: the library finds Apple's framework relative to its real path.
  await exec([
    "ln",
    "-sfn",
    resolve("./crossarch/wine/aarch64-unix/libcrossarchitecture.so"),
    resolve("./wine/lib/wine/aarch64-unix/libcrossarchitecture.so"),
  ]);
}
