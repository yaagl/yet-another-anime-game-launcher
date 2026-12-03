import { describe, expect, it, vi } from "vitest";
import { SHARED_WINE_TAG } from "@wine/multi-game";
import {
  needsWinePrefixInitialization,
  usesSharedWine,
} from "../../src/launcher/controller/wine-prefix-guard";
import type { HypGame } from "../../src/launcher/controller/launcher-types";

function game(overrides: Partial<HypGame> = {}): HypGame {
  return {
    id: "game-a",
    clientId: "client-a",
    title: "Game",
    fallbackIcon: "",
    serverLabel: "CN",
    client: {} as never,
    config: {} as never,
    ConfigurationUI: () => null,
    ...overrides,
  };
}

describe("separate Wine prefix guard", () => {
  it("treats games without a separate prefix as shared", () => {
    expect(usesSharedWine(game({ wineTag: () => "wine-a" }))).toBe(true);
  });

  it("treats the shared tag and a missing tag as shared", () => {
    const prefix = { ready: vi.fn(), prepare: vi.fn() };
    expect(
      usesSharedWine(
        game({ recommendedWinePrefix: prefix, wineTag: () => SHARED_WINE_TAG })
      )
    ).toBe(true);
    expect(usesSharedWine(game({ recommendedWinePrefix: prefix }))).toBe(true);
  });

  it("blocks launch when the separate prefix is not initialized", async () => {
    const ready = vi.fn(async () => false);
    const target = game({
      recommendedWinePrefix: { ready, prepare: vi.fn() },
      wineTag: () => "auto",
    });
    await expect(needsWinePrefixInitialization(target)).resolves.toBe(true);
    expect(ready).toHaveBeenCalled();
  });

  it("allows launch when the separate prefix is ready", async () => {
    const target = game({
      recommendedWinePrefix: { ready: async () => true, prepare: vi.fn() },
      wineTag: () => "wine-a",
    });
    await expect(needsWinePrefixInitialization(target)).resolves.toBe(false);
  });
});
