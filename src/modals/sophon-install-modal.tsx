import {
  Box,
  Button,
  FormControl,
  FormLabel,
  HStack,
  Input,
  Text,
  VStack,
} from "@hope-ui/solid";
import {
  batch,
  createResource,
  createSignal,
  createUniqueId,
  For,
  Show,
} from "solid-js";
import { AppModal, AppModalButton } from "../components/app-modal";
import type { Locale } from "../locale";
import {
  mergeSophonVoicePacks,
  sophonInstallSize,
  type SophonInstallOptionsMetadata,
  type SophonInstallSelection,
} from "../integrations/sophon-install-options";
import { humanFileSize } from "../runtime/format";

const voiceLabels: Record<string, [string, string]> = {
  "en-us": ["English", "英语"],
  "ja-jp": ["Japanese", "日语"],
  "ko-kr": ["Korean", "韩语"],
  "zh-cn": ["Chinese", "中文"],
};

export type InstallRecommendations = {
  launch: boolean;
  wine: boolean;
};

export function SophonInstallModal(props: {
  title: string;
  directory: string;
  purpose: "install" | "verify";
  locale: Locale;
  load: (
    directory: string
  ) => Promise<SophonInstallOptionsMetadata | null | undefined>;
  chooseDirectory?: () => Promise<string>;
  loadImportVerification?: (
    directory: string
  ) => Promise<SophonInstallOptionsMetadata>;
  recommendations?: {
    launch: boolean;
    wine?: {
      versions: () => string;
      disabled: () => boolean;
      switchesGlobal: () => boolean;
    };
  };
  onClose: () => void;
  onConfirm: (
    directory: string,
    selection: SophonInstallSelection | undefined,
    skipVerification: boolean,
    recommendations: InstallRecommendations | undefined,
    importVerification: SophonInstallSelection | undefined
  ) => void;
}) {
  const id = createUniqueId();
  const zh = props.locale.currentLanguage.startsWith("zh");
  const verification = props.purpose === "verify";
  const [directory, setDirectory] = createSignal(props.directory);
  const [choosingDirectory, setChoosingDirectory] = createSignal(false);
  const [directoryError, setDirectoryError] = createSignal("");
  const [selectedMode, setSelectedMode] = createSignal<"full" | "base">("full");
  const [selectedVoices, setSelectedVoices] = createSignal<string[]>([]);
  const [skipVerification, setSkipVerification] = createSignal(false);
  const [launchPresetChoice, setLaunchPresetChoice] = createSignal<boolean>();
  const [useRecommendedWine, setUseRecommendedWine] = createSignal(false);
  async function loadOptions(path: string, load: typeof props.load) {
    try {
      return { catalog: await load(path) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }
  const [options, { refetch }] = createResource(directory, path =>
    loadOptions(path, props.load)
  );
  const directoryBusy = () => options.loading || choosingDirectory();
  const importing = () => !verification && options()?.catalog === null;
  const importCheckPath = () =>
    importing() &&
    !directoryBusy() &&
    !skipVerification() &&
    props.loadImportVerification
      ? directory()
      : false;
  const [importOptions, { refetch: refetchImportOptions }] = createResource(
    importCheckPath,
    path => loadOptions(path, props.loadImportVerification!)
  );
  const catalog = () =>
    importCheckPath() ? importOptions()?.catalog : options()?.catalog;
  const error = () =>
    directoryError() ||
    options()?.error ||
    (importCheckPath() ? importOptions()?.error : undefined);
  const busy = () =>
    directoryBusy() || (Boolean(importCheckPath()) && importOptions.loading);
  const checkingResources = () => verification || importing();
  const resuming = () => Boolean(catalog()?.resume);
  const recommendations = () =>
    options() && !verification && !busy() && !error() && !resuming()
      ? props.recommendations
      : undefined;
  const wantsLaunchPreset = () => launchPresetChoice() ?? !importing();
  const wantsRecommendedWine = () =>
    Boolean(recommendations()?.wine) && useRecommendedWine();
  const mode = () => catalog()?.resume?.mode ?? selectedMode();
  const installedVoicePacks = () => catalog()?.installedVoicePacks ?? [];
  const voicePacks = () =>
    catalog()?.resume?.voicePacks ??
    mergeSophonVoicePacks(installedVoicePacks(), selectedVoices());
  const selection = () => ({
    mode: mode(),
    voicePacks: voicePacks(),
    version: catalog()?.version ?? "",
  });
  const totalSize = () => {
    const value = catalog();
    return value && !busy()
      ? humanFileSize(sophonInstallSize(value, selection()))
      : "—";
  };
  async function chooseDirectory() {
    if (choosingDirectory() || !props.chooseDirectory) return;
    setChoosingDirectory(true);
    setDirectoryError("");
    try {
      const path = await props.chooseDirectory();
      if (path && path !== directory()) {
        batch(() => {
          setSelectedMode("full");
          setSelectedVoices([]);
          setSkipVerification(false);
          setLaunchPresetChoice(undefined);
          setUseRecommendedWine(false);
          setDirectory(path);
        });
      }
    } catch (error) {
      setDirectoryError(error instanceof Error ? error.message : String(error));
    } finally {
      setChoosingDirectory(false);
    }
  }
  const actionLabel = () =>
    props.locale.get(verification ? "SETTING_CHECK_INTEGRITY" : "INSTALL");
  const modeLabels = () =>
    checkingResources()
      ? {
          full: zh ? "完整资源" : "Full resources",
          base: zh ? "基础资源" : "Base resources",
        }
      : {
          full: zh ? "完整安装" : "Full install",
          base: zh ? "基础安装" : "Base install",
        };
  const voiceLocked = (pack: string) =>
    busy() || resuming() || installedVoicePacks().includes(pack);

  const optionStyle = {
    display: "flex",
    minW: 0,
    gap: "$2",
    p: "$3",
    borderWidth: "1px",
    borderColor: "$neutral5",
    borderRadius: "$lg",
    bg: "$neutral2",
    color: "$neutral12",
    cursor: "pointer",
    transition: "background-color 0.15s, border-color 0.15s",
    _hover: { borderColor: "$neutral7" },
    _focusWithin: { outline: "2px solid $primary8", outlineOffset: "2px" },
    css: {
      "&[data-selected=true]": {
        bg: "$primary2",
        borderColor: "$primary7",
      },
      "&[data-disabled=true]": { cursor: "default" },
      "& input": {
        width: "16px",
        height: "16px",
        margin: 0,
        flexShrink: 0,
        accentColor: "var(--hope-colors-primary9)",
        cursor: "inherit",
        colorScheme: "light",
        _dark: { colorScheme: "dark" },
      },
    },
  };
  const choiceGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "$2",
    css: { "@media (max-width: 540px)": { gridTemplateColumns: "1fr" } },
  };

  return (
    <AppModal
      opened
      onClose={props.onClose}
      title={props.title}
      maxWidth={760}
      contentClass="sophon-install-modal"
      footer={
        <>
          <Show when={catalog()}>
            <VStack alignItems="flex-start" spacing={0} mr="auto">
              <Text size="xs" color="rgba(var(--app-ink), 0.72)">
                {checkingResources()
                  ? zh
                    ? "所选资源大小"
                    : "Selected resource size"
                  : zh
                  ? "预计安装大小"
                  : "Estimated installation size"}
              </Text>
              <Text
                fontSize="$xl"
                fontWeight={600}
                color="rgb(var(--app-ink))"
                aria-live="polite"
              >
                {totalSize()}
              </Text>
            </VStack>
          </Show>
          <AppModalButton onClick={props.onClose}>
            {props.locale.get("SETTING_CANCEL")}
          </AppModalButton>
          <AppModalButton
            variant="primary"
            disabled={
              busy() ||
              Boolean(error()) ||
              !options() ||
              ((verification || Boolean(importCheckPath())) && !catalog()) ||
              (wantsRecommendedWine() && recommendations()?.wine?.disabled())
            }
            onClick={() =>
              props.onConfirm(
                directory(),
                !importing() && catalog() ? selection() : undefined,
                importing() && skipVerification(),
                recommendations()
                  ? {
                      launch:
                        Boolean(recommendations()?.launch) &&
                        wantsLaunchPreset(),
                      wine: wantsRecommendedWine(),
                    }
                  : undefined,
                importCheckPath() && catalog() ? selection() : undefined
              )
            }
          >
            {importing()
              ? zh
                ? "导入"
                : "Import"
              : resuming()
              ? props.locale.get("DOWNLOAD_RESUME")
              : actionLabel()}
          </AppModalButton>
        </>
      }
    >
      <VStack alignItems="stretch" spacing="$4">
        <FormControl id={`${id}-directory`}>
          <FormLabel fontSize="$sm">
            {zh ? "游戏目录" : "Game directory"}
          </FormLabel>
          <HStack spacing="$2">
            <Input
              readOnly
              size="sm"
              value={directory()}
              title={directory()}
              minW={0}
              bg="$neutral2"
              css={{ textOverflow: "ellipsis" }}
            />
            <Show when={props.chooseDirectory}>
              <Button
                class="sophon-install-button"
                variant="subtle"
                size="sm"
                flexShrink={0}
                disabled={choosingDirectory()}
                onClick={() => void chooseDirectory()}
              >
                {props.locale.get("SETTING_CHANGE_GAME_INSTALL_DIR")}
              </Button>
            </Show>
          </HStack>
        </FormControl>
        <Show when={busy()}>
          <Text role="status" size="sm" color="rgba(var(--app-ink), 0.72)">
            {zh ? "正在加载资源选项…" : "Loading resource options…"}
          </Text>
        </Show>
        <Show when={!busy() && error()}>
          <Text
            role="alert"
            size="sm"
            color="$danger11"
            css={{ overflowWrap: "anywhere" }}
          >
            {error()}
          </Text>
          <Button
            class="sophon-install-button"
            variant="subtle"
            size="sm"
            alignSelf="flex-start"
            onClick={() => {
              if (directoryError()) void chooseDirectory();
              else if (importCheckPath()) void refetchImportOptions();
              else void refetch();
            }}
          >
            {zh ? "重试" : "Retry"}
          </Button>
        </Show>
        <Show
          when={!directoryBusy() && importing() && props.loadImportVerification}
        >
          <Box as="label" {...optionStyle} alignItems="center">
            <input
              type="checkbox"
              checked={skipVerification()}
              onChange={event =>
                setSkipVerification(event.currentTarget.checked)
              }
            />
            <Text as="span" size="sm">
              {zh ? "不进行校验" : "Skip verification"}
            </Text>
          </Box>
        </Show>
        <Show when={!busy() && catalog()}>
          <Box as="fieldset" border={0} p={0} minW={0}>
            <FormLabel as="legend" fontSize="$sm">
              {checkingResources()
                ? zh
                  ? "资源模式"
                  : "Resource mode"
                : zh
                ? "安装模式"
                : "Installation mode"}
            </FormLabel>
            <Box
              {...choiceGrid}
              gridTemplateColumns={
                catalog()?.modes.length === 1
                  ? "1fr"
                  : "repeat(2, minmax(0, 1fr))"
              }
            >
              <For each={catalog()?.modes}>
                {option => (
                  <Box
                    as="label"
                    {...optionStyle}
                    flexDirection="column"
                    data-selected={mode() === option.mode}
                    data-disabled={busy() || resuming()}
                    for={`${id}-mode-${option.mode}`}
                  >
                    <HStack spacing="$2" minW={0}>
                      <input
                        type="radio"
                        id={`${id}-mode-${option.mode}`}
                        name={`${id}-mode`}
                        value={option.mode}
                        aria-label={modeLabels()[option.mode]}
                        checked={mode() === option.mode}
                        disabled={busy() || resuming()}
                        aria-describedby={
                          option.description
                            ? `${id}-${option.mode}-description`
                            : undefined
                        }
                        onChange={() => setSelectedMode(option.mode)}
                      />
                      <Text as="span" size="sm" fontWeight={600}>
                        {modeLabels()[option.mode]}
                      </Text>
                      <Text
                        as="span"
                        size="sm"
                        color="$neutral11"
                        ml="auto"
                        flexShrink={0}
                      >
                        {humanFileSize(option.size)}
                      </Text>
                    </HStack>
                    <Show when={option.description}>
                      <Text
                        id={`${id}-${option.mode}-description`}
                        fontSize="13px"
                        lineHeight="1.5"
                        color="$neutral11"
                        css={{
                          whiteSpace: "pre-line",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {option.description}
                      </Text>
                    </Show>
                  </Box>
                )}
              </For>
            </Box>
          </Box>
          <Show when={catalog()?.voicePacks.length}>
            <Box as="fieldset" border={0} p={0} minW={0}>
              <FormLabel as="legend" fontSize="$sm">
                {zh ? "可选语音包" : "Optional voice packs"}
              </FormLabel>
              <Box {...choiceGrid}>
                <For each={catalog()?.voicePacks}>
                  {pack => (
                    <Box
                      as="label"
                      {...optionStyle}
                      alignItems="center"
                      data-selected={voicePacks().includes(pack.id)}
                      data-disabled={voiceLocked(pack.id)}
                      for={`${id}-voice-${pack.id}`}
                    >
                      <input
                        type="checkbox"
                        id={`${id}-voice-${pack.id}`}
                        checked={voicePacks().includes(pack.id)}
                        disabled={voiceLocked(pack.id)}
                        onChange={() =>
                          setSelectedVoices(values =>
                            values.includes(pack.id)
                              ? values.filter(value => value !== pack.id)
                              : [...values, pack.id]
                          )
                        }
                      />
                      <Text as="span" size="sm" fontWeight={500}>
                        {voiceLabels[pack.id]?.[zh ? 1 : 0] ?? pack.id}
                        <Show when={installedVoicePacks().includes(pack.id)}>
                          <Text as="span" size="xs" color="$neutral11" ml="$1">
                            {zh ? "已安装" : "Installed"}
                          </Text>
                        </Show>
                      </Text>
                      <Text
                        as="span"
                        size="sm"
                        color="$neutral11"
                        ml="auto"
                        flexShrink={0}
                      >
                        {humanFileSize(pack.size)}
                      </Text>
                    </Box>
                  )}
                </For>
              </Box>
            </Box>
          </Show>
        </Show>
        <Show when={recommendations()} keyed>
          {recommended => (
            <VStack alignItems="stretch" spacing="$2">
              <Show when={recommended.launch}>
                <Box as="label" {...optionStyle} alignItems="center">
                  <input
                    type="checkbox"
                    checked={wantsLaunchPreset()}
                    onChange={event =>
                      setLaunchPresetChoice(event.currentTarget.checked)
                    }
                  />
                  <Text as="span" size="sm">
                    {props.locale.get(
                      "SETTING_APPLY_RECOMMENDED_LAUNCH_SETTINGS"
                    )}
                  </Text>
                </Box>
              </Show>
              <Show when={recommended.wine} keyed>
                {wine => (
                  <Box as="label" {...optionStyle}>
                    <input
                      type="checkbox"
                      checked={useRecommendedWine()}
                      disabled={wine.disabled() && !useRecommendedWine()}
                      onChange={event =>
                        setUseRecommendedWine(event.currentTarget.checked)
                      }
                    />
                    <VStack alignItems="start" spacing="$1">
                      <Text as="span" size="sm">
                        {props.locale.get("SETTING_USE_RECOMMENDED_WINE")}
                      </Text>
                      <Text as="span" size="xs" color="$neutral11">
                        {wine.versions()}
                      </Text>
                      <Show when={wine.switchesGlobal()}>
                        <Text as="span" size="xs" color="$neutral11">
                          {props.locale.get(
                            "SETTING_RECOMMENDED_WINE_SWITCHES_GLOBAL"
                          )}
                        </Text>
                      </Show>
                      <Show when={wine.disabled()}>
                        <Text as="span" size="xs" color="$neutral11">
                          {props.locale.get("SETTING_WINE_VERSION_UPDATE_BUSY")}
                        </Text>
                      </Show>
                    </VStack>
                  </Box>
                )}
              </Show>
            </VStack>
          )}
        </Show>
      </VStack>
    </AppModal>
  );
}
