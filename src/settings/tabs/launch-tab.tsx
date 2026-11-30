import { Button, Divider } from "@hope-ui/solid";
import { JSXElement, Show } from "solid-js";
import type { Locale } from "@locale";
import { SettingsTabPanel } from "./settings-tab-panel";
import type { SettingsUIProps } from "../settings-types";

export function LaunchTab(
  props: Pick<
    SettingsUIProps,
    | "onApplyRecommendedLaunchSettings"
    | "recommendedLaunchSettingsDisabled"
    | "onOpenGlobalSettings"
  > & {
    locale: Locale;
    ChannelClientConfig: (props?: {
      onOpenGlobalSettings?: () => void;
    }) => JSXElement;
    DebugModeConfig: () => JSXElement;
    CustomEnvironmentVariablesConfig: () => JSXElement;
  }
) {
  return (
    <SettingsTabPanel>
      <>
        <Show when={props.onApplyRecommendedLaunchSettings}>
          <Button
            class="app-primary-button"
            size="sm"
            alignSelf="flex-start"
            disabled={props.recommendedLaunchSettingsDisabled?.()}
            onClick={() => props.onApplyRecommendedLaunchSettings?.()}
          >
            {props.locale.get("SETTING_APPLY_RECOMMENDED_LAUNCH_SETTINGS")}
          </Button>
          <Divider />
        </Show>
        <props.DebugModeConfig />
        <Divider />
        <props.ChannelClientConfig
          onOpenGlobalSettings={props.onOpenGlobalSettings}
        />
        <Divider />
        <props.CustomEnvironmentVariablesConfig />
      </>
    </SettingsTabPanel>
  );
}
