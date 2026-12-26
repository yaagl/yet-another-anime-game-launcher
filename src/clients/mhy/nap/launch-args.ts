export interface NapResolutionConfig {
  resolutionCustom?: boolean;
  resolutionWidth?: string;
  resolutionHeight?: string;
}

function parsePositiveInt(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value <= 0) return null;
  return String(value);
}

export function buildNapLaunchArgs(
  config: NapResolutionConfig,
  useD3D12: boolean
): string[] {
  const args: string[] = [];
  if (config.resolutionCustom) {
    const width = parsePositiveInt(config.resolutionWidth);
    const height = parsePositiveInt(config.resolutionHeight);
    if (width && height) {
      args.push("-screen-width", width);
      args.push("-screen-height", height);
      args.push("-screen-fullscreen", "0");
    }
  }
  if (useD3D12) {
    args.push("-use-d3d12");
  }
  return args;
}

const NAP_RESOLUTION_KEY_RE =
  /^(Screenmanager (?:Is )?Fullscreen mode_h\d+|Screenmanager Resolution (?:Width|Height|Use Native)_h\d+|Screenmanager Resolution_h\d+)\s+REG_/;

export function parseNapResolutionRegistryKeys(output: string): string[] {
  const keys: string[] = [];
  for (const rawLine of output.split(/\r?\n/)) {
    const match = NAP_RESOLUTION_KEY_RE.exec(rawLine.trim());
    if (match) {
      keys.push(match[1]);
    }
  }
  return keys;
}
