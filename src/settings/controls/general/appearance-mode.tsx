import { HStack, Text, notificationService } from "@hope-ui/solid";
import { For } from "solid-js";
import type { Locale, LocaleTextKey } from "../../../locale";
import { APPEARANCE_MODES, type AppearanceMode } from "../../theme/appearance";
import { useAppearance } from "../../theme/appearance-provider";

const appearanceLabels: Record<AppearanceMode, LocaleTextKey> = {
  light: "SETTING_APPEARANCE_LIGHT",
  dark: "SETTING_APPEARANCE_DARK",
  system: "SETTING_APPEARANCE_SYSTEM",
};

export function AppearanceModeControl(props: { locale: Locale }) {
  const appearance = useAppearance();
  const label = () => props.locale.get("SETTING_APPEARANCE_MODE");

  async function changeMode(mode: AppearanceMode) {
    try {
      await appearance.changeMode(mode);
    } catch {
      notificationService.show({
        status: "danger",
        title: props.locale.get("SETTING_APPEARANCE_SAVE_FAILED"),
      });
    }
  }

  return (
    <HStack
      class="display-mode-row"
      w="100%"
      justifyContent="space-between"
      alignItems="center"
      flexWrap="wrap"
      gap="$3"
    >
      <Text class="hope-form-label" mb={0}>
        {label()}
      </Text>
      <div
        class="display-mode-toggle appearance-mode-toggle"
        role="group"
        aria-label={label()}
      >
        <For each={APPEARANCE_MODES}>
          {mode => (
            <button
              type="button"
              classList={{ active: appearance.mode() === mode }}
              aria-pressed={appearance.mode() === mode}
              aria-disabled={appearance.saving()}
              onClick={() => void changeMode(mode)}
            >
              {props.locale.get(appearanceLabels[mode])}
            </button>
          )}
        </For>
      </div>
    </HStack>
  );
}
