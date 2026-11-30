export const APPEARANCE_MODES = ["light", "dark", "system"] as const;
export type AppearanceMode = (typeof APPEARANCE_MODES)[number];
export type ResolvedAppearanceMode = Exclude<AppearanceMode, "system">;

const STORAGE_KEY = "color_mode";
export const DEFAULT_APPEARANCE_MODE: AppearanceMode = "dark";

export async function readAppearanceMode(): Promise<AppearanceMode> {
  try {
    const mode = await Neutralino.storage.getData(STORAGE_KEY);
    return mode === "light" || mode === "dark" || mode === "system"
      ? mode
      : DEFAULT_APPEARANCE_MODE;
  } catch {
    return DEFAULT_APPEARANCE_MODE;
  }
}

export function writeAppearanceMode(mode: AppearanceMode) {
  return Neutralino.storage.setData(STORAGE_KEY, mode);
}

export function resolveAppearanceMode(
  mode: AppearanceMode,
  prefersDark: boolean
): ResolvedAppearanceMode {
  if (mode !== "system") return mode;
  return prefersDark ? "dark" : "light";
}

export function applyAppearanceMode(mode: ResolvedAppearanceMode) {
  document.documentElement.dataset.launcherAppearance = mode;
}
