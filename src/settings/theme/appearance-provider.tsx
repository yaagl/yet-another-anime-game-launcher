import { useColorMode } from "@hope-ui/solid";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  useContext,
  type ParentProps,
} from "solid-js";
import {
  applyAppearanceMode,
  resolveAppearanceMode,
  writeAppearanceMode,
  type AppearanceMode,
} from "@runtime/appearance";

const AppearanceContext = createContext<{
  mode: () => AppearanceMode;
  saving: () => boolean;
  changeMode: (mode: AppearanceMode) => Promise<void>;
}>();

export function AppearanceProvider(
  props: ParentProps<{
    initialMode: AppearanceMode;
    systemAppearance: MediaQueryList;
  }>
) {
  const { setColorMode } = useColorMode();
  const [mode, setMode] = createSignal(props.initialMode);
  const [saving, setSaving] = createSignal(false);
  const systemAppearance = props.systemAppearance;
  const [prefersDark, setPrefersDark] = createSignal(systemAppearance.matches);
  const resolvedMode = createMemo(() =>
    resolveAppearanceMode(mode(), prefersDark())
  );

  function onSystemAppearanceChange(event: MediaQueryListEvent) {
    setPrefersDark(event.matches);
  }

  onMount(() => {
    systemAppearance.addEventListener("change", onSystemAppearanceChange);
    setPrefersDark(systemAppearance.matches);
  });
  onCleanup(() => {
    systemAppearance.removeEventListener("change", onSystemAppearanceChange);
  });

  createEffect(() => {
    const resolved = resolvedMode();
    applyAppearanceMode(resolved);
    setColorMode(resolved);
  });

  async function changeMode(next: AppearanceMode) {
    if (saving() || next === mode()) return;

    setSaving(true);
    try {
      await writeAppearanceMode(next);
      setMode(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppearanceContext.Provider value={{ mode, saving, changeMode }}>
      {props.children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const appearance = useContext(AppearanceContext);
  if (!appearance) throw new Error("AppearanceProvider is required");
  return appearance;
}
