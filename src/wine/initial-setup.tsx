import {
  Box,
  Button,
  Center,
  Heading,
  HStack,
  Image,
  Modal,
  ModalOverlay,
  Text,
  VStack,
} from "@hope-ui/solid";
import { createSignal, Show } from "solid-js";
import type { Component } from "solid-js";
import type { Aria2 } from "@aria2";
import { UPDATE_UI_IMAGE } from "../clients";
import { createInitialSetupConfiguration } from "../config";
import type { Locale } from "../locale";
import { fatal, open, _safeRelaunch } from "../utils";
import type { WineDistribution } from "./distro";

export function createWineUnavailableUI({
  message,
  retry,
  onCheckUpdate,
}: {
  message: string;
  retry: boolean;
  onCheckUpdate: () => Promise<void>;
}): Component {
  return function WineUnavailableUI() {
    const [busy, setBusy] = createSignal(false);
    const [error, setError] = createSignal("");

    async function run(action: () => Promise<unknown>) {
      if (busy()) return;
      setBusy(true);
      setError("");
      try {
        await action();
      } catch (error) {
        setError(String(error));
      } finally {
        setBusy(false);
      }
    }

    return (
      <Center h="100vh" bg="$neutral1" p="$6">
        <Box
          bg="$neutral2"
          borderWidth="1px"
          borderColor="$neutral5"
          borderRadius={12}
          p="$6"
          w="100%"
          maxW="520px"
          shadow="$sm"
        >
          <VStack spacing="$4" alignItems="stretch">
            <Heading level="2" size="lg" textAlign="center">
              {retry
                ? "Unable to check Wine compatibility"
                : "No compatible Wine runtime available"}
            </Heading>
            <Text textAlign="center" color="$neutral11">
              {message}
            </Text>
            <Show when={error()}>
              <Text color="$danger11">{error()}</Text>
            </Show>
            <Button
              disabled={busy()}
              onClick={() =>
                run(
                  retry
                    ? _safeRelaunch
                    : () =>
                        open(
                          "x-apple.systempreferences:com.apple.Software-Update-Settings.extension"
                        )
                )
              }
            >
              {retry ? "Retry" : "Open Software Update"}
            </Button>
            <Button
              disabled={busy()}
              variant="subtle"
              onClick={() => run(onCheckUpdate)}
            >
              Check for Launcher Updates
            </Button>
            <Button
              disabled={busy()}
              variant="ghost"
              onClick={() =>
                run(() => Neutralino.events.dispatch("windowClose", null))
              }
            >
              Quit
            </Button>
          </VStack>
        </Box>
      </Center>
    );
  };
}

export async function createInitialSetupUI({
  aria2,
  locale,
  defaultWineDistro,
  onSelectRecommended,
  onSelectCustom,
}: {
  aria2: Aria2;
  locale: Locale;
  defaultWineDistro: WineDistribution;
  onSelectRecommended: (onBack: () => void) => Promise<Component>;
  onSelectCustom: (
    distro: WineDistribution,
    onBack: () => void
  ) => Promise<Component>;
}): Promise<Component> {
  const CustomConfigModalContent = await createInitialSetupConfiguration({
    aria2,
    locale,
    defaultWineDistro,
  });

  return function InitialSetupUI() {
    const [installer, setInstaller] = createSignal<Component>();
    const [customOpen, setCustomOpen] = createSignal(false);
    const resetInstaller = () => setInstaller(undefined);

    return (
      <Show
        when={installer()}
        fallback={
          <Center h="100vh" w="100vw" bg="$neutral1" p="$6">
            <VStack alignItems="center" spacing="$6" w="100%" maxW="520px">
              <Image boxSize={240} src={UPDATE_UI_IMAGE} />
              <Box
                bg="$neutral2"
                borderWidth="1px"
                borderColor="$neutral5"
                borderRadius={12}
                p="$6"
                w="100%"
                shadow="$sm"
              >
                <VStack spacing="$4" alignItems="stretch">
                  <Heading
                    level="2"
                    size="xl"
                    textAlign="center"
                    color="$neutral12"
                  >
                    {locale.get("SETUP_TITLE")}
                  </Heading>
                  <Text textAlign="center" color="$neutral11" fontSize="$sm">
                    {locale.get("SETUP_DESC")}
                  </Text>
                  <HStack spacing="$4" pt="$2" justifyContent="center">
                    <Button
                      flex={1}
                      size="lg"
                      onClick={() => {
                        void onSelectRecommended(resetInstaller)
                          .then(comp => setInstaller(() => comp))
                          .catch(fatal);
                      }}
                    >
                      {locale.get("SETUP_RECOMMENDED")}
                    </Button>
                    <Button
                      flex={1}
                      size="lg"
                      variant="subtle"
                      colorScheme="neutral"
                      onClick={() => setCustomOpen(true)}
                    >
                      {locale.get("SETUP_CUSTOM")}
                    </Button>
                  </HStack>
                </VStack>
              </Box>
            </VStack>
            <Modal
              opened={customOpen()}
              onClose={() => setCustomOpen(false)}
              scrollBehavior="inside"
            >
              <ModalOverlay />
              <CustomConfigModalContent
                onCancel={() => setCustomOpen(false)}
                onConfirm={distro => {
                  setCustomOpen(false);
                  void onSelectCustom(distro, resetInstaller)
                    .then(comp => setInstaller(() => comp))
                    .catch(fatal);
                }}
              />
            </Modal>
          </Center>
        }
      >
        {installerComponent => {
          const Installer = installerComponent();
          return <Installer />;
        }}
      </Show>
    );
  };
}
