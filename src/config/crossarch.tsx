import {
  Box,
  Checkbox,
  FormControl,
  FormLabel,
  Modal,
  ModalContent,
  ModalOverlay,
} from "@hope-ui/solid";
import { createEffect, createSignal } from "solid-js";
import type { Aria2 } from "@aria2";
import type { Locale } from "@locale";
import { assertValueDefined, getKey, setKey } from "@utils";
import { NOOP } from "@config/config-def";
import type { Config } from "@config/config-def";
import { CROSSARCH_TOOLKIT_VERSION } from "../wine/crossarch";
import { loadD3DMetalLicense } from "../wine/d3dmetal";
import { D3DMetalLicense } from "../wine/d3dmetal-license";

declare module "@config/config-def" {
  interface Config {
    useCrossarch: boolean;
  }
}

const CONFIG_KEY = "config_use_crossarch";

export async function createCrossarch({
  aria2,
  locale,
  config,
  supported,
}: {
  aria2: Aria2;
  locale: Locale;
  config: Partial<Config>;
  supported: () => boolean;
}) {
  try {
    config.useCrossarch = (await getKey(CONFIG_KEY)) == "true";
  } catch {
    config.useCrossarch = false;
  }

  const [value, setValue] = createSignal(config.useCrossarch);

  async function onSave(apply: boolean) {
    assertValueDefined(config.useCrossarch);
    if (!apply) {
      setValue(config.useCrossarch);
      return NOOP;
    }
    if (config.useCrossarch == value()) return NOOP;
    config.useCrossarch = value();
    await setKey(CONFIG_KEY, config.useCrossarch ? "true" : "false");
    return NOOP;
  }

  createEffect(() => {
    value();
    onSave(true);
  });

  return [
    function UI() {
      const [licenseOpen, setLicenseOpen] = createSignal(false);
      const closeLicense = () => setLicenseOpen(false);
      return [
        <FormControl id="crossarch">
          <FormLabel>{locale.get("SETTING_CROSSARCH_RUN")}</FormLabel>
          <Box>
            <Checkbox
              checked={value()}
              disabled={!supported()}
              onChange={() =>
                value() ? setValue(false) : setLicenseOpen(true)
              }
              size="md"
            >
              {locale.get("SETTING_CROSSARCH")}
            </Checkbox>
          </Box>
        </FormControl>,
        // Outside the FormControl, whose id its checkbox would otherwise reuse.
        <Modal
          opened={licenseOpen()}
          onClose={closeLicense}
          size="full"
          motionPreset="none"
        >
          <ModalOverlay />
          <ModalContent margin={0} borderRadius={0}>
            <D3DMetalLicense
              locale={locale}
              toolkitVersion={CROSSARCH_TOOLKIT_VERSION}
              loadLicense={() => loadD3DMetalLicense(aria2)}
              onAccept={() => {
                setValue(true);
                closeLicense();
              }}
              onCancel={async () => {
                closeLicense();
              }}
            />
          </ModalContent>
        </Modal>,
      ];
    },
  ] as const;
}
