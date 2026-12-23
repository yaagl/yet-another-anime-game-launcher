import {
  Box,
  Button,
  Center,
  Checkbox,
  HStack,
  Text,
  VStack,
} from "@hope-ui/solid";
import { createSignal, onCleanup, onMount, Show } from "solid-js";
import type { Component } from "solid-js";
import type { Locale } from "../locale";
import { fatal } from "@utils";

export function D3DMetalLicense(props: {
  locale: Locale;
  toolkitVersion: string;
  loadLicense: () => Promise<string>;
  onAccept: () => void;
  onCancel: () => Promise<void>;
}) {
  const title = () =>
    props.locale.format("D3DMETAL_LICENSE_TITLE", [props.toolkitVersion]);
  const [license, setLicense] = createSignal("");
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal(false);
  const [acknowledged, setAcknowledged] = createSignal(false);
  let cancelled = false;
  let accepted = false;

  async function load() {
    setLoading(true);
    setError(false);
    setLicense("");
    setAcknowledged(false);
    try {
      const text = await props.loadLicense();
      if (!text.trim()) throw new Error("Empty license");
      if (!cancelled) setLicense(text);
    } catch {
      if (!cancelled) setError(true);
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  onMount(() => {
    void load();
  });
  onCleanup(() => {
    cancelled = true;
  });

  return (
    <Center minHeight="100vh" width="100vw" p="$6">
      <VStack alignItems="stretch" spacing="$4" width="100%" maxWidth="800px">
        <h1>{title()}</h1>
        <Show when={loading()}>
          <Text role="status">
            {props.locale.get("D3DMETAL_LICENSE_LOADING")}
          </Text>
        </Show>
        <Show when={error()}>
          <Text role="alert">{props.locale.get("D3DMETAL_LICENSE_ERROR")}</Text>
          <Button
            onClick={() => {
              void load();
            }}
          >
            {props.locale.get("D3DMETAL_LICENSE_RETRY")}
          </Button>
        </Show>
        <Show when={!loading() && !error()}>
          <Box
            as="section"
            aria-label={title()}
            borderWidth="1px"
            borderRadius="$md"
            p="$4"
            height="min(55vh, 480px)"
            overflowY="auto"
            overflowX="hidden"
          >
            <Text
              as="pre"
              style={{
                "white-space": "pre-wrap",
                "overflow-wrap": "anywhere",
                "font-family": "inherit",
              }}
            >
              {license()}
            </Text>
          </Box>
          <Checkbox
            checked={acknowledged()}
            onChange={() => setAcknowledged(value => !value)}
          >
            {props.locale.get("D3DMETAL_LICENSE_ACKNOWLEDGE")}
          </Checkbox>
        </Show>
        <HStack spacing="$3" justifyContent="flex-end">
          <Button
            variant="ghost"
            onClick={() => {
              if (accepted || cancelled) return;
              cancelled = true;
              void props.onCancel().catch(fatal);
            }}
          >
            {props.locale.get("SETTING_CANCEL")}
          </Button>
          <Button
            disabled={loading() || error() || !license() || !acknowledged()}
            onClick={() => {
              if (
                accepted ||
                cancelled ||
                loading() ||
                error() ||
                !license() ||
                !acknowledged()
              )
                return;
              accepted = true;
              props.onAccept();
            }}
          >
            {props.locale.get("D3DMETAL_LICENSE_ACCEPT")}
          </Button>
        </HStack>
      </VStack>
    </Center>
  );
}

export function createD3DMetalLicenseUI({
  locale,
  toolkitVersion,
  loadLicense,
  onAccept,
  onCancel,
}: {
  locale: Locale;
  toolkitVersion: string;
  loadLicense: () => Promise<string>;
  onAccept: () => Component;
  onCancel: () => Promise<void>;
}): Component {
  return function D3DMetalLicenseUI() {
    const [installer, setInstaller] = createSignal<Component>();

    return (
      <Show
        when={installer()}
        fallback={
          <D3DMetalLicense
            locale={locale}
            toolkitVersion={toolkitVersion}
            loadLicense={loadLicense}
            onAccept={() => setInstaller(() => onAccept())}
            onCancel={onCancel}
          />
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
