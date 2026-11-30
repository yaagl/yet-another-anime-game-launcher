import { Show, JSXElement } from "solid-js";
import { Tab } from "@hope-ui/solid";
import { Locale } from "../locale";
import { Wine } from "../wine";
import { DownloadTab } from "./tabs/download-tab";
import { ControlsTab } from "./tabs/controls-tab";
import { GeneralTab } from "./tabs/general-tab";
import { WineTab } from "./tabs/wine-tab";
import { HostsHelperControl } from "./controls/general/hosts-helper";
import { LauncherDataControl } from "./controls/general/launcher-data";
import { GlobalLoadedSettings, SettingsUIProps } from "./settings-types";
import { SettingsController } from "./settings-controller";

export type GlobalSettingsOptions = {
  locale: Locale;
  settings: GlobalLoadedSettings;
  wine: Wine;
  wineInstalled: () => boolean;
  actionDisabled: () => boolean;
  launcherDataBusy: () => boolean;
  gameDirectories: () => readonly string[];
  onResetWineEnv: () => Promise<void>;
  modalTitle?: () => string;
};

export class GlobalSettings extends SettingsController<GlobalLoadedSettings> {
  private readonly options: GlobalSettingsOptions;

  constructor(options: GlobalSettingsOptions) {
    super(options.locale, options.settings, options.modalTitle);
    this.options = options;
  }

  protected renderTabList(_props: SettingsUIProps): JSXElement {
    return (
      <>
        <Tab>{this.locale.get("SETTING_GENERAL")}</Tab>
        <Tab>{this.locale.get("SETTING_CONTROLS")}</Tab>
        <Tab>{this.locale.get("SETTING_DOWNLOAD")}</Tab>
        <Tab>Wine</Tab>
      </>
    );
  }

  protected renderAuxiliaryLinks(props: SettingsUIProps): JSXElement {
    return (
      <Show when={props.onOpenAbout != null && props.onOpenLicense != null}>
        <div class="hyp-settings-nav-bottom">
          <button
            class="hyp-settings-nav-button"
            type="button"
            onClick={() => props.onOpenAbout?.()}
          >
            {this.locale.currentLanguage.startsWith("zh")
              ? "关于 Yaaglm"
              : "About Yaaglm"}
          </button>
          <button
            class="hyp-settings-nav-button"
            type="button"
            onClick={() => props.onOpenLicense?.()}
          >
            License
          </button>
        </div>
      </Show>
    );
  }

  protected renderTabs(_props: SettingsUIProps): JSXElement {
    const settings = this.settings;
    return (
      <>
        <GeneralTab
          locale={this.locale}
          DisableVideoBackgroundConfig={settings.disableVideoBackground}
          AutoUpdateConfig={settings.autoUpdate}
          LocaleConfig={settings.locale}
          ThemeColorConfig={settings.themeColor}
          HostsHelperConfig={() => <HostsHelperControl locale={this.locale} />}
          LauncherDataConfig={() => (
            <LauncherDataControl
              locale={this.locale}
              isBusy={this.options.launcherDataBusy}
              gameDirectories={this.options.gameDirectories}
            />
          )}
        />
        <ControlsTab
          LeftCmdConfig={settings.leftCmd}
          GameControllerFixConfig={settings.gameControllerFix}
        />
        <DownloadTab
          locale={this.locale}
          DownloadServerConfig={settings.downloadServer}
          GithubAcceleratedPrefixConfig={settings.githubAcceleratedPrefix}
        />
        <WineTab
          locale={this.locale}
          wine={this.options.wine}
          wineInstalled={this.options.wineInstalled}
          winePrefix={this.options.wine.prefix}
          GlobalWineDistroConfig={settings.globalWineDistro ?? (() => null)}
          WineDistroConfig={settings.wineDistro ?? (() => null)}
          onResetWineEnv={this.options.onResetWineEnv}
          wineActionDisabled={this.options.actionDisabled}
        />
      </>
    );
  }
}
