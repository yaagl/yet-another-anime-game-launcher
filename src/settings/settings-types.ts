import type { JSXElement, Accessor } from "solid-js";
import type { Config, ConfigStore } from "@config";

export type SettingsComponent = (props?: {
  onOpenGlobalSettings?: () => void;
}) => JSXElement;
export type AdvancedSettingsComponent = (opts?: {
  disabled?: boolean;
}) => JSXElement;

export type SettingsUIProps = {
  onApplyRecommendedLaunchSettings?: () => void;
  recommendedLaunchSettingsDisabled?: () => boolean;
  recommendedWine?: {
    apply: () => void;
    disabled: () => boolean;
    versions: () => string;
    switchesGlobal: () => boolean;
    status: () => string | undefined;
  };
  opened: boolean;
  onClose: (action: "check-integrity" | "close") => void;
  onOpenLogs: () => void;
  actionDisabled: () => boolean;
  onOpenAbout?: () => void;
  onOpenLicense?: () => void;
  onOpenGlobalSettings?: () => void;
  contentOnly?: boolean;
  initialTab?: number;
  onGameInstallDirChange?: (path: string) => Promise<void>;
};

export type SettingsUI = (props: SettingsUIProps) => JSXElement;

export type BaseLoadedSettings = {
  config: Partial<Config>;
  configStore: ConfigStore;
  isVideoBackgroundDisabled?: Accessor<boolean>;
};

export type GlobalLoadedSettings = BaseLoadedSettings & {
  leftCmd: SettingsComponent;
  gameControllerFix: SettingsComponent;
  autoUpdate: SettingsComponent;
  locale: SettingsComponent;
  downloadServer: SettingsComponent;
  githubAcceleratedPrefix: SettingsComponent;
  themeColor: SettingsComponent;
  disableVideoBackground: SettingsComponent;
  isVideoBackgroundDisabled: Accessor<boolean>;
  globalWineDistro?: SettingsComponent;
  wineDistro?: SettingsComponent;
  wineDistroController?: {
    markEnabled: (distro: import("@wine").WineDistribution) => void;
  };
};

export type GameLoadedSettings = BaseLoadedSettings & {
  metalHUD: SettingsComponent;
  exitOnWindowClose: SettingsComponent;
  gameInstallDir: (
    props: Pick<SettingsUIProps, "onGameInstallDirChange">
  ) => JSXElement;
  retina: SettingsComponent;
  vsync: SettingsComponent;
  dxmtRefreshRate: SettingsComponent;
  metalFxUpscale: AdvancedSettingsComponent;
  reShade: AdvancedSettingsComponent;
  proxyEnabled: SettingsComponent;
  proxyHost: SettingsComponent;
  debugMode: SettingsComponent;
  customEnvironmentVariables: SettingsComponent;
  gameProxyEnabled: Accessor<boolean>;
  channelClientGame: SettingsComponent;
  channelClientVideo?: SettingsComponent;
  enableMetalFxUpscale: boolean;
};

/** @deprecated Use GlobalLoadedSettings or GameLoadedSettings. */
export type LoadedSettings = GlobalLoadedSettings | GameLoadedSettings;
