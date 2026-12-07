import { createHygChannelClient } from "./mhy/hyg";
import type { CreateClientOptions } from "./shared";
import { HYG_OS_ICON } from "./secret";

export const DEFAULT_WINE_DISTRO_URL =
  "https://github.com/3Shain/wine/releases/download/v9.9-mingw/wine.tar.gz";
export const DEFAULT_WINE_DISTRO_TAG = "11.0-1-crossover-signed-experimental";
export const UPDATE_UI_IMAGE = HYG_OS_ICON;

export function createClient(options: CreateClientOptions) {
  return createHygChannelClient("os", options);
}
