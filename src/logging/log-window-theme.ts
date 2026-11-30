import {
  readAppearanceMode,
  resolveAppearanceMode,
  type ResolvedAppearanceMode,
} from "../runtime/appearance";

export type LogWindowTheme = ResolvedAppearanceMode;

// A manual choice in the log window overrides the shared launcher appearance.
export const LOG_WINDOW_THEME_KEY = "yaagl_log_window_theme";

export function nextLogWindowTheme(theme: LogWindowTheme): LogWindowTheme {
  return theme === "dark" ? "light" : "dark";
}

export async function readLogWindowThemeOverride(): Promise<
  LogWindowTheme | undefined
> {
  try {
    const theme = await Neutralino.storage.getData(LOG_WINDOW_THEME_KEY);
    return theme === "light" || theme === "dark" ? theme : undefined;
  } catch {
    return undefined;
  }
}

export async function readLauncherTheme(
  systemAppearance: Pick<MediaQueryList, "matches">
) {
  return resolveAppearanceMode(
    await readAppearanceMode(),
    systemAppearance.matches
  );
}

export async function writeLogWindowTheme(theme: LogWindowTheme) {
  try {
    await Neutralino.storage.setData(LOG_WINDOW_THEME_KEY, theme);
  } catch {
    // Keep the in-memory choice when storage is unavailable.
  }
}
