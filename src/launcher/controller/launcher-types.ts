import type { Accessor, JSXElement } from "solid-js";
import type { Aria2 } from "../../integrations/aria2";
import type { TaskProgram } from "@tasks/task-program";
import type { Locale } from "../../locale";
import type { ChannelClient } from "../../channel-client";
import type { Config } from "../../config/config-def";
import type { Wine, WineDistribution } from "../../wine";
import type { MultiGameWineRef } from "@wine/multi-game";
import type { Storage } from "@runtime/storage";

export type HypGameWineOption = {
  tag: string;
  displayName: string;
  url: string;
};

export type HypGameWineTaskRequest = {
  gameId: string;
  downloadKey?: string;
  title: string;
  fn: () => TaskProgram;
};

export type HypGame = {
  id: string;
  clientId: string;
  namespace?: string;
  storage?: Storage;
  title: string;
  fallbackIcon: string;
  iconImage?: string;
  bannerImage?: string;
  logoImage?: string;
  serverLabel: string;
  client: ChannelClient;
  config: Config;
  ConfigurationUI: (props: {
    onApplyRecommendedSettings?: () => void;
    recommendedSettingsDisabled?: () => boolean;
    recommendedSettingsUsesSharedWine?: () => boolean;
    opened: boolean;
    onClose: (action: "check-integrity" | "close") => void;
    onOpenLogs: () => void;
    actionDisabled: () => boolean;
    onOpenGlobalSettings?: () => void;
    onGameInstallDirChange?: (path: string) => Promise<void>;
  }) => JSXElement;
  wineRef?: MultiGameWineRef;
  wineTag?: Accessor<string>;
  setWineTag?: (value: string) => void;
  wineOptions?: HypGameWineOption[];
  refreshGameWineSelection?: (sharedDistro?: WineDistribution) => Promise<void>;
  recommendedWinePrefix?: {
    ready: () => Promise<boolean>;
    prepare: (tag: string) => TaskProgram;
  };
};

export type HypLauncherOptions = {
  games: HypGame[];
  showLibrary: boolean;
  wine: Wine;
  wineDistroId: string;
  wineInstalled: () => boolean;
  locale: Locale;
  aria2: Aria2;
  onCheckUpdate: () => void;
  onGameRunningChange?: (running: boolean) => void;
  gameCloseHandler?: { current?: () => Promise<void> };
  onResetWineEnv: () => Promise<void>;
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
  actionDisabledRef?: { current: () => boolean };
  gameWineTaskDispatcher?: {
    current?: (request: HypGameWineTaskRequest) => void;
  };
};
