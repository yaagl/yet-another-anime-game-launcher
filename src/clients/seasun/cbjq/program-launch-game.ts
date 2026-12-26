import { join } from "path-browserify";
import { CommonUpdateProgram } from "@common-update-ui";
import { Server } from "../server";
import {
  mkdirp,
  removeFile,
  writeFile,
  resolve,
  log,
  wait,
  forceMove,
  stats,
  exec,
  resolvePreferredMaxFrameRate,
  parseLaunchArgs,
  formatBatchArgs,
} from "@utils";
import { Wine } from "@wine";
import { Config } from "@config";
import {
  patchProgram,
  patchRevertProgram,
  putLocal,
} from "./program-patch-game";

export async function* launchGameProgram({
  gameDir,
  gameExecutable,
  wine,
  config,
  server,
}: {
  gameDir: string;
  gameExecutable: string;
  wine: Wine;
  config: Config;
  server: Server;
}): CommonUpdateProgram {
  yield ["setUndeterminedProgress"];
  yield ["setStateText", "PATCHING"];

  await wine.setProps(config);

  const customBatArgs = formatBatchArgs(parseLaunchArgs(config.gameLaunchArgs));
  const cmd = `@echo off
cd "%~dp0"
cd /d "${wine.toWinePath(gameDir)}"
"${wine.toWinePath(
    join(gameDir, gameExecutable)
  )}" -FeatureLevelES31 -ChannelID=${server.channel}${
    customBatArgs ? ` ${customBatArgs}` : ""
  }`;
  await writeFile(resolve("config.bat"), cmd);
  yield* patchProgram(gameDir, wine, config);
  await mkdirp(resolve("./logs"));
  try {
    yield ["setStateText", "GAME_RUNNING"];
    const logfile = resolve(`./logs/game_${Date.now()}.log`);
    const yaaglDir = resolve("./");
    const preferredMaxFrameRate = await resolvePreferredMaxFrameRate(config);
    await wine.exec2(
      "cmd",
      ["/c", `${wine.toWinePath(resolve("./config.bat"))}`],
      {
        MTL_HUD_ENABLED: config.metalHud ? "1" : "0",
        MVK_ALLOW_METAL_FENCES: "1",
        WINEDLLOVERRIDES: "d3d11,dxgi=n,b",
        ...(wine.attributes.renderBackend == "dxmt"
          ? {
              WINEMSYNC: "1",
              DXMT_LOG_PATH: yaaglDir,
              ...(preferredMaxFrameRate > 0
                ? {
                    DXMT_CONFIG: `d3d11.preferredMaxFrameRate=${preferredMaxFrameRate};`,
                  }
                : {}),
              DXMT_CONFIG_FILE: join(yaaglDir, "dxmt.conf"),
              GST_PLUGIN_FEATURE_RANK: "atdec:MAX,avdec_h264:MAX",
            }
          : {
              WINEESYNC: "1",
            }),
        ...(config.proxyEnabled
          ? {
              HTTP_PROXY: config.proxyHost,
              HTTPS_PROXY: config.proxyHost,
            }
          : {}),
      },
      logfile
    );
    await wine.waitUntilServerOff();
  } catch (e: unknown) {
    // it seems game crashed?
    await log(String(e));
  }

  await removeFile(resolve("config.bat"));
  yield ["setStateText", "REVERT_PATCHING"];
  yield* patchRevertProgram(gameDir, wine, config);
}
