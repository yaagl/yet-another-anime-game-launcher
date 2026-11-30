import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readAppearanceMode,
  resolveAppearanceMode,
  writeAppearanceMode,
} from "@src/settings/theme/appearance";

function stubStorage() {
  const storage = { getData: vi.fn(), setData: vi.fn() };
  vi.stubGlobal("Neutralino", { storage });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("launcher appearance storage", () => {
  it.each(["light", "dark", "system"] as const)(
    "reads and writes the %s preference using the upstream key",
    async mode => {
      const storage = stubStorage();
      storage.getData.mockResolvedValue(mode);
      storage.setData.mockResolvedValue(undefined);

      await expect(readAppearanceMode()).resolves.toBe(mode);
      expect(storage.getData).toHaveBeenCalledWith("color_mode");

      await writeAppearanceMode(mode);
      expect(storage.setData).toHaveBeenCalledWith("color_mode", mode);
    }
  );

  it("uses the existing dark appearance when upstream storage has no entry", async () => {
    stubStorage().getData.mockRejectedValue(new Error("Missing key"));
    await expect(readAppearanceMode()).resolves.toBe("dark");
  });

  it("ignores an unsupported stored value", async () => {
    stubStorage().getData.mockResolvedValue("invalid");
    await expect(readAppearanceMode()).resolves.toBe("dark");
  });
});

describe("resolved launcher appearance", () => {
  it("follows the system when selected", () => {
    expect(resolveAppearanceMode("system", false)).toBe("light");
    expect(resolveAppearanceMode("system", true)).toBe("dark");
  });

  it("honors explicit choices regardless of system appearance", () => {
    expect(resolveAppearanceMode("light", true)).toBe("light");
    expect(resolveAppearanceMode("dark", false)).toBe("dark");
  });
});
