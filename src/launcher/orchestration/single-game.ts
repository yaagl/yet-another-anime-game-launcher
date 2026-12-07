import { Aria2 } from "@aria2";
import type { TaskProgram } from "@tasks/task-program";
import { createGameSettings } from "@settings";
import { Locale } from "@locale";
import { Wine, WineDistribution } from "@wine";
import { ChannelClient } from "../../channel-client";
import { Config } from "../../config/config-def";
import { createHypLauncher } from "../controller/hyp-launcher";
import type { HypGame } from "../controller/launcher-types";
import { SINGLE_GAME_CHANNEL_META } from "../data/single-game-specs";
import { reportBootProgress } from "../../boot-progress";
import type { BootPerformance } from "../../boot-performance";
import { createStorage, globalStorage } from "@runtime/storage";

export async function createLauncher({
  wine,
  wineDistroId,
  wineInstalled,
  initializeWine,
  downloadWineDistro,
  enableWineDistro,
  uninstallWineDistro,
  locale,
  aria2,
  channel,
  channelClient,
  onCheckUpdate,
  onGameRunningChange,
  gameCloseHandler,
  onResetWineEnv,
  bootPerformance,
}: {
  wine: Wine;
  wineDistroId: string;
  wineInstalled: () => boolean;
  initializeWine: (
    distro: WineDistribution,
    beforeActivate?: () => Promise<void>
  ) => TaskProgram;
  downloadWineDistro: (
    distro: WineDistribution,
    downloadKey?: string
  ) => TaskProgram;
  enableWineDistro: (distro: WineDistribution) => TaskProgram;
  uninstallWineDistro: (distro: WineDistribution) => TaskProgram;
  locale: Locale;
  aria2: Aria2;
  channel: string;
  channelClient: ChannelClient;
  onCheckUpdate: () => void;
  onGameRunningChange?: (running: boolean) => void;
  gameCloseHandler?: { current?: () => Promise<void> };
  onResetWineEnv: () => Promise<void>;
  bootPerformance?: BootPerformance;
}) {
  const meta = SINGLE_GAME_CHANNEL_META[channel];
  if (!meta) {
    throw new Error(`Unknown single-game channel: ${channel}`);
  }
  const storage = meta.namespace
    ? createStorage(meta.namespace, meta.additionalNamespacedKeys)
    : globalStorage;
  const actionDisabledRef = { current: () => false };
  reportBootProgress("BOOT_INITIALIZING_GAME_CLIENT", 80);
  const { UI: ConfigurationUI, config } = await (bootPerformance?.measure(
    "single-game-settings",
    () =>
      createGameSettings({
        locale,
        storage,
        sophonPredownloadStorage: channelClient.installOptions
          ? storage
          : undefined,
        gameInstallDir: channelClient.installDir,
        gameVersion: channelClient.gameVersion,
        onGameInstallDirChange: channelClient.changeInstallDir,
        // Every single-channel client except ZZZ uses DXMT's swapchain upscale;
        // ZZZ hides this control and has its own switch.
        metalFxDxmtOnly: true,
        metalFxRenderBackend: () => wine.attributes.renderBackend,
        configForChannelClient: (locale, config) =>
          bootPerformance?.measure("single-game-channel-config", () =>
            channelClient.createConfig(locale, config)
          ) ?? channelClient.createConfig(locale, config),
      })
  ) ??
    createGameSettings({
      locale,
      storage,
      sophonPredownloadStorage: channelClient.installOptions
        ? storage
        : undefined,
      gameInstallDir: channelClient.installDir,
      gameVersion: channelClient.gameVersion,
      onGameInstallDirChange: channelClient.changeInstallDir,
      metalFxDxmtOnly: true,
      metalFxRenderBackend: () => wine.attributes.renderBackend,
      configForChannelClient: (locale, config) =>
        channelClient.createConfig(locale, config),
    }));
  const game: HypGame = {
    id: meta.id,
    clientId: channel,
    title: meta.title,
    serverLabel: locale.get(meta.serverLabel),
    fallbackIcon: meta.fallbackIcon,
    client: channelClient,
    namespace: meta.namespace,
    storage,
    config: config as Config,
    ConfigurationUI,
  };
  return createHypLauncher({
    games: [game],
    showLibrary: false,
    wine,
    wineDistroId,
    wineInstalled,
    locale,
    aria2,
    onCheckUpdate,
    onGameRunningChange,
    gameCloseHandler,
    onResetWineEnv,
    initializeWine,
    downloadWineDistro,
    enableWineDistro,
    uninstallWineDistro,
    actionDisabledRef,
  });
}
