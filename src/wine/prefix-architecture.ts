import { fileOrDirExists, readBinary } from "@platform/neutralino";
import { join } from "path-browserify";

/**
 * Windows PE machine types Wine uses for the two runtimes this launcher can
 * install. ARM64 Wine writes AArch64 binaries into the prefix; x86_64 Wine
 * writes AMD64 ones, and neither runtime can load the other architecture.
 */
const PE_MACHINE_AMD64 = 0x8664;
const PE_MACHINE_AARCH64 = 0xaa64;

export type PrefixArchitecture = "aarch64" | "x86_64";

/** Reads the COFF machine field from a PE image, or undefined when malformed. */
export function peMachine(image: ArrayBuffer): number | undefined {
  if (image.byteLength < 0x40) return undefined;
  const view = new DataView(image);
  if (view.getUint16(0, true) !== 0x5a4d) return undefined;
  const peOffset = view.getUint32(0x3c, true);
  if (peOffset + 6 > image.byteLength) return undefined;
  if (view.getUint32(peOffset, true) !== 0x00004550) return undefined;
  return view.getUint16(peOffset + 4, true);
}

export function architectureFromMachine(
  machine: number | undefined
): PrefixArchitecture | undefined {
  if (machine === PE_MACHINE_AARCH64) return "aarch64";
  if (machine === PE_MACHINE_AMD64) return "x86_64";
  return undefined;
}

/**
 * Architecture of the Wine that created a prefix. `ntdll.dll` is copied into
 * the prefix as a real file (not a build-time symlink), so its PE header is
 * the reliable marker of which runtime initialized it.
 */
export async function prefixArchitecture(
  prefix: string
): Promise<PrefixArchitecture | undefined> {
  try {
    const image = await readBinary(
      join(prefix, "drive_c", "windows", "system32", "ntdll.dll")
    );
    return architectureFromMachine(peMachine(image));
  } catch {
    return undefined;
  }
}

/** Whether a Wine root ships the PE libraries a given architecture needs. */
export async function wineBuildSupportsArchitecture(
  wineRoot: string,
  architecture: PrefixArchitecture
): Promise<boolean> {
  return await fileOrDirExists(
    join(wineRoot, "lib", "wine", `${architecture}-windows`)
  );
}

/**
 * True when an existing prefix was initialized by a different architecture
 * than the selected Wine build provides. Wine cannot load such a prefix: the
 * first `wineboot` fails with c000007b (invalid image format), so the prefix
 * has to be recreated instead of updated in place.
 */
export async function prefixNeedsRecreation(
  prefix: string,
  wineRoot: string
): Promise<boolean> {
  const architecture = await prefixArchitecture(prefix);
  if (!architecture) return false;
  return !(await wineBuildSupportsArchitecture(wineRoot, architecture));
}
