import { Divider } from "@hope-ui/solid";
import { JSXElement } from "solid-js";
import type { Locale } from "../../locale";
import { AppearanceModeControl } from "../controls/general/appearance-mode";
import { SettingsTabPanel } from "./settings-tab-panel";

export function GeneralTab(props: {
  locale: Locale;
  DisableVideoBackgroundConfig: () => JSXElement;
  AutoUpdateConfig: () => JSXElement;
  LocaleConfig: () => JSXElement;
  ThemeColorConfig: () => JSXElement;
  HostsHelperConfig: () => JSXElement;
  LauncherDataConfig: () => JSXElement;
}) {
  return (
    <SettingsTabPanel>
      <>
        <AppearanceModeControl locale={props.locale} />
        <Divider />
        <props.ThemeColorConfig />
        <Divider />
        <props.DisableVideoBackgroundConfig />
        <Divider />
        <props.LocaleConfig />
        <Divider />
        <props.LauncherDataConfig />
        <Divider />
        <props.AutoUpdateConfig />
        <Divider />
        <props.HostsHelperConfig />
      </>
    </SettingsTabPanel>
  );
}
