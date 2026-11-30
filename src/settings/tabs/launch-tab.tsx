import { Button, Divider, VStack } from "@hope-ui/solid";
import { JSXElement, Show } from "solid-js";
import type { Locale } from "@locale";
import { SettingsTabPanel } from "./settings-tab-panel";
import type { SettingsUIProps } from "../settings-types";

export function LaunchTab(
  props: Pick<
    SettingsUIProps,
    | "onApplyRecommendedLaunchSettings"
    | "recommendedLaunchSettingsDisabled"
    | "recommendedWine"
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
        <Show when={props.recommendedWine} keyed>
          {wine => (
            <>
              <VStack alignItems="start" spacing="$1">
                <Button
                  class="app-primary-button"
                  size="sm"
                  disabled={wine.disabled()}
                  onClick={wine.apply}
                >
                  {props.locale.get("SETTING_USE_RECOMMENDED_WINE")}
                </Button>
                <span class="hyp-settings-muted">{wine.versions()}</span>
                <Show when={wine.switchesGlobal()}>
                  <span class="hyp-settings-muted">
                    {props.locale.get(
                      "SETTING_RECOMMENDED_WINE_SWITCHES_GLOBAL"
                    )}
                  </span>
                </Show>
              </VStack>
              <Divider />
            </>
          )}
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
