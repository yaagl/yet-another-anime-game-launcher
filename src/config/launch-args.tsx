import {
  FormControl,
  FormHelperText,
  FormLabel,
  Input,
  VStack,
} from "@hope-ui/solid";
import { createSignal } from "solid-js";
import { Locale } from "@locale";
import { getKey, setKey } from "@utils";
import { Config } from "./config-def";

declare module "./config-def" {
  interface Config {
    gameLaunchArgs: string;
  }
}

const CONFIG_KEY = "config_game_launch_args";

export async function createLaunchArgsConfig({
  locale,
  config,
}: {
  config: Partial<Config>;
  locale: Locale;
}) {
  try {
    config.gameLaunchArgs = await getKey(CONFIG_KEY);
  } catch {
    config.gameLaunchArgs = "";
  }

  const [value, setValue] = createSignal(config.gameLaunchArgs);
  let writeChain: Promise<void> = Promise.resolve();

  function updateValue(next: string) {
    setValue(next);
    if (config.gameLaunchArgs === next) return;
    config.gameLaunchArgs = next;
    writeChain = writeChain
      .catch(() => undefined)
      .then(async () => {
        if (config.gameLaunchArgs !== next) return;
        await setKey(CONFIG_KEY, next);
      });
  }

  return [
    function UI() {
      return (
        <FormControl id="gameLaunchArgs">
          <FormLabel>{locale.get("SETTING_GAME_LAUNCH_ARGS")}</FormLabel>
          <VStack spacing="$2" alignItems="stretch">
            <Input
              placeholder="-job-worker-count 6 -monitor 1"
              value={value()}
              onInput={e => updateValue(e.currentTarget.value)}
              onChange={e => updateValue(e.currentTarget.value)}
            />
            <FormHelperText>
              {locale.get("SETTING_GAME_LAUNCH_ARGS_DESC")}
            </FormHelperText>
          </VStack>
        </FormControl>
      );
    },
  ] as const;
}
