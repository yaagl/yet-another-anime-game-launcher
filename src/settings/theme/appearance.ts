export const APPEARANCE_MODES = ["light", "dark"] as const;
export type AppearanceMode = (typeof APPEARANCE_MODES)[number];

const STORAGE_KEY = "color_mode";
export const DEFAULT_APPEARANCE_MODE: AppearanceMode = "dark";

export async function readAppearanceMode(): Promise<AppearanceMode> {
  try {
    const mode = await Neutralino.storage.getData(STORAGE_KEY);
    return mode === "light" || mode === "dark" ? mode : DEFAULT_APPEARANCE_MODE;
  } catch {
    return DEFAULT_APPEARANCE_MODE;
  }
}

export function writeAppearanceMode(mode: AppearanceMode) {
  return Neutralino.storage.setData(STORAGE_KEY, mode);
}

export function applyAppearanceMode(mode: AppearanceMode) {
  document.documentElement.dataset.launcherAppearance = mode;
}
