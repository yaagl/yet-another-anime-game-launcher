import { Server } from "@constants";

import s from "../assets/Nahida.cr.png";

import { createHYGChannelClient } from "./mhy/hyg";
import type { CreateClientOptions } from "./shared";
import {
  OS_ADV_URL,
  CN_COMPANY_NAME,
  HYG_DATA_DIR,
  HYG_EXECUTABLE,
  HYG_PROGRAM_NAME,
  HYG_CPS,
  HYG_REMOVED,
} from "./secret";

export const DEFAULT_WINE_DISTRO_URL =
  "https://github.com/3Shain/wine/releases/download/v9.9-mingw/wine.tar.gz";
export const DEFAULT_WINE_DISTRO_TAG = "11.0-1-crossover-signed-experimental";

const SERVER_DEFINITION: Server = {
  id: "hyg_global",
  adv_url: OS_ADV_URL,
  channel_id: 1,
  subchannel_id: 0,
  cps: HYG_CPS,
  dataDir: HYG_DATA_DIR,
  executable: HYG_EXECUTABLE,
  THE_REAL_COMPANY_NAME: CN_COMPANY_NAME,
  product_name: HYG_PROGRAM_NAME,
  patched: [],
  removed: HYG_REMOVED,
  hosts: "",
  added: [],
};

export function createClient(options: CreateClientOptions) {
  return createHYGChannelClient({
    server: SERVER_DEFINITION,
    ...options,
  });
}

export const UPDATE_UI_IMAGE = s;
