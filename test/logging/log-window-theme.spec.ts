import { afterEach, describe, expect, it, vi } from "vitest";
import {
  nextLogWindowTheme,
  readLauncherTheme,
  readLogWindowThemeOverride,
  writeLogWindowTheme,
} from "@src/logging/log-window-theme";

function stubStorage(values: Record<string, string>) {
  const storage = {
    getData: vi.fn(async (key: string) => {
      if (!(key in values)) throw new Error("Missing key");
      return values[key];
    }),
    setData: vi.fn(async (key: string, value: string) => {
      values[key] = value;
    }),
  };
  vi.stubGlobal("Neutralino", { storage });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("log window theme", () => {
  it("uses the launcher appearance when no valid override is stored", async () => {
    stubStorage({ color_mode: "light", yaagl_log_window_theme: "" });
    await expect(readLogWindowThemeOverride()).resolves.toBeUndefined();
    await expect(readLauncherTheme({ matches: true })).resolves.toBe("light");
  });

  it("tracks the system when the launcher follows the system", async () => {
    stubStorage({ color_mode: "system" });
    const systemAppearance = { matches: false };
    await expect(readLogWindowThemeOverride()).resolves.toBeUndefined();
    await expect(readLauncherTheme(systemAppearance)).resolves.toBe("light");
    systemAppearance.matches = true;
    await expect(readLauncherTheme(systemAppearance)).resolves.toBe("dark");
  });

  it("keeps a manual log choice in its own storage entry", async () => {
    const storage = stubStorage({ color_mode: "light" });
    await writeLogWindowTheme("dark");
    await expect(readLogWindowThemeOverride()).resolves.toBe("dark");
    await expect(readLauncherTheme({ matches: false })).resolves.toBe("light");
    expect(storage.setData).toHaveBeenCalledOnce();
    expect(storage.setData).toHaveBeenCalledWith(
      "yaagl_log_window_theme",
      "dark"
    );
  });

  it("defaults to dark when neither appearance has been configured", async () => {
    stubStorage({});
    await expect(readLogWindowThemeOverride()).resolves.toBeUndefined();
    await expect(readLauncherTheme({ matches: false })).resolves.toBe("dark");
  });

  it("toggles between light and dark", () => {
    expect(nextLogWindowTheme("dark")).toBe("light");
    expect(nextLogWindowTheme("light")).toBe("dark");
  });
});
