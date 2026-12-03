import { SHARED_WINE_TAG } from "@wine/multi-game";
import type { HypGame } from "./launcher-types";

/** Whether the game runs in the launcher-wide prefix. */
export function usesSharedWine(game: HypGame) {
  const tag = game.wineTag?.();
  return !game.recommendedWinePrefix || !tag || tag === SHARED_WINE_TAG;
}

/**
 * Whether launching now would run against a missing or empty separate
 * prefix. Wine creates such a prefix on demand, but skips the initialization
 * the launcher normally performs, so the launch has to be intercepted.
 */
export async function needsWinePrefixInitialization(game: HypGame) {
  const prefix = game.recommendedWinePrefix;
  if (!prefix || usesSharedWine(game)) return false;
  return !(await prefix.ready());
}
