import {
  HStack,
  Text,
  notificationService,
  useColorMode,
} from "@hope-ui/solid";
import { For, createSignal } from "solid-js";
import type { Locale } from "../../../locale";
import {
  APPEARANCE_MODES,
  applyAppearanceMode,
  writeAppearanceMode,
  type AppearanceMode,
} from "../../theme/appearance";

export function AppearanceModeControl(props: { locale: Locale }) {
  const { colorMode, setColorMode } = useColorMode();
  const [saving, setSaving] = createSignal(false);
  const label = () => props.locale.get("SETTING_APPEARANCE_MODE");

  async function changeMode(mode: AppearanceMode) {
    if (saving() || mode === colorMode()) return;

    setSaving(true);
    try {
      await writeAppearanceMode(mode);
      applyAppearanceMode(mode);
      setColorMode(mode);
    } catch {
      notificationService.show({
        status: "danger",
        title: props.locale.get("SETTING_APPEARANCE_SAVE_FAILED"),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <HStack
      class="display-mode-row"
      w="100%"
      justifyContent="space-between"
      alignItems="center"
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
              classList={{ active: colorMode() === mode }}
              aria-pressed={colorMode() === mode}
              aria-disabled={saving()}
              onClick={() => void changeMode(mode)}
            >
              {props.locale.get(
                mode === "light"
                  ? "SETTING_APPEARANCE_LIGHT"
                  : "SETTING_APPEARANCE_DARK"
              )}
            </button>
          )}
        </For>
      </div>
    </HStack>
  );
}
