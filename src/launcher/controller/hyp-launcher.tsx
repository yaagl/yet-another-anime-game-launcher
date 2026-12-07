import {
  sophonPredownloadPath,
  SOPHON_PREDOWNLOAD_ROOT_KEY,
  SOPHON_PREDOWNLOAD_TARGET_KEY,
} from "../../integrations/sophon-settings";
import { removeExternalSophonPredownload } from "@download/sophon-predownload";
import {
  SophonInstallModal,
  type InstallRecommendations,
} from "../../modals/sophon-install-modal";
import type { SophonInstallSelection } from "../../integrations/sophon-install-options";
import { resolvePredownloadVisibility } from "../model/predownload-visibility";
import {
  createGlobalSettings,
  GAME_SETTINGS_WINE_TAB,
  GLOBAL_SETTINGS_TAB,
} from "@settings";
import { createConfigStore } from "@config";
import {
  applyRecommendedGameSettings,
  getRecommendedGameSettings,
} from "@settings/recommended-settings";
import { TaskFailedError } from "@tasks/task-program";
import { isAuthorizationCancelledError } from "../../runtime/authorization";
import { isConnectionError } from "../../services/connection-error";
import { InitialWineSetupModal } from "../../modals/initial-wine-setup-modal";
import { WineMissingModal } from "../../modals/wine-missing-modal";
import {
  isSharedWineInitialized,
  listInstalledWineDistributions,
  planWineRecovery,
} from "@wine/recovery";
import { applyRecommendedWineProgram } from "@wine/recommended-settings-program";
import { Locale } from "@locale";
import { downloadManagerText } from "../../locale/download-manager";
import { hopeTaskNotifier } from "@tasks/task-notifications";
import { exec2, getKeyOrDefault, setKey } from "@runtime";
import { log } from "@logging/logger";
import {
  fileOrDirExists,
  openDir,
  readDirectory,
  removeDirectory,
  removeFile,
} from "@platform/neutralino";
import {
  getWineDistributions,
  isWineDistroInstalled,
  resolveRecommendedWineDistro,
  type Wine,
  type WineDistribution,
} from "@wine";
import { AUTO_WINE_TAG, SHARED_WINE_TAG } from "@wine/multi-game";
import { join } from "path-browserify";
import {
  notificationService,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from "@hope-ui/solid";
import {
  batch,
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import type { JSX } from "solid-js";
import { createGameInstallationDirectorySanitizer } from "@services/game-installation";
import { getDirectorySize } from "@services/directory-size";
import { createGameUninstallDialog } from "../../modals/game-uninstall-modal";
import { GAME_BANNER_URLS } from "../data/game-assets";
import {
  parseBackgroundPersistedState,
  resolveBackgroundImage,
  resolveBackgroundTheme,
  resolveBackgroundVideo,
  resolveInitialIndex,
} from "../model/background-switcher";
import { GameIcon } from "../components/game-icon";
import { GameLibraryView, GameLibraryItem } from "../views/game-library";
import { MhyClientView } from "../views/clients/mhy";
import settingsIcon from "../../assets/icons/settings.svg";
import userIcon from "../../assets/icons/user.svg";
import { AppModal } from "../../components/app-modal";
import { GlobalModals } from "../../modals/global-modal-host";
import type { GlobalModalRoute } from "../../modals/global-modal-host";
import { getThemeColorHex, getContrastText } from "@settings/theme/color";
import { createConcurrentTaskQueueState, GLOBAL_TASK_KEY } from "./task-queue";
import { openLogWindow } from "../../logging/log-window-host";
import {
  cancelControlledDownload,
  DownloadControlState,
  getDownloadControlState,
  hasActiveDownloads,
  isDownloadCancelledError,
  isDownloadFailedError,
  pauseControlledDownload,
  resumeControlledDownload,
  subscribeDownloadControl,
} from "@download/control";
import { reloadConfig, setGlobalTaskActive } from "@download/stream-scheduler";
import {
  type DownloadTaskSnapshot,
  getDownloadTasks,
  subscribeDownloadTasks,
} from "@download/task-registry";
import { DownloadManager } from "../views/download-manager";
import { GameUpdatePromptModal } from "../../modals/game-update-prompt-modal";
import { GameCrashModal } from "../../modals/game-crash-modal";
import {
  LaunchErrorModal,
  RuntimeReplacementErrorModal,
} from "../../modals/runtime-replacement-error-modal";
import {
  GameAlreadyRunningModal,
  RuntimeReplacementPromptModal,
} from "../../modals/launch-decision-modal";
import { isDownloadServiceAvailable } from "@download/service-status";
import cloudDownloadIcon from "../../assets/icons/cloud-download.svg";
import cloudCheckIcon from "../../assets/icons/cloud-check.svg";
import { humanFileSize } from "../../runtime/format";
import {
  fileProgressLabel,
  presentTaskStatus,
} from "../../tasks/status-presentation";
import { getProgressPanelVisibility } from "../model/progress-panel-visibility";
import {
  clearGameInstallationState,
  createGameLaunchProgram,
  formatGameTaskTitle,
  gameDownloadTaskMetadata,
  gameProgram,
  gameRegionCode,
} from "./hyp-controller";
import {
  needsWinePrefixInitialization,
  usesSharedWine,
} from "./wine-prefix-guard";
import {
  isDownloadDependentAction,
  resolveIntegrityAction,
  resolvePrimaryLauncherAction,
} from "./action-policy";
import { resolveLaunchFailure } from "./launch-failure-policy";
import { pullAnalysisGameForChannel } from "@src/pull-analysis/games";
import { maintainHk4ePortraits } from "@src/pull-analysis/hk4e-portrait-cache";
import {
  PullAnalysisDialog,
  type PullArchiveStatus,
} from "@src/pull-analysis/panel";
import { PullAnalysisButton } from "@src/pull-analysis/launch-tools";
import { reportActionFailure } from "./action-failure";
import { forceStopThenLaunch } from "./force-stop-launch";
import type {
  HypGame,
  HypGameWineTaskRequest,
  HypLauncherOptions,
} from "./launcher-types";

export type {
  HypGame,
  HypGameWineOption,
  HypLauncherOptions,
} from "./launcher-types";

const BG_STORAGE_KEY = "hyp_bg";
const BG_TRANSITION_MS = 600;
// A background clip is decorative: give it a bounded number of fresh attempts
// before falling back to the still artwork, otherwise a single dropped load
// leaves the layer permanently blank.
const BG_VIDEO_RETRY_LIMIT = 2;
const BG_VIDEO_WATCHDOG_MS = 8000;
const BG_VIDEO_RETRY_DELAY_MS = 1200;
// WebKit can leave a looping clip parked on its last frame, so the playback
// clock is polled instead of trusting the element's own loop/ended handling.
const BG_VIDEO_MONITOR_MS = 1000;
// The stall watchdog needs two polls to fire, which leaves the tail frame on
// screen for ~2s every loop. Rewinding this close to the end hides the seam.
const BG_VIDEO_WRAP_MARGIN_S = 0.15;
const LIBRARY_TRANSITION_MS = 360;
const PREDOWNLOAD_STAGING_DIRECTORIES = [".ariatmp", ".tmp"];

async function removeDirectoryRecursively(path: string): Promise<void> {
  for (const entry of await readDirectory(path)) {
    const child = join(path, entry.entry);
    if (entry.type === "DIRECTORY") await removeDirectoryRecursively(child);
    else await removeFile(child);
  }
  await removeDirectory(path);
}

type ProgressSummaryData = {
  title: string;
  speed?: string;
  progress?: number;
  progressMode?: "determinate" | "indeterminate";
  fileProgress?: string;
  detail?: string;
};

type ProgressPanelData = ProgressSummaryData & {
  file?: string;
  downloaded?: string;
  total?: string;
  fileIndex?: string;
  fileCount?: string;
  showFileRow: boolean;
  showFileIndex: boolean;
  showDownloadedRow: boolean;
  showSpeedRow: boolean;
  canCancel: boolean;
  cancelDisabled: boolean;
  namespace?: string;
};

function roundedProgress(progress = 0) {
  return Math.round(Math.min(100, Math.max(0, progress)));
}

function LauncherProgressBar(props: { panel: ProgressSummaryData }) {
  const determinate = () => props.panel.progressMode === "determinate";
  const percent = () => roundedProgress(props.panel.progress);
  return (
    <Show when={props.panel.progressMode !== undefined}>
      <div
        class="hyp-download-progress"
        role="progressbar"
        aria-label={props.panel.title}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={determinate() ? percent() : undefined}
      >
        <div
          classList={{
            "hyp-download-progress-fill": true,
            indeterminate: !determinate(),
          }}
          style={{ width: determinate() ? `${percent()}%` : undefined }}
        />
      </div>
    </Show>
  );
}

function GameProgressSummary(props: {
  panel: ProgressSummaryData;
  locale: Locale;
  onViewDetails?: () => void;
}) {
  return (
    <div class="hyp-progress-div hyp-game-progress-summary">
      <div class="hyp-download-header">
        <span class="hyp-download-heading">
          <span class="hyp-download-title" title={props.panel.title}>
            {props.panel.title}
          </span>
          <Show when={props.panel.detail}>
            <span class="hyp-download-detail" title={props.panel.detail}>
              {props.panel.detail}
            </span>
          </Show>
        </span>
        <Show when={props.onViewDetails}>
          <button
            class="hyp-download-details-link"
            type="button"
            onClick={() => props.onViewDetails?.()}
          >
            {downloadManagerText(props.locale.currentLanguage).viewDetails}
          </button>
        </Show>
      </div>
      <LauncherProgressBar panel={props.panel} />
      <Show
        when={
          props.panel.progressMode === "determinate" ||
          props.panel.speed ||
          props.panel.fileProgress
        }
      >
        <div class="hyp-download-summary-metrics">
          <span>{props.panel.fileProgress}</span>
          <span>
            <Show when={props.panel.progressMode === "determinate"}>
              {roundedProgress(props.panel.progress)}%
            </Show>
            <Show when={props.panel.speed}>
              {props.panel.fileProgress ||
              props.panel.progressMode === "determinate"
                ? ` · ${props.panel.speed}`
                : props.panel.speed}
            </Show>
          </span>
        </div>
      </Show>
    </div>
  );
}

function ProgressPanel({
  panel,
  locale,
}: {
  panel: () => ProgressPanelData | null;
  locale: Locale;
}) {
  // Show guarantees this panel is only mounted while the memo is non-null;
  // reading through a memo keeps every update in place (no DOM recreation).
  const current = createMemo(() => panel()!);
  return (
    <div class="hyp-progress-div">
      <div class="hyp-download-header">
        <span class="hyp-download-title" title={current().title}>
          {current().title}
        </span>
        <Show when={current().canCancel}>
          <button
            class="hyp-download-cancel"
            aria-label={locale.get("CANCEL_DOWNLOAD")}
            data-tooltip={locale.get("CANCEL_DOWNLOAD")}
            disabled={current().cancelDisabled}
            onClick={() => {
              void cancelControlledDownload(current().namespace).catch(error =>
                reportActionFailure(locale, "CANCEL_DOWNLOAD", error)
              );
            }}
          >
            <span class="hyp-download-cancel-icon" aria-hidden="true" />
            <span class="hyp-download-cancel-label">
              {locale.get("SETTING_CANCEL")}
            </span>
          </button>
        </Show>
      </div>
      <LauncherProgressBar panel={current()} />
      <div class="hyp-download-rows">
        <Show when={current().showFileRow}>
          <div class="hyp-download-row">
            <span class="hyp-download-label">
              {locale.get("DOWNLOAD_FILE")}
            </span>
            <span class="hyp-download-value" title={current().file}>
              {current().file}
            </span>
          </div>
        </Show>
        <Show when={current().showFileIndex}>
          <div class="hyp-download-row">
            <span class="hyp-download-label">
              {locale.get("DOWNLOAD_FILE_INDEX")}
            </span>
            <span class="hyp-download-value">
              {current().fileIndex}/{current().fileCount}
            </span>
          </div>
        </Show>
        <Show when={current().showDownloadedRow}>
          <div class="hyp-download-row">
            <span class="hyp-download-label">{locale.get("DOWNLOADED")}</span>
            <span class="hyp-download-value">
              {current().downloaded}/{current().total}
            </span>
          </div>
        </Show>
        <Show when={current().showSpeedRow}>
          <div class="hyp-download-row">
            <span class="hyp-download-label">
              {locale.get("DOWNLOAD_SPEED")}
            </span>
            <span class="hyp-download-value">{current().speed}</span>
          </div>
        </Show>
      </div>
    </div>
  );
}

export async function createHypLauncher({
  games,
  showLibrary,
  wine,
  wineDistroId,
  wineInstalled,
  locale,
  aria2,
  onCheckUpdate,
  onGameRunningChange,
  gameCloseHandler,
  onResetWineEnv,
  initializeWine,
  downloadWineDistro,
  enableWineDistro,
  uninstallWineDistro,
  actionDisabledRef,
  gameWineTaskDispatcher,
}: HypLauncherOptions) {
  const baseWine = wine;

  const [activeWineDistroId, setActiveWineDistroId] =
    createSignal(wineDistroId);

  let requestWineDistroEnable = (
    _distro: WineDistribution,
    _onDone: (distro: WineDistribution) => void
  ): void => undefined;
  let requestWineDistroDownload = (
    _distro: WineDistribution,
    _onDone: (distro: WineDistribution) => void,
    _onProgress: (progress: number | undefined, phase?: "extracting") => void,
    _onFinished: () => void
  ): void => undefined;
  let requestWineDistroUninstall = (
    _distro: WineDistribution,
    _onDone: (distro: WineDistribution) => void
  ): void => undefined;
  let markWineDistroEnabled = (_distro: WineDistribution): void => undefined;
  function notifyWineDistroInitialized(distro: WineDistribution) {
    setActiveWineDistroId(distro.id);
    markWineDistroEnabled(distro);
  }
  let _actionDisabled = () => false;
  let _launcherDataBusy = () => true;

  const anyInstalled = games.some(
    game => game.client.installState() === "INSTALLED"
  );
  const firstInstalledIndex = games.findIndex(
    game => game.client.installState() === "INSTALLED"
  );
  const lastView = showLibrary
    ? await getKeyOrDefault("hyp_last_view", "")
    : "";
  let initialSelectedGameIndex =
    showLibrary && firstInstalledIndex >= 0 ? firstInstalledIndex : 0;
  if (showLibrary && anyInstalled && lastView && lastView !== "library") {
    const persistedIndex = games.findIndex(
      game => game.id === lastView && game.client.installState() === "INSTALLED"
    );
    if (persistedIndex >= 0) {
      initialSelectedGameIndex = persistedIndex;
    }
  }
  const [selectedGameIndex, setSelectedGameIndex] = createSignal(
    initialSelectedGameIndex
  );

  // Global (launcher-wide) settings: General / Wine / Licenses. Wine
  // environment install/uninstall/reset and launcher-level preferences live
  // here and are shared by every game.
  const { UI: GlobalConfigurationUI, disableVideoBackground } =
    await createGlobalSettings({
      wine: baseWine,
      wineDistroId,
      wineInstalled,
      locale,
      actionDisabled: () => _actionDisabled(),
      launcherDataBusy: () => _launcherDataBusy(),
      gameDirectories: () => games.map(game => game.client.installDir()),
      onEnableWineDistro: (distro, onDone) =>
        requestWineDistroEnable(distro, onDone),
      onDownloadWineDistro: (distro, onDone, onProgress, onFinished) =>
        requestWineDistroDownload(distro, onDone, onProgress, onFinished),
      onUninstallWineDistro: (distro, onDone) =>
        requestWineDistroUninstall(distro, onDone),
      onWineDistroInitialized: onDone => {
        markWineDistroEnabled = onDone;
      },
      wineDistroUsages: () =>
        games.flatMap(game => {
          const distroId = game.wineTag?.();
          return distroId ? [{ distroId, label: game.title }] : [];
        }),
      onResetWineEnv,
      modalTitle: () => locale.get("SETTING_GLOBAL"),
    });

  const { selectPath } = await createGameInstallationDirectorySanitizer({
    openFolderDialog: async () =>
      await openDir(locale.get("SELECT_INSTALLATION_DIR")),
    locale,
  });

  // Debug mode opens the independent log window on the game tab. The window
  // is its own process, so launcher modals and minimize do not cover it, and
  // it is closed with the launcher.

  const { UI: GameUninstallDialog, open: openGameUninstallDialog } =
    await createGameUninstallDialog({
      locale,
      gameInstallDir: () =>
        games[selectedGameIndex()]?.client.installDir() ?? "",
      onUninstall: async () => {
        const game = games[selectedGameIndex()];
        if (!game) return;
        await clearGameInstallationState(game);
      },
      storage: () => games[selectedGameIndex()]?.storage,
      actionDisabled: () => _actionDisabled(),
    });

  const initialThemeHex = await getThemeColorHex();
  const [themeHex, setThemeHex] = createSignal(initialThemeHex);
  const themeText = () => getContrastText(themeHex());
  async function refreshThemeColor() {
    setThemeHex(await getThemeColorHex());
  }

  // Load the persisted background selection per game. If the fetched
  // background set changed (ids no longer match), reset to the first one.
  const initialBgIndex: Record<string, number> = {};
  for (const game of games) {
    const currentIds = (game.client.uiContent.backgrounds ?? [])
      .map(bg => bg.id)
      .filter((id): id is string => typeof id === "string" && id.length > 0);
    const raw = await (game.storage?.getKeyOrDefault(BG_STORAGE_KEY, "") ??
      getKeyOrDefault(BG_STORAGE_KEY, ""));
    const stored = parseBackgroundPersistedState(raw);
    const index = resolveInitialIndex(stored, currentIds);
    initialBgIndex[game.id] = index;
    const storedIdsMatch =
      stored !== null &&
      stored.ids.length === currentIds.length &&
      stored.ids.every((id, i) => id === currentIds[i]);
    if (
      currentIds.length > 0 &&
      (!stored || stored.index !== index || !storedIdsMatch)
    ) {
      const value = JSON.stringify({ ids: currentIds, index });
      await (game.storage?.setKey(BG_STORAGE_KEY, value) ??
        setKey(BG_STORAGE_KEY, value));
    }
  }

  const externalPredownloadRoot = (game: HypGame) =>
    game.storage?.getKeyOrDefault(SOPHON_PREDOWNLOAD_ROOT_KEY, "") ??
    Promise.resolve("");

  async function externalPredownloadDirectory(game: HypGame) {
    return sophonPredownloadPath(
      await externalPredownloadRoot(game),
      game.client.installDir()
    );
  }

  async function predownloadDirectories(game: HypGame) {
    const paths = PREDOWNLOAD_STAGING_DIRECTORIES.map(directory =>
      join(game.client.installDir(), directory)
    );
    const external = await externalPredownloadDirectory(game);
    if (external) paths.push(external);
    return paths;
  }

  async function detectCompletedPredownload(
    game: HypGame,
    verifyStagingFiles = true
  ) {
    if (game.client.installState() !== "INSTALLED") return "";
    const targetVersion = game.client.predownloadVersion();
    if (!targetVersion || !game.client.installDir()) return "";

    const storage = game.storage;
    const marker = await (storage?.getKeyOrDefault(
      "predownloaded_all",
      "NOTFOUND"
    ) ?? getKeyOrDefault("predownloaded_all", "NOTFOUND"));
    if (marker !== "true" && marker !== targetVersion) return "";
    if (!verifyStagingFiles) return targetVersion;

    // Aria2 and Sophon keep completed pre-download payloads in these
    // installation-directory staging folders until the game update runs.
    for (const path of await predownloadDirectories(game)) {
      if (!(await fileOrDirExists(path))) continue;
      try {
        if ((await readDirectory(path)).length > 0) return targetVersion;
      } catch {
        // Ignore inaccessible staging directories and try the next one.
      }
    }
    return "";
  }

  const persistedPredownloads: Record<string, string> = {};
  for (const game of games) {
    const version = await detectCompletedPredownload(game);
    if (version) persistedPredownloads[game.id] = version;
  }

  return function HypLauncher() {
    const selectedGame = () => games[selectedGameIndex()];
    const pullGameFor = (game: HypGame) =>
      pullAnalysisGameForChannel(
        import.meta.env.YAAGL_CHANNEL_CLIENT ?? "hk4ecn",
        game.clientId
      );
    const pullGame = () => pullGameFor(selectedGame());
    const [pullsOpen, setPullsOpen] = createSignal(false);
    const [pullArchiveStatus, setPullArchiveStatus] =
      createSignal<PullArchiveStatus>("loading");
    const pullText = (zh: string, en: string) =>
      locale.currentLanguage.startsWith("zh") ? zh : en;
    const pullStatus = () => {
      const count = pullArchiveStatus();
      if (count === "loading")
        return pullText("读取本地记录…", "Reading local history…");
      if (count === "unavailable")
        return pullText("记录读取失败", "History unavailable");
      if (count === 0) return pullText("尚未导入记录", "No imported pulls");
      return pullText(`已导入 ${count} 抽`, `${count} pulls imported`);
    };

    const [installPrompt, setInstallPrompt] = createSignal<{
      game: HypGame;
      directory: string;
      purpose: "install" | "verify" | "relocate";
    }>();
    async function enqueueInstall(
      game: HypGame,
      directory: string,
      selection?: SophonInstallSelection,
      skipVerification?: boolean,
      recommendations?: InstallRecommendations,
      importVerification?: SophonInstallSelection
    ) {
      if (!ensureDownloadService()) return;
      await log(`Game installation requested: ${directory}`);
      const install = () =>
        taskQueue.enqueue({
          key: game.id,
          fn: gameProgram(aria2, baseWine, game, async function* () {
            if (recommendations?.launch) await applyLaunchPreset(game);
            yield* game.client.install(
              directory,
              selection,
              skipVerification,
              importVerification
            );
          }),
          name: "INSTALL",
          downloadTask: gameDownloadTaskMetadata(game, locale, "install"),
        });
      if (recommendations?.wine) {
        enqueueRecommendedWine(game, install);
      } else {
        install();
      }
    }
    const [initialWineSetup, setInitialWineSetup] = createSignal<{
      distributions: WineDistribution[];
    }>();
    // The selected Wine can disappear between sessions: system Wine gets
    // uninstalled, or a channel names a distribution the build no longer
    // ships. Rather than silently reinstalling something, point the user at
    // the Wine settings page, where versions are picked and downloaded.
    const [wineRecoveryChoice, setWineRecoveryChoice] = createSignal<string>();
    onMount(() => {
      if (wineInstalled()) return;
      void (async () => {
        const initialized = await isSharedWineInitialized(baseWine.prefix);
        const currentDistroId = initialized
          ? await getKeyOrDefault("wine_tag", wineDistroId)
          : wineDistroId;
        const installed = initialized
          ? await listInstalledWineDistributions()
          : [];
        const plan = planWineRecovery({
          wineReady: wineInstalled(),
          initialized,
          currentDistroId,
          installed,
        });
        if (plan.kind === "choose") {
          setWineRecoveryChoice(plan.missing);
        }
      })().catch(error => log(`Wine recovery check failed: ${String(error)}`));
    });
    onMount(() => {
      const hydrate = (game: HypGame) => {
        void game.client
          .hydrateUiContent?.()
          .catch(error =>
            log(
              `[hyp-connect] deferred UI hydration failed for ${
                game.id
              }: ${String(error)}`
            )
          );
      };
      const hydrateInBackground = () => {
        hydrate(selectedGame());
        games.filter(game => game !== selectedGame()).forEach(hydrate);
        if (pullGame() === "hk4e") void maintainHk4ePortraits();
      };
      const usesIdleCallback = "requestIdleCallback" in window;
      const scheduled = usesIdleCallback
        ? window.requestIdleCallback(hydrateInBackground, { timeout: 2000 })
        : window.setTimeout(hydrateInBackground, 150);
      onCleanup(() => {
        if (usesIdleCallback) window.cancelIdleCallback(scheduled as number);
        else window.clearTimeout(scheduled as number);
      });
    });
    const initialLibraryOpen =
      showLibrary && (!anyInstalled || lastView === "library");
    const [libraryOpen, setLibraryOpen] = createSignal(initialLibraryOpen);
    const [libraryMounted, setLibraryMounted] =
      createSignal(initialLibraryOpen);
    const [libraryClosing, setLibraryClosing] = createSignal(false);
    let libraryCloseTimer: ReturnType<typeof setTimeout> | undefined;

    onCleanup(() => {
      if (libraryCloseTimer) clearTimeout(libraryCloseTimer);
    });

    function openLibrary() {
      if (libraryCloseTimer) {
        clearTimeout(libraryCloseTimer);
        libraryCloseTimer = undefined;
      }
      setLibraryClosing(false);
      setLibraryMounted(true);
      setLibraryOpen(true);
    }

    function closeLibrary() {
      if (!libraryOpen() && !libraryMounted()) return;
      if (libraryCloseTimer) clearTimeout(libraryCloseTimer);
      setLibraryOpen(false);
      setLibraryClosing(true);
      setLibraryMounted(true);
      libraryCloseTimer = setTimeout(() => {
        libraryCloseTimer = undefined;
        setLibraryMounted(false);
        setLibraryClosing(false);
      }, LIBRARY_TRANSITION_MS);
    }

    function toggleLibrary() {
      if (libraryOpen()) closeLibrary();
      else openLibrary();
    }

    const libraryItems = () =>
      games.map(
        game =>
          ({
            id: game.id,
            title: game.title,
            iconUrl:
              game.iconImage ||
              game.client.uiContent.iconImage ||
              game.fallbackIcon,
            bannerUrl: game.bannerImage ?? GAME_BANNER_URLS[game.id] ?? "",
            serverLabel: game.serverLabel,
            installed: game.client.installState() === "INSTALLED",
            channel: game.id,
            channelName:
              game.client.uiContent.channelName || game.id.toUpperCase(),
          } satisfies GameLibraryItem)
      );
    const [nativeSettingsGame, setNativeSettingsGame] = createSignal<HypGame>();
    const [nativeSettingsOpen, setNativeSettingsOpen] = createSignal(false);
    const [nativeSettingsInitialTab, setNativeSettingsInitialTab] =
      createSignal(0);
    let nativeSettingsCloseTimer: ReturnType<typeof setTimeout> | undefined;
    onCleanup(() => {
      if (nativeSettingsCloseTimer) clearTimeout(nativeSettingsCloseTimer);
    });

    // Download manager: rail button badge keeps the active download count in
    // sync with the shared queue, and persisted speed-limit / concurrency
    // settings are applied at startup.
    const [downloadManagerOpen, setDownloadManagerOpen] = createSignal(false);
    const [downloadManagerTaskId, setDownloadManagerTaskId] =
      createSignal<string>();
    const [downloadTasks, setDownloadTasks] = createSignal(getDownloadTasks());
    const activeDownloadCount = createMemo(() => downloadTasks().length);
    const isDownloading = createMemo(() =>
      downloadTasks().some(
        task =>
          task.status === "active" &&
          task.transferring &&
          task.phaseKind !== "verifying"
      )
    );
    const selectedGameDownloadTaskId = createMemo(() => {
      const game = selectedGame();
      const key = game.namespace ?? game.id;
      const matching = downloadTasks().filter(task => task.key === key);
      return (matching.find(task => task.status === "active") ?? matching[0])
        ?.id;
    });
    onCleanup(subscribeDownloadTasks(setDownloadTasks));

    function openDownloadManager(taskId?: string) {
      setDownloadManagerTaskId(taskId);
      setDownloadManagerOpen(true);
    }

    void reloadConfig();
    const [globalModalRoute, setGlobalModalRoute] =
      createSignal<GlobalModalRoute | null>(null);
    const [globalSettingsInitialTab, setGlobalSettingsInitialTab] =
      createSignal(0);
    const [wineLaunchIssue, setWineLaunchIssue] = createSignal<{
      game: HypGame;
      requiredBackends?: string;
    }>();
    const [missingGameExecutableGame, setMissingGameExecutableGame] =
      createSignal<HypGame>();
    const [winePrefixNeedsInit, setWinePrefixNeedsInit] =
      createSignal<HypGame>();
    const aboutChannelCode = () => {
      const region = gameRegionCode(selectedGame(), locale);
      return region === "UNI" ? "Uni" : region || "OS";
    };
    const [updatePromptGame, setUpdatePromptGame] = createSignal<HypGame>();
    const [videoLoaded, setVideoLoaded] = createSignal(false);
    const [bgIndex, setBgIndex] =
      createSignal<Record<string, number>>(initialBgIndex);
    const [bgTransition, setBgTransition] = createSignal<{
      gameId: string;
      to: number;
    } | null>(null);
    let baseVideoRef: HTMLVideoElement | undefined;
    let bgTransitionTimer: ReturnType<typeof setTimeout> | undefined;
    let bgVideoWatchdog: ReturnType<typeof setTimeout> | undefined;
    let bgVideoAttempts = 0;
    let bgVideoPlayLogged = false;
    function clearBgVideoWatchdog() {
      if (bgVideoWatchdog) {
        clearTimeout(bgVideoWatchdog);
        bgVideoWatchdog = undefined;
      }
    }
    function playBgVideo(el: HTMLVideoElement) {
      void el.play().catch(error => {
        if (bgVideoPlayLogged) return;
        bgVideoPlayLogged = true;
        log(`[bg-video] play() rejected: ${String(error)}`);
      });
    }
    function markBgVideoReady(el: HTMLVideoElement) {
      clearBgVideoWatchdog();
      bgVideoAttempts = 0;
      bgVideoPlayLogged = false;
      // Autoplay can be refused while the window is still hidden; retry the
      // playback itself rather than leaving a paused first frame on screen.
      if (el.paused) playBgVideo(el);
      // Reveal on the first frame that actually reaches the canvas.
      paintBgCanvas();
    }
    function retryBgVideo(el: HTMLVideoElement, reason: string) {
      if (bgVideoAttempts >= BG_VIDEO_RETRY_LIMIT) {
        log(
          `[bg-video] ${reason}; giving up after ${bgVideoAttempts} attempts, keeping still artwork: ${
            el.currentSrc || el.src
          }`
        );
        return;
      }
      bgVideoAttempts += 1;
      log(
        `[bg-video] ${reason}; retry ${bgVideoAttempts}/${BG_VIDEO_RETRY_LIMIT} (readyState=${
          el.readyState
        }, networkState=${el.networkState}): ${el.currentSrc || el.src}`
      );
      clearBgVideoWatchdog();
      bgVideoWatchdog = setTimeout(() => {
        bgVideoWatchdog = undefined;
        if (baseVideoRef !== el || !el.isConnected) return;
        try {
          el.load();
        } catch {
          // Reloading a detached element throws; the next src change resets.
        }
        void el.play().catch(() => undefined);
        armBgVideoWatchdog(el);
      }, BG_VIDEO_RETRY_DELAY_MS);
    }
    function armBgVideoWatchdog(el: HTMLVideoElement) {
      clearBgVideoWatchdog();
      bgVideoWatchdog = setTimeout(() => {
        bgVideoWatchdog = undefined;
        if (baseVideoRef !== el || !el.isConnected) return;
        // HAVE_CURRENT_DATA means a frame reached the compositor already.
        if (el.readyState >= 2) return;
        retryBgVideo(el, "clip never became ready");
      }, BG_VIDEO_WATCHDOG_MS);
    }
    // WebKit parks a looping WebM on its final frame the second time around:
    // `paused` stays false and `ended` never fires, so `loop` alone leaves a
    // frozen frame on screen. It also suspends media for occluded windows.
    // Watch the clock and restart the clip ourselves.
    let bgVideoClock = -1;
    let bgVideoStalls = 0;
    let bgVideoStallLogged = false;
    const bgVideoMonitor = setInterval(() => {
      const el = baseVideoRef;
      if (!el || !el.isConnected) {
        bgVideoClock = -1;
        bgVideoStalls = 0;
        return;
      }
      if (el.readyState < 2) return;
      if (el.paused) {
        playBgVideo(el);
        return;
      }
      if (el.currentTime !== bgVideoClock) {
        bgVideoClock = el.currentTime;
        bgVideoStalls = 0;
        bgVideoStallLogged = false;
        return;
      }
      bgVideoStalls += 1;
      if (bgVideoStalls < 2) return;
      // A hidden page is deliberately suspended; visibilitychange resumes it.
      if (typeof document !== "undefined" && document.hidden) return;
      bgVideoStalls = 0;
      const duration = el.duration;
      const nearEnd =
        Number.isFinite(duration) && duration - el.currentTime < 0.5;
      if (!bgVideoStallLogged) {
        bgVideoStallLogged = true;
        log(
          `[bg-video] playback stalled at ${el.currentTime.toFixed(2)}s/${
            Number.isFinite(duration) ? duration.toFixed(2) : "?"
          }s; restarting`
        );
      }
      if (nearEnd) el.currentTime = 0;
      playBgVideo(el);
    }, BG_VIDEO_MONITOR_MS);
    // A WKWebView window can decode the clip and advance its clock without ever
    // presenting a frame (seen with VP9/WebM on macOS 27: readyState 4,
    // requestVideoFrameCallback firing, nothing painted). The element's own
    // media layer is what stops updating; drawImage() still pulls fresh pixels
    // straight from the decoder, so the clip is blitted onto a canvas and the
    // canvas is what the user actually sees.
    let baseVideoCanvasRef: HTMLCanvasElement | undefined;
    let bgCanvasPaint: number | undefined;
    let bgCanvasLastTime = -1;
    function paintBgCanvas() {
      const video = baseVideoRef;
      const canvas = baseVideoCanvasRef;
      if (!video || !canvas) return;
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight)
        return;
      const context = canvas.getContext("2d");
      if (!context) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      // Mirror object-fit: cover.
      const scale = Math.max(
        width / video.videoWidth,
        height / video.videoHeight
      );
      const sourceWidth = width / scale;
      const sourceHeight = height / scale;
      // Safe without a guard: a detached or not-yet-decoded element is already
      // filtered out above, which is the only way this throws.
      context.drawImage(
        video,
        (video.videoWidth - sourceWidth) / 2,
        (video.videoHeight - sourceHeight) / 2,
        sourceWidth,
        sourceHeight,
        0,
        0,
        width,
        height
      );
      if (!videoLoaded()) setVideoLoaded(true);
    }
    // `loop` alone parks the clip on its final frame here, and the stall
    // watchdog needs two polls to notice — 2s of frozen background per cycle.
    // Rewind before the tail so the seam never shows.
    function wrapBgVideo(video: HTMLVideoElement) {
      if (video.paused || video.readyState < 2) return;
      const duration = video.duration;
      if (
        !Number.isFinite(duration) ||
        duration <= BG_VIDEO_WRAP_MARGIN_S ||
        duration - video.currentTime >= BG_VIDEO_WRAP_MARGIN_S
      )
        return;
      video.currentTime = 0;
    }
    function bgCanvasLoop() {
      bgCanvasPaint = requestAnimationFrame(bgCanvasLoop);
      if (document.hidden) return;
      const video = baseVideoRef;
      if (!video) return;
      wrapBgVideo(video);
      if (video.currentTime === bgCanvasLastTime) return;
      bgCanvasLastTime = video.currentTime;
      paintBgCanvas();
    }
    // WebKit suspends media for a hidden page, and this window starts hidden
    // until the shell shows it. Re-arm playback whenever it comes back.
    function resumeBgVideoOnVisibility() {
      if (typeof document === "undefined" || document.hidden) return;
      const el = baseVideoRef;
      if (!el || !el.isConnected) return;
      if (el.paused) void el.play().catch(() => undefined);
      if (el.readyState < 2 && !bgVideoWatchdog) armBgVideoWatchdog(el);
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", resumeBgVideoOnVisibility);
    }
    onMount(() => {
      bgCanvasPaint = requestAnimationFrame(bgCanvasLoop);
    });
    onCleanup(() => {
      if (bgTransitionTimer) clearTimeout(bgTransitionTimer);
      clearBgVideoWatchdog();
      clearInterval(bgVideoMonitor);
      if (bgCanvasPaint !== undefined) cancelAnimationFrame(bgCanvasPaint);
      if (typeof document !== "undefined") {
        document.removeEventListener(
          "visibilitychange",
          resumeBgVideoOnVisibility
        );
      }
    });
    const currentBackgrounds = () =>
      selectedGame().client.uiContent.backgrounds ?? [];
    const currentBgIndex = () => {
      const list = currentBackgrounds();
      if (list.length === 0) return 0;
      return Math.min(bgIndex()[selectedGame().id] ?? 0, list.length - 1);
    };
    const currentBg = () => currentBackgrounds()[currentBgIndex()];
    const currentBgImage = () =>
      resolveBackgroundImage(
        currentBg(),
        selectedGame().client.uiContent.background
      );
    const currentBgVideo = createMemo(() =>
      resolveBackgroundVideo(
        currentBg(),
        selectedGame().client.uiContent.background_video,
        disableVideoBackground()
      )
    );
    const currentBgTheme = () =>
      resolveBackgroundTheme(
        currentBg(),
        selectedGame().client.uiContent.background_theme
      );
    // The readiness flag belongs to one clip: a new source (or re-enabling the
    // setting) must start hidden and get its own readiness/retry cycle instead
    // of inheriting the previous verdict. Keying off the memo keeps unrelated
    // store updates from hiding an already playing clip.
    createEffect(
      on(
        currentBgVideo,
        () => {
          clearBgVideoWatchdog();
          bgVideoAttempts = 0;
          bgVideoPlayLogged = false;
          bgVideoClock = -1;
          bgVideoStalls = 0;
          bgVideoStallLogged = false;
          bgCanvasLastTime = -1;
          setVideoLoaded(false);
          const el = baseVideoRef;
          if (el && el.isConnected) armBgVideoWatchdog(el);
        },
        { defer: true }
      )
    );
    const transitionTarget = () => {
      const t = bgTransition();
      if (!t || t.gameId !== selectedGame().id) return undefined;
      return currentBackgrounds()[t.to];
    };
    async function persistBgIndex(game: HypGame, index: number) {
      const ids = (game.client.uiContent.backgrounds ?? [])
        .map(bg => bg.id)
        .filter((id): id is string => typeof id === "string" && id.length > 0);
      if (ids.length === 0) return;
      const value = JSON.stringify({ ids, index });
      await (game.storage?.setKey(BG_STORAGE_KEY, value) ??
        setKey(BG_STORAGE_KEY, value));
    }
    function switchBackground(game: HypGame, to: number) {
      const list = game.client.uiContent.backgrounds ?? [];
      if (list.length <= 1) return;
      if (to === currentBgIndex()) return;
      if (bgTransition()?.gameId === game.id && bgTransition()?.to === to)
        return;
      if (bgTransitionTimer) clearTimeout(bgTransitionTimer);
      setVideoLoaded(false);
      clearBgVideoWatchdog();
      bgVideoAttempts = 0;
      baseVideoRef?.pause();
      setBgTransition({ gameId: game.id, to });
      bgTransitionTimer = setTimeout(() => {
        bgTransitionTimer = undefined;
        batch(() => {
          setBgIndex(prev => ({ ...prev, [game.id]: to }));
          setBgTransition(null);
        });
        void baseVideoRef?.play().catch(() => undefined);
        void persistBgIndex(game, to);
      }, BG_TRANSITION_MS);
    }
    const [gameRunningByKey, setGameRunningByKey] = createSignal<
      Record<string, boolean>
    >({});
    const [gameLifecycleActiveByKey, setGameLifecycleActiveByKey] =
      createSignal<Record<string, boolean>>({});
    const [completedPredownloadByGame, setCompletedPredownloadByGame] =
      createSignal<Partial<Record<string, string>>>(persistedPredownloads);
    const predownloadVisibility = createMemo(() => {
      const game = selectedGame();
      return resolvePredownloadVisibility(
        completedPredownloadByGame()[game.id],
        game.client.showPredownloadPrompt(),
        game.client.installState() === "INSTALLED",
        game.client.predownloadVersion(),
        game.client.gameVersion?.() ?? ""
      );
    });
    const [predownloadSizeByGame, setPredownloadSizeByGame] = createSignal<
      Record<string, number | undefined>
    >({});
    const [crashedGame, setCrashedGame] = createSignal<HypGame>();
    const [runtimeReplacementError, setRuntimeReplacementError] = createSignal<{
      game: HypGame;
      details: string;
    }>();
    const [runtimeReplacementPrompt, setRuntimeReplacementPrompt] =
      createSignal<{
        game: HypGame;
        details: string;
      }>();
    const [alreadyRunningGame, setAlreadyRunningGame] = createSignal<{
      game: HypGame;
      executablePath: string;
    }>();
    const pendingCrashKeys = new Set<string>();
    let restoreNativeSettingsNamespace: (() => void) | undefined;
    const taskQueue = createConcurrentTaskQueueState({
      locale,
      onStateKey: (key, stateKey) => {
        if (key === GLOBAL_TASK_KEY) return;
        if (stateKey === "GAME_CRASHED") pendingCrashKeys.add(key);
        if (stateKey == null && pendingCrashKeys.delete(key)) {
          setCrashedGame(games.find(game => game.id === key));
        }
        const lifecycleActive =
          stateKey == "GAME_STARTING" ||
          stateKey == "GAME_RUNNING" ||
          stateKey == "GAME_CRASHED" ||
          stateKey == "REVERT_PATCHING";
        const processRunning = stateKey == "GAME_RUNNING";
        const processPrev = gameRunningByKey();
        const lifecyclePrev = gameLifecycleActiveByKey();
        if (processPrev[key] !== processRunning) {
          setGameRunningByKey({
            ...processPrev,
            [key]: processRunning,
          });
        }
        if (lifecyclePrev[key] !== lifecycleActive) {
          const next = {
            ...lifecyclePrev,
            [key]: lifecycleActive,
          };
          setGameLifecycleActiveByKey(next);
          onGameRunningChange?.(Object.values(next).some(Boolean));
        }
      },
      notifier: {
        ...hopeTaskNotifier,
        taskFailed: (taskLocale, taskName, error, taskKey) => {
          const resolution = resolveLaunchFailure(error, taskName);
          const game =
            resolution.kind !== "default" && taskKey
              ? games.find(candidate => candidate.id === taskKey)
              : undefined;
          if (!game) {
            hopeTaskNotifier.taskFailed(taskLocale, taskName, error);
            return;
          }
          switch (resolution.kind) {
            case "replacement-error":
              setRuntimeReplacementError({ game, details: resolution.details });
              return;
            case "replacement-prompt":
              setRuntimeReplacementPrompt({
                game,
                details: resolution.details,
              });
              return;
            case "replacement-skip": {
              notificationService.show({
                status: "warning",
                title: locale.currentLanguage.startsWith("zh")
                  ? "运行时替换已跳过"
                  : "Runtime replacement skipped",
                description: `${resolution.details}\n${
                  locale.currentLanguage.startsWith("zh")
                    ? "游戏将在跳过替换的情况下启动。"
                    : "The game will launch without the replacement."
                }`,
              });
              void startGameLaunch(game, {
                skipRuntimeReplacements: true,
              }).catch(startError =>
                reportActionFailure(locale, "LAUNCH", startError)
              );
              return;
            }
            case "already-running":
              setAlreadyRunningGame({
                game,
                executablePath: resolution.executablePath,
              });
              return;
            default:
              break;
          }
          hopeTaskNotifier.taskFailed(taskLocale, taskName, error);
        },
      },
    });

    if (gameWineTaskDispatcher) {
      gameWineTaskDispatcher.current = (request: HypGameWineTaskRequest) => {
        taskQueue.enqueue({
          // Prefix changes must not race this game's own launch/update tasks,
          // but other games and their downloads keep running on other keys.
          key: request.gameId,
          fn: async function* () {
            yield ["setStateText", "INIT_ENVIRONMENT"];
            yield* request.fn();
          },
          name: "INIT_ENVIRONMENT",
          downloadTask: {
            title: request.title,
            progressTitle: locale.format("DOWNLOAD_TASK_IN_PROGRESS", [
              locale.get("DOWNLOAD_TASK_ACTION_ENVIRONMENT"),
            ]),
            key: request.downloadKey,
            showImmediately: true,
          },
        });
      };
    }

    if (gameCloseHandler) {
      gameCloseHandler.current = async () => {
        const lifecycleKeys = Object.entries(gameLifecycleActiveByKey())
          .filter(([, active]) => active)
          .map(([key]) => key);
        const processKeys = Object.entries(gameRunningByKey())
          .filter(([, running]) => running)
          .map(([key]) => key);
        const startupKeys = lifecycleKeys.filter(
          key => taskQueue.getState(key).statusArgs()?.key === "GAME_STARTING"
        );
        const winesToStop = new Set<Wine>();
        for (const key of new Set([...processKeys, ...startupKeys])) {
          const game = games.find(candidate => candidate.id === key);
          if (game) winesToStop.add(game.wineRef?.current ?? baseWine);
        }
        await Promise.all(
          [...winesToStop].map(wineToStop => wineToStop.killAll())
        );
        await Promise.all(lifecycleKeys.map(key => taskQueue.waitForIdle(key)));
      };
    }
    const selectedGameTaskState = createMemo(() =>
      taskQueue.getState(selectedGame().id)
    );
    // Prefer the selected game's task, but fall back to the launcher-wide
    // (global) task so downloads like the Wine environment still surface
    // their progress in the action area.
    const activeTaskState = createMemo(() => {
      const gameState = taskQueue.getState(selectedGame().id);
      if (gameState.busy()) return gameState;
      return taskQueue.getState(GLOBAL_TASK_KEY);
    });
    // Download-status args for the progress panel. Both the selected game's
    // task state and the launcher-global state are read unconditionally so the
    // panel updates the moment a download progress message arrives, instead of
    // waiting for the active-task memo to flip state objects.
    // Reactive snapshot of the unified progress panel. All signals are read
    // here (inside a memo) rather than in the Show child, which SolidJS runs
    // inside untrack and therefore never re-runs while the download is in
    // progress. Reading them here lets the panel update as progress arrives.
    const gameForDownloadTask = (task: DownloadTaskSnapshot) =>
      games.find(game => (game.namespace ?? game.id) === task.key);

    const downloadControlKey = (game: HypGame) => game.namespace ?? "";
    const [downloadControlByKey, setDownloadControlByKey] = createSignal<
      Record<string, DownloadControlState>
    >(
      Object.fromEntries(
        games.map(game => [
          downloadControlKey(game),
          getDownloadControlState(game.namespace),
        ])
      )
    );
    games.forEach(game => {
      onCleanup(
        subscribeDownloadControl(
          state =>
            setDownloadControlByKey(prev => ({
              ...prev,
              [downloadControlKey(game)]: state,
            })),
          game.namespace
        )
      );
    });
    const [globalDownloadControl, setGlobalDownloadControl] =
      createSignal<DownloadControlState>(getDownloadControlState());
    onCleanup(
      subscribeDownloadControl(state => setGlobalDownloadControl(state))
    );
    // Downloads always run inside a per-game task, so `busy()` is enough to
    // keep a not-yet-installed game visible. Reading `downloadControlByKey`
    // here instead would re-create the sidebar list on every aria2 poll tick.
    const sidebarGames = () =>
      showLibrary
        ? games
            .map((game, index) => ({ game, index }))
            .filter(
              ({ game }) =>
                game.client.installState() === "INSTALLED" ||
                taskQueue.getState(game.id).busy()
            )
        : games.map((game, index) => ({ game, index }));
    const selectedDownloadControl = () => {
      const key = downloadControlKey(selectedGame());
      return (
        downloadControlByKey()[key] ??
        getDownloadControlState(selectedGame().namespace)
      );
    };
    const anyGameRunning = () =>
      Object.values(gameRunningByKey()).some(Boolean);
    const selectedGameRunning = () =>
      Boolean(gameRunningByKey()[selectedGame().id]);
    // Kill every Wine process attached to the selected game's prefix. For
    // multi-game channels each game runs in its own per-game Wine, so we
    // target that prefix; single-game channels use the launcher-wide Wine.
    // The launch task is blocked on the game process, so once the prefix is
    // torn down it resumes, reverts patches, and the running state clears.
    async function forceQuitSelectedGame() {
      const game = selectedGame();
      try {
        await log(`Force quit requested: ${game.id}`);
        const target = game.wineRef ? game.wineRef.current : wine;
        await target.killAll();
        await log(`Force quit complete: ${game.id}`);
      } catch (e) {
        await log(`Force quit failed for ${game.id}: ${String(e)}`);
      }
    }
    function openLogs() {
      void openLogWindow("launcher").catch(error => {
        notificationService.show({
          status: "warning",
          title: locale.get("LOG_VIEWER_OPEN_FAILED"),
          description: String(error),
        });
      });
    }
    function actionDisabled() {
      // A launcher-global task (e.g. Wine environment init) takes priority:
      // while it runs, the primary button stays disabled even if a per-game
      // download was paused by the priority mechanism.
      if (taskQueue.getState(GLOBAL_TASK_KEY).busy()) return true;
      const download = selectedDownloadControl();
      if (download.active) {
        if (download.actionPending) return true;
        if (download.pauseRequested || download.paused) {
          return !download.canResume;
        }
        // The pre-download integrity scan doesn't transfer any data yet, so
        // pausing it is meaningless; keep the pause button disabled until the
        // actual download phase begins.
        if (selectedGameTaskState().statusArgs()?.key === "SCANNING_FILES") {
          return true;
        }
        return !download.canPause;
      }
      return selectedGameTaskState().busy() || anyGameRunning();
    }

    if (actionDisabledRef) {
      actionDisabledRef.current = actionDisabled;
    }
    _actionDisabled = actionDisabled;

    // Reactive snapshot of the selected game's progress panel. Reads the
    // selected game's task signals directly (the global task now has its own
    // dedicated panel) so the panel updates as progress arrives.
    const activeProgressPanel = createMemo<ProgressSummaryData | null>(() => {
      const taskState = taskQueue.getState(selectedGame().id);
      const download = selectedDownloadControl();
      if (selectedGameRunning() || (!taskState.busy() && !download.active)) {
        return null;
      }
      const args = taskState.statusArgs();
      const taskStatusText = taskState.statusText();
      // A task is not ready to render a progress panel until it has emitted
      // an actual status. INSTALL_DONE is a terminal marker, not a progress
      // state, so it must not create a transient title-only panel.
      if (args?.key === "INSTALL_DONE" || (!args && !taskStatusText)) {
        return null;
      }
      const isEnvSpeed = args?.key === "DOWNLOADING_ENVIRONMENT_SPEED";
      const isDownloadStatus =
        args?.key === "DOWNLOADING_FILE_PROGRESS" || isEnvSpeed;
      const isEnvironmentDownload =
        args?.key === "DOWNLOADING_ENVIRONMENT" || isEnvSpeed;
      const isEnvironmentExtract =
        args?.key === "EXTRACT_ENVIRONMENT" ||
        args?.key === "DECOMPRESS_FILE_PROGRESS";
      const isEnvironmentConfiguring = args?.key === "CONFIGURING_ENVIRONMENT";
      const isWineDownload =
        isEnvironmentDownload &&
        selectedGame().wineTag?.() !== undefined &&
        selectedGame().wineTag?.() !== SHARED_WINE_TAG;
      const isGameRunning =
        args?.key === "GAME_RUNNING" || args?.key === "GAME_STARTING";
      const isLaunchPhase = taskStatusText.startsWith("启动阶段");
      const isRestorePhase =
        args?.key === "REVERT_PATCHING" ||
        taskStatusText.startsWith("还原阶段");
      const presented = presentTaskStatus(args?.key, args?.args);
      const countedFileWork =
        presented?.titleKey === "CHECKING_GAME_INTEGRITY" ||
        presented?.titleKey === "CHECKING_EXISTING_FILES" ||
        presented?.titleKey === "REPAIRING_FILES" ||
        presented?.titleKey === "PATCHING" ||
        presented?.titleKey === "REVERT_PATCHING";
      const progressTitle = downloadTasks().find(
        task => task.key === (selectedGame().namespace ?? selectedGame().id)
      )?.progressTitle;
      const title = progressTitle
        ? progressTitle
        : download.paused
        ? locale.get("DOWNLOAD_STATUS_PAUSED")
        : presented
        ? locale.get(presented.titleKey)
        : taskStatusText;
      const speed =
        download.paused || !isDownloadStatus
          ? undefined
          : args?.args[isEnvSpeed ? 0 : 1];
      const progressMode: ProgressSummaryData["progressMode"] =
        isEnvironmentExtract || isEnvironmentConfiguring
          ? "indeterminate"
          : isEnvironmentDownload
          ? isWineDownload
            ? "determinate"
            : "indeterminate"
          : isGameRunning
          ? "indeterminate"
          : countedFileWork
          ? (presented?.count ?? 0) > 0 || taskState.progress() > 0
            ? "determinate"
            : "indeterminate"
          : isDownloadStatus ||
            isLaunchPhase ||
            isRestorePhase ||
            taskState.progress() > 0
          ? "determinate"
          : undefined;
      return {
        title,
        speed,
        progress: taskState.progress(),
        progressMode,
        fileProgress: fileProgressLabel(presented),
        detail: presented?.file,
      };
    });
    // Dedicated panel for launcher-global tasks (e.g. Wine environment init).
    // Always rendered on top while the global task runs, regardless of which
    // game page is active.
    const globalProgressPanel = createMemo<ProgressPanelData | null>(() => {
      const globalState = taskQueue.getState(GLOBAL_TASK_KEY);
      const download = globalDownloadControl();
      if (!globalState.busy() && !download.active) return null;
      const args = globalState.statusArgs();
      const taskStatusText = globalState.statusText();
      // Do not show the fallback Processing… panel before the task emits a
      // status, and do not show the terminal INSTALL_DONE marker as a panel.
      if (args?.key === "INSTALL_DONE" || (!args && !taskStatusText)) {
        return null;
      }
      const isEnvSpeed = args?.key === "DOWNLOADING_ENVIRONMENT_SPEED";
      const isDownloadStatus =
        args?.key === "DOWNLOADING_FILE_PROGRESS" || isEnvSpeed;
      const isEnvironmentDownload =
        args?.key === "DOWNLOADING_ENVIRONMENT" || isEnvSpeed;
      const isEnvironmentExtract =
        args?.key === "EXTRACT_ENVIRONMENT" ||
        args?.key === "DECOMPRESS_FILE_PROGRESS";
      const isEnvironmentConfiguring = args?.key === "CONFIGURING_ENVIRONMENT";
      const presented = presentTaskStatus(args?.key, args?.args);
      const title = presented ? locale.get(presented.titleKey) : taskStatusText;
      const downloadArgs = isDownloadStatus ? args : null;
      const [file, speed, downloaded, total, , fileIndex, fileCount] =
        downloadArgs
          ? isEnvSpeed
            ? [
                undefined,
                downloadArgs.args[0],
                downloadArgs.args[1],
                downloadArgs.args[2],
                downloadArgs.args[3],
                downloadArgs.args[4],
                downloadArgs.args[5],
              ]
            : downloadArgs.args
          : [];
      const resolvedFileIndex =
        fileIndex ??
        (presented?.index !== undefined ? String(presented.index) : undefined);
      const resolvedFileCount =
        fileCount ??
        (presented?.count !== undefined ? String(presented.count) : undefined);
      const progressMode: ProgressPanelData["progressMode"] =
        isEnvironmentExtract || isEnvironmentConfiguring
          ? "indeterminate"
          : isEnvironmentDownload ||
            (presented?.count ?? 0) > 0 ||
            globalState.progress() > 0
          ? "determinate"
          : undefined;
      return {
        title,
        file: file ?? presented?.file,
        speed,
        downloaded,
        total,
        progress: globalState.progress(),
        // The global task is used for installing the launcher's Wine
        // environment, so show its real download progress instead of the
        // indeterminate environment-file marquee.
        progressMode,
        fileIndex: resolvedFileIndex,
        fileCount: resolvedFileCount,
        ...getProgressPanelVisibility({
          isDownloadStatus,
          file,
          speed,
          downloaded,
          total,
          fileIndex: resolvedFileIndex,
          fileCount: resolvedFileCount,
        }),
        canCancel: download.active && download.canCancel,
        cancelDisabled: download.actionPending,
      };
    });
    // The queue manager owns global-task priority so it can distinguish
    // scheduler-queued streams from downloads the user paused explicitly.
    createEffect(() => {
      const globalBusy = taskQueue.getState(GLOBAL_TASK_KEY).busy();
      setGlobalTaskActive(globalBusy);
    });
    function launcherTasksBusy() {
      return (
        anyGameRunning() ||
        activeDownloadCount() > 0 ||
        taskQueue.isBusy(GLOBAL_TASK_KEY) ||
        games.some(game => taskQueue.isBusy(game.id))
      );
    }
    _launcherDataBusy = () => launcherTasksBusy() || hasActiveDownloads();

    function recommendedWineDisabled() {
      return !wineInstalled() || launcherTasksBusy();
    }

    const recommendedWine = resolveRecommendedWineDistro();
    const [recommendedWineGame, setRecommendedWineGame] =
      createSignal<HypGame>();

    function effectiveWineDistroId(game: HypGame) {
      const tag = game.wineTag?.();
      return !tag || tag === SHARED_WINE_TAG || tag === AUTO_WINE_TAG
        ? activeWineDistroId()
        : tag;
    }

    function recommendedWineVersions(game: HypGame) {
      const current = effectiveWineDistroId(game);
      const currentName =
        game.wineOptions?.find(option => option.tag === current)?.displayName ??
        (current === recommendedWine.id
          ? recommendedWine.displayName
          : current);
      return locale.format("SETTING_RECOMMENDED_WINE_VERSIONS", [
        currentName,
        recommendedWine.displayName,
      ]);
    }

    function recommendedWineSwitchesGlobal(game: HypGame) {
      return (
        !game.recommendedWinePrefix &&
        effectiveWineDistroId(game) !== recommendedWine.id
      );
    }

    function hasLaunchPreset(game: HypGame) {
      return Object.keys(getRecommendedGameSettings(game.clientId)).length > 0;
    }

    async function applyLaunchPreset(game: HypGame) {
      try {
        await applyRecommendedGameSettings(
          createConfigStore(game.storage),
          game.clientId,
          game.config
        );
      } catch (error) {
        throw new TaskFailedError(String(error));
      }
    }

    function enqueueRecommendedWine(game: HypGame, onReady?: () => void) {
      if (recommendedWineDisabled()) {
        if (onReady) {
          throw new TaskFailedError(
            locale.get("SETTING_WINE_VERSION_UPDATE_BUSY")
          );
        }
        return;
      }
      setRecommendedWineGame(game);
      taskQueue.enqueue({
        fn: async function* () {
          try {
            const effectiveDistroId = effectiveWineDistroId(game);
            let switchedGlobal = false;
            yield* applyRecommendedWineProgram({
              effectiveDistroId,
              sharesGlobalPrefix: usesSharedWine(game),
              installed: () => isWineDistroInstalled(recommendedWine.id),
              separatePrefix: game.recommendedWinePrefix,
              download: downloadWineDistro,
              enable: async function* (distro) {
                yield* enableWineDistro(distro);
                notifyWineDistroInitialized(distro);
                switchedGlobal = true;
              },
            });

            for (const candidate of switchedGlobal ? games : [game]) {
              await candidate.refreshGameWineSelection?.(
                switchedGlobal ? recommendedWine : undefined
              );
              if (
                candidate === game ||
                usesSharedWine(candidate) ||
                candidate.wineTag?.() === AUTO_WINE_TAG
              ) {
                await candidate.client.refreshRuntimeReady();
              }
            }
          } catch (error) {
            if (
              isDownloadCancelledError(error) ||
              isDownloadFailedError(error)
            ) {
              throw error;
            }
            throw new TaskFailedError(String(error));
          } finally {
            setRecommendedWineGame(undefined);
          }
          onReady?.();
        },
        name: "SETTING_USE_RECOMMENDED_WINE",
        downloadTask: { title: recommendedWine.displayName },
      });
    }

    requestWineDistroEnable = (distro, onDone) => {
      if (actionDisabled()) return;
      closeNativeSettings();
      setGlobalModalRoute(null);
      log(`Wine environment enable requested: ${distro.id}`);
      taskQueue.enqueue({
        fn: async function* () {
          yield* enableWineDistro(distro);
          setActiveWineDistroId(distro.id);
          onDone(distro);
        },
        name: "SETTING_WINE_ENABLED",
      });
    };
    requestWineDistroDownload = (distro, onDone, onProgress, onFinished) => {
      if (actionDisabled()) {
        onFinished();
        return;
      }
      const downloadKey = `wine-download:${distro.id}`;
      log(`Wine distribution download requested: ${distro.id}`);
      taskQueue.enqueue({
        key: downloadKey,
        fn: async function* () {
          try {
            for await (const command of downloadWineDistro(
              distro,
              downloadKey
            )) {
              if (command[0] == "setProgress") onProgress(command[1]);
              else if (command[0] == "setUndeterminedProgress")
                onProgress(undefined);
              else if (
                command[0] == "setStateText" &&
                command[1] == "EXTRACTING"
              )
                onProgress(undefined, "extracting");
              yield command;
            }
            onDone(distro);
          } finally {
            onFinished();
          }
        },
        name: "DOWNLOADING_ENVIRONMENT",
        downloadTask: {
          title: distro.displayName,
          key: downloadKey,
        },
      });
    };
    requestWineDistroUninstall = (distro, onDone) => {
      if (actionDisabled()) return;
      closeNativeSettings();
      setGlobalModalRoute(null);
      log(`Wine environment uninstall requested: ${distro.id}`);
      taskQueue.enqueue({
        fn: async function* () {
          yield* uninstallWineDistro(distro);
          onDone(distro);
        },
        name: "SETTING_WINE_UNINSTALLED",
      });
    };

    if (wineInstalled()) {
      games.forEach(game => {
        if (game.client.updateRequired()) return;
        taskQueue.enqueue({
          key: game.id,
          fn: gameProgram(aria2, baseWine, game, () =>
            game.client.init(game.config)
          ),
        });
      });
    }

    function startInitializeWine(distro: WineDistribution) {
      if (actionDisabled() || wineInstalled()) return;
      setInitialWineSetup(undefined);
      log(`Initialize Wine environment requested: ${distro.id}`);
      closeNativeSettings();
      setGlobalModalRoute(null);
      taskQueue.enqueue({
        fn: async function* () {
          try {
            yield* initializeWine(distro);
          } catch (error) {
            if (
              isDownloadCancelledError(error) ||
              isDownloadFailedError(error) ||
              isAuthorizationCancelledError(error) ||
              isConnectionError(error)
            ) {
              throw error;
            }
            throw new TaskFailedError(
              error instanceof Error ? error.message : String(error)
            );
          }
          notifyWineDistroInitialized(distro);
          // Re-read runtime-component state (e.g. DXMT) now that the Wine
          // environment is installed, so the primary button reflects reality.
          for (const game of games) {
            await game.client
              .refreshRuntimeReady()
              .catch(error =>
                log(
                  `Failed to refresh runtime components for ${
                    game.id
                  }: ${String(error)}`
                )
              );
          }
        },
        name: "INIT_ENVIRONMENT",
        downloadTask: { title: distro.displayName },
      });
    }

    function notifyDownloadServiceUnavailable() {
      notificationService.show({
        status: "danger",
        title: locale.currentLanguage.startsWith("zh")
          ? "下载服务不可用"
          : "Download service unavailable",
        description: locale.currentLanguage.startsWith("zh")
          ? "下载服务未能启动，暂时无法安装、更新或预下载。请重启启动器后再试。"
          : "The download service did not start, so install, update, and predownload are unavailable. Restart the launcher and try again.",
      });
    }

    function ensureDownloadService() {
      if (isDownloadServiceAvailable()) return true;
      notifyDownloadServiceUnavailable();
      return false;
    }

    async function onPrimaryAction() {
      const download = selectedDownloadControl();
      const game = selectedGame();
      const action = resolvePrimaryLauncherAction({
        download,
        gameTaskBusy: selectedGameTaskState().busy(),
        wineInstalled: wineInstalled(),
        installState: game.client.installState(),
        updateRequired: game.client.updateRequired(),
        runtimeReady: game.client.runtimeReady(),
      });
      if (isDownloadDependentAction(action) && !ensureDownloadService()) {
        return;
      }
      switch (action) {
        case "none":
          return;
        case "resume-download":
          await resumeControlledDownload(game.namespace);
          return;
        case "pause-download":
          await pauseControlledDownload(game.namespace);
          return;
        case "initialize-wine": {
          const distributions = await getWineDistributions();
          if (!wineInstalled() && !actionDisabled()) {
            setInitialWineSetup({ distributions });
          }
          return;
        }
        case "continue-install":
          await log("Runtime installation requested");
          taskQueue.enqueue({
            key: game.id,
            fn: gameProgram(aria2, baseWine, game, () =>
              game.client.continueInstall()
            ),
            name: "INSTALL",
            downloadTask: gameDownloadTaskMetadata(game, locale, "continue"),
          });
          return;
        case "update":
          await log("Game update requested");
          enqueueGameUpdate(game);
          return;
        case "launch":
          await startGameLaunch(game);
          return;
        case "install": {
          const selection = await selectPath();
          if (!selection) return;
          if (game.client.installOptions || game.client.legacyInstallMarker) {
            setInstallPrompt({
              game,
              directory: selection,
              purpose: "install",
            });
          } else {
            await enqueueInstall(game, selection);
          }
          return;
        }
      }
    }

    function actionLabel(game: HypGame) {
      if (game.client.installState() !== "INSTALLED")
        return locale.get("INSTALL");
      if (!game.client.runtimeReady()) return locale.get("CONTINUE_INSTALL");
      if (!game.client.updateRequired()) return locale.get("LAUNCH");
      return locale.get("UPDATE");
    }

    function displayGameVersion(game: HypGame) {
      const version = game.client.gameVersion?.() ?? "0.0.0";
      return version == "0.0.0"
        ? locale.get("SETTING_GAME_VERSION_NOT_INSTALLED")
        : version;
    }

    function startCheckIntegrity(game: HypGame) {
      if (game.client.integrityOptions) {
        setInstallPrompt({
          game,
          directory: game.client.installDir(),
          purpose: "verify",
        });
        return;
      }
      // Before checking integrity, check for game updates automatically. If a
      // new version is available, ask the user whether to install it first.
      if (
        resolveIntegrityAction(game.client.updateRequired()) === "prompt-update"
      ) {
        setUpdatePromptGame(game);
      } else {
        enqueueCheckIntegrity(game);
      }
    }

    async function changeGameInstallDirectory(
      game: HypGame,
      directory: string
    ) {
      if (directory === game.client.installDir()) return;
      const executable = game.client.gameExecutable?.();
      try {
        if (
          executable &&
          (await fileOrDirExists(join(directory, executable)))
        ) {
          closeNativeSettings();
          setInstallPrompt({ game, directory, purpose: "relocate" });
        } else {
          await game.client.changeInstallDir?.(directory);
        }
      } catch (error) {
        reportActionFailure(locale, "INSTALL", error);
      }
    }

    function enqueueCheckIntegrity(
      game: HypGame,
      directory?: string,
      selection?: SophonInstallSelection
    ) {
      taskQueue.enqueue({
        key: game.id,
        fn: gameProgram(aria2, baseWine, game, () =>
          game.client.checkIntegrity(directory, selection)
        ),
        name: "SETTING_CHECK_INTEGRITY",
        downloadTask: gameDownloadTaskMetadata(game, locale, "integrity"),
      });
    }

    function initializeGameWinePrefixAndLaunch(game: HypGame) {
      const separatePrefix = game.recommendedWinePrefix;
      if (!separatePrefix) return;
      const tag = game.wineTag?.() ?? AUTO_WINE_TAG;
      taskQueue.enqueue({
        key: game.id,
        fn: gameProgram(aria2, baseWine, game, async function* () {
          yield* separatePrefix.prepare(tag);
          yield* createGameLaunchProgram({ game, baseWine });
        }),
        name: "LAUNCH",
        suppressCompletionNotification: true,
      });
    }

    async function startGameLaunch(
      game: HypGame,
      options: { skipRuntimeReplacements?: boolean } = {}
    ) {
      await log(`Game launch requested: ${game.id}`);
      if (!(await isGameExecutableAvailable(game))) {
        setMissingGameExecutableGame(game);
        return;
      }
      const distro = await getSelectedInstalledWine(game);
      if (!distro) {
        setWineLaunchIssue({ game });
        return;
      }
      const required = game.client.supportedWineRenderBackends;
      const backend = distro.attributes.renderBackend;
      if (required && (!backend || !required.includes(backend))) {
        setWineLaunchIssue({
          game,
          requiredBackends: required
            .map(value => (value === "dxmt" ? "DXMT" : "D3DMetal"))
            .join(" / "),
        });
        return;
      }
      // A separate prefix can disappear under us: the game's own reset
      // deletes it, and the global reset wipes every per-game prefix. Wine
      // would silently create an empty prefix on launch instead of running
      // the setup steps, so stop and offer a real initialization.
      if (await needsWinePrefixInitialization(game)) {
        setWinePrefixNeedsInit(game);
        return;
      }
      taskQueue.enqueue({
        key: game.id,
        fn: gameProgram(aria2, baseWine, game, () =>
          createGameLaunchProgram({
            game,
            baseWine,
            skipRuntimeReplacements: options.skipRuntimeReplacements,
            onDebugLogs: async target => {
              try {
                await openLogWindow("game", target);
              } catch (error) {
                notificationService.show({
                  status: "warning",
                  title: locale.get("LOG_VIEWER_OPEN_FAILED"),
                  description: String(error),
                });
              }
            },
          })
        ),
        name: "LAUNCH",
        suppressCompletionNotification: true,
      });
    }

    async function isGameExecutableAvailable(game: HypGame) {
      const executable = game.client.gameExecutable?.();
      // Clients without an executable declaration retain their existing
      // launch behavior until they opt in to this preflight check.
      if (!executable) return true;
      try {
        return await fileOrDirExists(
          join(game.client.installDir(), executable)
        );
      } catch {
        return false;
      }
    }

    async function getSelectedInstalledWine(game: HypGame) {
      const distroId = effectiveWineDistroId(game);
      try {
        const distros = await getWineDistributions();
        const selected = distros.find(distro => distro.id === distroId);
        if (selected && (await isWineDistroInstalled(distroId)))
          return selected;
      } catch {
        // The launch dialog also handles an unavailable distribution list.
      }
    }

    function primaryButtonLabel() {
      if (selectedGameRunning()) {
        return locale.get("GAME_RUNNING");
      }
      const gameTaskState = selectedGameTaskState();
      const gameStatusArgs = gameTaskState.statusArgs();
      if (gameStatusArgs?.key === "GAME_STARTING") {
        return locale.get("GAME_STARTING");
      }
      if (
        gameTaskState.busy() &&
        (gameStatusArgs?.key === "INIT_ENVIRONMENT" ||
          gameStatusArgs?.key === "DOWNLOADING_ENVIRONMENT" ||
          gameStatusArgs?.key === "DOWNLOADING_ENVIRONMENT_SPEED" ||
          gameStatusArgs?.key === "EXTRACT_ENVIRONMENT" ||
          gameStatusArgs?.key === "CONFIGURING_ENVIRONMENT")
      ) {
        return locale.get("INIT_ENVIRONMENT");
      }
      const isRecovering =
        gameStatusArgs?.key === "REVERT_PATCHING" ||
        gameTaskState.statusText().startsWith("还原阶段");
      if (isRecovering) {
        return locale.get("GAME_RECOVERING");
      }
      if (taskQueue.getState(GLOBAL_TASK_KEY).busy()) {
        return locale.get("ENVIRONMENT_CONFIGURING");
      }
      const download = selectedDownloadControl();
      if (download.active) {
        return download.pauseRequested
          ? locale.get("DOWNLOAD_PAUSED")
          : locale.get("DOWNLOADING");
      }
      if (!wineInstalled()) return locale.get("INIT_ENVIRONMENT");
      return actionLabel(selectedGame());
    }

    function selectGame(index: number) {
      const game = games[index];
      setDownloadManagerOpen(false);
      setSelectedGameIndex(index);
      setVideoLoaded(false);
      closeLibrary();
      if (showLibrary && game) {
        void setKey("hyp_last_view", game.id);
      }
    }

    function onPredownload() {
      if (!ensureDownloadService()) return;
      const game = selectedGame();
      taskQueue.enqueue({
        key: game.id,
        fn: async function* () {
          yield* gameProgram(aria2, baseWine, game, () =>
            game.client.predownload()
          )();
          if (!(await refreshPredownloadCompletion(game, false))) {
            throw new TaskFailedError(locale.get("NOTIFICATION_TASK_FAILED"));
          }
        },
        name: "PREDOWNLOAD_READY",
        nameArgs: [game.title, game.client.predownloadVersion()],
        downloadTask: gameDownloadTaskMetadata(game, locale, "predownload"),
      });
    }

    function enqueueGameUpdate(game: HypGame) {
      if (!ensureDownloadService()) return;
      taskQueue.enqueue({
        key: game.id,
        fn: async function* () {
          yield* gameProgram(aria2, baseWine, game, () =>
            game.client.update()
          )();
          await refreshPredownloadCompletion(game);
        },
        name: "UPDATE",
        downloadTask: gameDownloadTaskMetadata(game, locale, "update"),
      });
    }

    async function refreshPredownloadCompletion(
      game: HypGame,
      verifyStagingFiles = true
    ) {
      const version = await detectCompletedPredownload(
        game,
        verifyStagingFiles
      );
      setCompletedPredownloadByGame(previous => ({
        ...previous,
        [game.id]: version,
      }));
      return version;
    }

    async function refreshPredownloadSize(game: HypGame) {
      setPredownloadSizeByGame(previous => ({
        ...previous,
        [game.id]: undefined,
      }));
      let size = 0;
      for (const path of await predownloadDirectories(game)) {
        const directorySize = await getDirectorySize(path);
        if (directorySize != null) size += directorySize;
      }
      setPredownloadSizeByGame(previous => ({ ...previous, [game.id]: size }));
    }

    async function deletePredownload(game: HypGame) {
      const installDir = game.client.installDir();
      for (const directory of PREDOWNLOAD_STAGING_DIRECTORIES) {
        try {
          await removeDirectoryRecursively(join(installDir, directory));
        } catch {
          // The directory may be absent or already removed.
        }
      }
      const external = await externalPredownloadRoot(game);
      if (external) {
        await removeExternalSophonPredownload(external, installDir);
      }
      await game.storage?.setKey(SOPHON_PREDOWNLOAD_ROOT_KEY, null);
      await game.storage?.setKey(SOPHON_PREDOWNLOAD_TARGET_KEY, null);
      await (game.storage?.setKey("predownloaded_all", null) ??
        setKey("predownloaded_all", null));
      setCompletedPredownloadByGame(previous => ({
        ...previous,
        [game.id]: "",
      }));
      setPredownloadSizeByGame(previous => ({ ...previous, [game.id]: 0 }));
    }

    async function openNativeSettings(game: HypGame, initialTab = 0) {
      if (nativeSettingsCloseTimer) {
        clearTimeout(nativeSettingsCloseTimer);
        nativeSettingsCloseTimer = undefined;
        setNativeSettingsGame(undefined);
      }
      batch(() => {
        restoreNativeSettingsNamespace = undefined;
        setNativeSettingsInitialTab(initialTab);
        setNativeSettingsOpen(true);
        setNativeSettingsGame(game);
      });
    }

    function closeNativeSettings() {
      restoreNativeSettingsNamespace?.();
      restoreNativeSettingsNamespace = undefined;
      setNativeSettingsOpen(false);
      if (nativeSettingsCloseTimer) {
        clearTimeout(nativeSettingsCloseTimer);
        nativeSettingsCloseTimer = undefined;
      }
      if (nativeSettingsGame()) {
        nativeSettingsCloseTimer = setTimeout(() => {
          nativeSettingsCloseTimer = undefined;
          setNativeSettingsGame(undefined);
        }, 220);
      }
    }

    return (
      <div
        classList={{
          "hyp-shell": true,
          "library-open": libraryOpen(),
          "library-closing": libraryClosing(),
        }}
        style={{
          "--hyp-accent": themeHex(),
          "--hyp-accent-text": themeText(),
        }}
      >
        <Show when={currentBgImage() || currentBgVideo()}>
          <div
            classList={{
              "hyp-bg-layer": true,
              leaving: bgTransition()?.gameId === selectedGame().id,
            }}
            style={{
              "background-image": currentBgImage()
                ? `url(${currentBgImage()})`
                : undefined,
            }}
          >
            <Show when={currentBgVideo()}>
              <video
                ref={el => {
                  baseVideoRef = el;
                  if (el) armBgVideoWatchdog(el);
                }}
                class="hyp-video"
                src={currentBgVideo()}
                autoplay
                loop
                muted
                playsinline
                preload="auto"
                onLoadedData={e => markBgVideoReady(e.currentTarget)}
                onCanPlay={e => markBgVideoReady(e.currentTarget)}
                onPlaying={e => markBgVideoReady(e.currentTarget)}
                onError={e => {
                  const el = e.currentTarget;
                  log(
                    `[bg-video] playback failed: code=${
                      el.error?.code ?? "-"
                    } message=${el.error?.message ?? "-"} src=${
                      el.currentSrc || el.src
                    }`
                  );
                  retryBgVideo(el, "error event");
                }}
                // Decode source only. The canvas above presents the frames, so
                // keep this element out of the picture entirely — on the affected
                // WebKit builds its own layer is exactly what stops redrawing.
                style={{ opacity: 0 }}
              />
              <canvas
                ref={el => {
                  baseVideoCanvasRef = el;
                }}
                class="hyp-video"
                style={{ opacity: videoLoaded() ? 1 : 0 }}
              />
            </Show>
            <Show when={currentBgTheme()}>
              <div
                class="hyp-theme"
                style={{
                  "background-image": `url(${currentBgTheme()})`,
                }}
              />
            </Show>
          </div>
        </Show>

        <Show when={transitionTarget()}>
          <div
            class="hyp-bg-layer enter"
            style={{
              "background-image": transitionTarget()?.background
                ? `url(${transitionTarget()?.background})`
                : undefined,
            }}
          >
            <Show
              when={
                !disableVideoBackground() &&
                transitionTarget()?.background_video
              }
            >
              <video
                class="hyp-video"
                src={transitionTarget()?.background_video}
                autoplay
                loop
                muted
                playsinline
                preload="metadata"
              />
            </Show>
            <Show when={transitionTarget()?.background_theme}>
              <div
                class="hyp-theme"
                style={{
                  "background-image": `url(${
                    transitionTarget()?.background_theme
                  })`,
                }}
              />
            </Show>
          </div>
        </Show>

        <div class="hyp-vignette" aria-hidden="true" />

        <Show when={currentBackgrounds().length > 1}>
          <div class="hyp-bg-switcher" role="group" aria-label="Backgrounds">
            <For each={currentBackgrounds()}>
              {(_, index) => (
                <button
                  type="button"
                  classList={{
                    "hyp-bg-dot": true,
                    active: currentBgIndex() === index(),
                  }}
                  aria-label={`Background ${index() + 1}`}
                  aria-pressed={currentBgIndex() === index()}
                  title={`Background ${index() + 1}`}
                  onClick={() => switchBackground(selectedGame(), index())}
                />
              )}
            </For>
          </div>
        </Show>

        <aside
          classList={{
            "hyp-game-rail": true,
            "single-game": games.length === 1,
          }}
        >
          <button class="hyp-orbit-button" aria-label="Yaaglm">
            <img src={userIcon} alt="" />
          </button>
          <div class="hyp-game-icons">
            <For each={sidebarGames()}>
              {entry => (
                <button
                  classList={{
                    "hyp-game-icon": true,
                    // 必须在 classList 内直接读取 selectedGameIndex()：
                    // 若先求值到非响应式局部变量，切换游戏后高亮不会移动。
                    active: selectedGameIndex() === entry.index,
                  }}
                  aria-label={entry.game.title}
                  onClick={() => selectGame(entry.index)}
                >
                  <GameIcon
                    src={
                      entry.game.iconImage ||
                      entry.game.client.uiContent.iconImage ||
                      entry.game.fallbackIcon
                    }
                    title={entry.game.title}
                    channel={entry.game.id}
                  />
                </button>
              )}
            </For>
          </div>
          <Show when={showLibrary}>
            <button
              classList={{
                "hyp-rail-button": true,
                "hyp-library-button": true,
                active: libraryOpen(),
              }}
              aria-label="游戏库"
              title="游戏库"
              onClick={() => {
                setDownloadManagerOpen(false);
                const opening = !libraryOpen();
                toggleLibrary();
                void setKey(
                  "hyp_last_view",
                  opening ? "library" : selectedGame().id
                );
              }}
            >
              <span class="hyp-library-icon" />
            </button>
          </Show>
          <button
            classList={{
              "hyp-rail-button": true,
              "hyp-download-queue-button": true,
              active: downloadManagerOpen(),
              "is-downloading": isDownloading(),
            }}
            aria-label={locale.get("DOWNLOAD_MANAGER")}
            aria-expanded={downloadManagerOpen()}
            title={locale.get("DOWNLOAD_MANAGER")}
            onClick={() =>
              downloadManagerOpen()
                ? setDownloadManagerOpen(false)
                : openDownloadManager()
            }
          >
            <svg
              class="hyp-download-queue-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path
                class="hyp-download-queue-arrow"
                d="M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            <Show when={activeDownloadCount() > 0}>
              <span class="hyp-download-queue-badge">
                {activeDownloadCount()}
              </span>
            </Show>
          </button>
          <div class="hyp-rail-bottom">
            <button
              class="hyp-rail-button"
              aria-label="Global settings"
              title="Global settings"
              onClick={() => setGlobalModalRoute("settings")}
            >
              <span class="hyp-gear-icon" aria-hidden="true" />
            </button>
          </div>
        </aside>

        <main
          classList={{
            "hyp-stage": true,
            "hyp-stage--with-launch-tools": Boolean(pullGame()),
            "library-open": libraryMounted(),
          }}
          aria-label={selectedGame().title}
        >
          <MhyClientView
            client={selectedGame().client}
            channelName={
              selectedGame().client.uiContent.channelName ||
              selectedGame().id.toUpperCase()
            }
          />
          <Show when={libraryMounted()}>
            <GameLibraryView
              games={libraryItems()}
              themeColor={themeHex()}
              closing={libraryClosing()}
              onClose={() => {
                closeLibrary();
                void setKey("hyp_last_view", selectedGame().id);
              }}
              onSelect={index => {
                selectGame(index);
              }}
            />
          </Show>
        </main>

        <AppModal
          opened={downloadManagerOpen()}
          onClose={() => setDownloadManagerOpen(false)}
          closeOnOverlayClick
          title={
            <div class="global-modal-title-row">
              <span>{locale.get("DOWNLOAD_MANAGER")}</span>
              <button
                class="app-modal-icon-button"
                type="button"
                aria-label={
                  downloadManagerText(locale.currentLanguage).settings
                }
                title={downloadManagerText(locale.currentLanguage).settings}
                onClick={() => {
                  setDownloadManagerOpen(false);
                  setGlobalSettingsInitialTab(GLOBAL_SETTINGS_TAB.download);
                  setGlobalModalRoute("settings");
                }}
              >
                <img src={settingsIcon} alt="" />
              </button>
            </div>
          }
          maxWidth={760}
          height="auto"
          contentClass="download-manager-modal"
          bodyClass="download-manager-modal-body"
        >
          <Show when={downloadManagerOpen()}>
            <DownloadManager
              locale={locale}
              initialTaskId={downloadManagerTaskId()}
              accent={themeHex()}
              accentText={themeText()}
              renderTaskIcon={task => {
                const game = gameForDownloadTask(task);
                return (
                  <GameIcon
                    src={
                      game
                        ? game.iconImage ||
                          game.client.uiContent.iconImage ||
                          game.fallbackIcon
                        : ""
                    }
                    title={task.title}
                    channel={task.key ?? task.id}
                  />
                );
              }}
            />
          </Show>
        </AppModal>

        <section class="hyp-action-area">
          <div class="hyp-action-group">
            <Show when={globalProgressPanel()}>
              <ProgressPanel panel={globalProgressPanel} locale={locale} />
            </Show>
            <Show when={activeProgressPanel()}>
              {panel => (
                <GameProgressSummary
                  panel={panel()}
                  locale={locale}
                  onViewDetails={
                    selectedGameDownloadTaskId()
                      ? () => openDownloadManager(selectedGameDownloadTaskId())
                      : undefined
                  }
                />
              )}
            </Show>
            <Show
              when={
                predownloadVisibility() !== "hidden" &&
                !selectedGameTaskState().busy() &&
                wineInstalled()
              }
            >
              <Show
                when={predownloadVisibility() === "completed"}
                fallback={
                  <button class="hyp-secondary-button" onClick={onPredownload}>
                    <img src={cloudDownloadIcon} alt="" aria-hidden="true" />
                    {locale.format("PREDOWNLOAD_BUTTON", [
                      selectedGame().client.predownloadVersion(),
                    ])}
                  </button>
                }
              >
                <Popover
                  placement="top-start"
                  onOpen={() => {
                    void refreshPredownloadSize(selectedGame());
                  }}
                >
                  {({ onClose }) => (
                    <>
                      <PopoverTrigger class="hyp-secondary-button done">
                        <img src={cloudCheckIcon} alt="" aria-hidden="true" />
                        {locale.get("PREDOWNLOAD_DONE")}
                      </PopoverTrigger>
                      <PopoverContent class="hyp-menu-popover-content">
                        <PopoverBody class="hyp-menu-popover-body">
                          <div class="hyp-menu-popover">
                            <div class="hyp-menu-version">
                              <span>
                                {locale.get("SETTING_PREDOWNLOAD")}{" "}
                                {selectedGame().client.predownloadVersion()}
                              </span>
                              <strong>
                                <Show
                                  when={
                                    predownloadSizeByGame()[
                                      selectedGame().id
                                    ] != undefined
                                  }
                                  fallback="..."
                                >
                                  {locale.format("SETTING_PREDOWNLOAD_SIZE", [
                                    humanFileSize(
                                      predownloadSizeByGame()[
                                        selectedGame().id
                                      ] ?? 0,
                                      false,
                                      2
                                    ),
                                  ])}
                                </Show>
                              </strong>
                            </div>
                            <button
                              class="hyp-menu-item hyp-menu-item-danger"
                              onClick={() => {
                                void deletePredownload(selectedGame());
                                onClose();
                              }}
                            >
                              {locale.get("SETTING_DELETE_PREDOWNLOAD")}
                            </button>
                          </div>
                        </PopoverBody>
                      </PopoverContent>
                    </>
                  )}
                </Popover>
              </Show>
            </Show>
            <div
              classList={{
                "hyp-primary-row": true,
                "hyp-primary-row--with-launch-tools": Boolean(pullGame()),
              }}
            >
              <Show when={pullGame()}>
                <PullAnalysisButton
                  disabled={libraryMounted() || downloadManagerOpen()}
                  label={
                    pullGame() === "hk4e"
                      ? pullText("抽卡分析", "Pull analysis")
                      : pullText("抽卡记录", "Pull history")
                  }
                  status={pullStatus()}
                  onClick={() => {
                    if (pullGame() === "hk4e") void maintainHk4ePortraits();
                    setPullsOpen(true);
                  }}
                />
              </Show>
              <button
                classList={{
                  "hyp-primary-button": true,
                  "hyp-primary-button-label-long":
                    primaryButtonLabel().length > 12,
                  "hyp-primary-button-label-extra-long":
                    primaryButtonLabel().length > 22,
                  "hyp-primary-button-downloading":
                    !selectedGameRunning() &&
                    (selectedDownloadControl().active ||
                      activeTaskState().progress() > 0),
                }}
                data-label-length={
                  primaryButtonLabel().length > 22
                    ? "extra-long"
                    : primaryButtonLabel().length > 12
                    ? "long"
                    : "normal"
                }
                title={primaryButtonLabel()}
                disabled={actionDisabled()}
                onClick={() =>
                  onPrimaryAction().catch(error =>
                    reportActionFailure(
                      locale,
                      "NOTIFICATION_TASK_FAILED_TITLE",
                      error
                    )
                  )
                }
                style={
                  {
                    "--hyp-accent": themeHex(),
                    "--hyp-accent-text": themeText(),
                  } as JSX.CSSProperties
                }
              >
                <Show
                  when={
                    !selectedGameRunning() &&
                    (selectedDownloadControl().active ||
                      activeTaskState().progress() > 0)
                  }
                >
                  <span class="hyp-ring">
                    <span
                      class="hyp-ring-progress"
                      style={{
                        "--hyp-ring-progress": `${activeTaskState().progress()}%`,
                      }}
                      aria-hidden="true"
                    />
                    <Show
                      when={selectedDownloadControl().pauseRequested}
                      fallback={
                        <span class="hyp-ring-text">
                          {Math.round(activeTaskState().progress())}
                        </span>
                      }
                    >
                      <span class="hyp-ring-icon">
                        <span class="hyp-ring-icon-pause" aria-hidden="true" />
                      </span>
                    </Show>
                  </span>
                </Show>
                <span class="hyp-action-copy">
                  <span>{primaryButtonLabel()}</span>
                </span>
              </button>
              <Popover placement="top-end">
                {({ onClose }) => (
                  <>
                    <PopoverTrigger
                      class="hyp-menu-button"
                      aria-label={locale.get("SETTING_QUICK_ACTIONS")}
                      title={locale.get("SETTING_QUICK_ACTIONS")}
                    >
                      <span class="hyp-menu-icon" aria-hidden="true" />
                    </PopoverTrigger>
                    <PopoverContent class="hyp-menu-popover-content">
                      <PopoverBody class="hyp-menu-popover-body">
                        <div class="hyp-menu-popover">
                          <div class="hyp-menu-version">
                            <span>{locale.get("GAME_VERSION")}</span>
                            <strong>
                              {displayGameVersion(selectedGame())}
                            </strong>
                          </div>
                          <button
                            class="hyp-menu-item"
                            disabled={
                              selectedGame().client.installState() !==
                                "INSTALLED" || actionDisabled()
                            }
                            onClick={() => {
                              startCheckIntegrity(selectedGame());
                              onClose();
                            }}
                          >
                            {locale.get("SETTING_CHECK_INTEGRITY")}
                          </button>
                          <button
                            class="hyp-menu-item"
                            disabled={!selectedGame().client.installDir()}
                            onClick={() => {
                              void exec2(
                                ["open", selectedGame().client.installDir()],
                                {},
                                false,
                                "/dev/null"
                              );
                              onClose();
                            }}
                          >
                            {locale.get("SETTING_OPEN_GAME_INSTALL_DIR")}
                          </button>
                          <button
                            class="hyp-menu-item"
                            disabled={
                              !selectedGame().client.installDir() ||
                              actionDisabled()
                            }
                            onClick={() => {
                              openGameUninstallDialog();
                              onClose();
                            }}
                          >
                            {locale.get("SETTING_UNINSTALL_GAME")}
                          </button>
                          <div class="hyp-menu-divider" />
                          <button
                            class="hyp-menu-item"
                            onClick={() => {
                              openNativeSettings(selectedGame());
                              onClose();
                            }}
                          >
                            {locale.currentLanguage.startsWith("zh")
                              ? "游戏设置"
                              : "Game Settings"}
                          </button>
                          <button
                            class="hyp-menu-item"
                            onClick={() => {
                              openLogs();
                              onClose();
                            }}
                          >
                            {locale.get("LOG_VIEWER_OPEN_ACTION")}
                          </button>
                          <Show when={selectedGameRunning()}>
                            <button
                              class="hyp-menu-item hyp-menu-item-danger"
                              onClick={() => {
                                void forceQuitSelectedGame();
                                onClose();
                              }}
                            >
                              {locale.get("FORCE_QUIT_GAME")}
                            </button>
                          </Show>
                          <Show
                            when={
                              selectedGame().client.installState() ===
                                "INSTALLED" &&
                              wineInstalled() &&
                              selectedGame().client.runtimeReady() &&
                              selectedGame().client.updateRequired() &&
                              !selectedGameRunning()
                            }
                          >
                            <button
                              class="hyp-menu-item"
                              disabled={actionDisabled()}
                              onClick={() => {
                                void startGameLaunch(selectedGame());
                                onClose();
                              }}
                            >
                              {locale.get("LAUNCH_WITHOUT_UPDATE")}
                            </button>
                          </Show>
                        </div>
                      </PopoverBody>
                    </PopoverContent>
                  </>
                )}
              </Popover>
            </div>
          </div>
        </section>

        <Show when={nativeSettingsGame()}>
          {game => {
            const UI = game().ConfigurationUI;
            return (
              <UI
                opened={nativeSettingsOpen()}
                initialTab={nativeSettingsInitialTab()}
                onOpenLogs={openLogs}
                actionDisabled={actionDisabled}
                onApplyRecommendedLaunchSettings={
                  hasLaunchPreset(game())
                    ? () => {
                        const target = game();
                        if (launcherTasksBusy()) return;
                        taskQueue.enqueue({
                          key: target.id,
                          fn: async function* () {
                            await applyLaunchPreset(target);
                          },
                          name: "SETTING_APPLY_RECOMMENDED_LAUNCH_SETTINGS",
                        });
                      }
                    : undefined
                }
                recommendedLaunchSettingsDisabled={launcherTasksBusy}
                recommendedWine={{
                  apply: () => enqueueRecommendedWine(game()),
                  disabled: recommendedWineDisabled,
                  versions: () => recommendedWineVersions(game()),
                  switchesGlobal: () => recommendedWineSwitchesGlobal(game()),
                  status: () =>
                    recommendedWineGame() === game()
                      ? taskQueue.getState(GLOBAL_TASK_KEY).statusText() ||
                        locale.get("CONFIGURING_ENVIRONMENT")
                      : undefined,
                }}
                onGameInstallDirChange={
                  game().client.installOptions
                    ? directory => changeGameInstallDirectory(game(), directory)
                    : undefined
                }
                onOpenGlobalSettings={() => {
                  closeNativeSettings();
                  setGlobalModalRoute("settings");
                }}
                onClose={action => {
                  const savedGame = game();
                  closeNativeSettings();
                  if (action === "check-integrity") {
                    startCheckIntegrity(savedGame);
                  }
                }}
              />
            );
          }}
        </Show>

        <Show when={installPrompt()} keyed>
          {prompt => (
            <SophonInstallModal
              locale={locale}
              title={
                prompt.purpose === "relocate"
                  ? locale.get("SETTING_CHANGE_GAME_INSTALL_DIR")
                  : formatGameTaskTitle(
                      prompt.game,
                      locale,
                      prompt.purpose === "verify" ? "integrity" : "install",
                      prompt.purpose === "verify"
                        ? prompt.game.client.gameVersion?.()
                        : prompt.game.client.latestVersion?.()
                    )
              }
              directory={prompt.directory}
              purpose={prompt.purpose === "verify" ? "verify" : "install"}
              chooseDirectory={
                prompt.purpose === "relocate" ? undefined : selectPath
              }
              load={async directory => {
                const client = prompt.game.client;
                if (prompt.purpose === "verify") {
                  return client.integrityOptions!(directory);
                }
                if (client.installOptions)
                  return client.installOptions(directory);
                const marker = client.legacyInstallMarker;
                if (
                  marker &&
                  (await fileOrDirExists(join(directory, marker)))
                ) {
                  return null;
                }
              }}
              loadImportVerification={prompt.game.client.integrityOptions}
              recommendations={
                prompt.purpose === "install"
                  ? {
                      launch: hasLaunchPreset(prompt.game),
                      wine:
                        effectiveWineDistroId(prompt.game) !==
                        recommendedWine.id
                          ? {
                              versions: () =>
                                recommendedWineVersions(prompt.game),
                              disabled: recommendedWineDisabled,
                              switchesGlobal: () =>
                                recommendedWineSwitchesGlobal(prompt.game),
                            }
                          : undefined,
                    }
                  : undefined
              }
              onClose={() => setInstallPrompt()}
              onConfirm={(
                directory,
                selection,
                skipVerification,
                recommendations,
                importVerification
              ) => {
                setInstallPrompt();
                if (prompt.purpose === "verify") {
                  enqueueCheckIntegrity(prompt.game, directory, selection);
                } else {
                  void enqueueInstall(
                    prompt.game,
                    directory,
                    selection,
                    skipVerification,
                    recommendations,
                    importVerification
                  ).catch(error =>
                    reportActionFailure(locale, "INSTALL", error)
                  );
                }
              }}
            />
          )}
        </Show>

        <GameUpdatePromptModal
          game={updatePromptGame}
          locale={locale}
          onClose={() => setUpdatePromptGame()}
          onConfirm={target => {
            setUpdatePromptGame();
            enqueueGameUpdate(target);
          }}
        />

        <RuntimeReplacementErrorModal
          opened={runtimeReplacementError() != undefined}
          locale={locale}
          details={runtimeReplacementError()?.details ?? ""}
          onCancel={() => setRuntimeReplacementError()}
          onOpenSettings={() => {
            const failure = runtimeReplacementError();
            setRuntimeReplacementError();
            if (failure) void openNativeSettings(failure.game);
          }}
        />

        <RuntimeReplacementPromptModal
          opened={runtimeReplacementPrompt() != undefined}
          locale={locale}
          gameTitle={runtimeReplacementPrompt()?.game.title}
          details={runtimeReplacementPrompt()?.details ?? ""}
          onCancel={() => setRuntimeReplacementPrompt()}
          onSkip={() => {
            const failure = runtimeReplacementPrompt();
            setRuntimeReplacementPrompt();
            if (!failure) return;
            void startGameLaunch(failure.game, {
              skipRuntimeReplacements: true,
            }).catch(error => reportActionFailure(locale, "LAUNCH", error));
          }}
        />

        <GameAlreadyRunningModal
          opened={alreadyRunningGame() != undefined}
          locale={locale}
          gameTitle={alreadyRunningGame()?.game.title}
          executablePath={alreadyRunningGame()?.executablePath ?? ""}
          onCancel={() => setAlreadyRunningGame()}
          onForceStop={() => {
            const running = alreadyRunningGame();
            setAlreadyRunningGame();
            if (!running) return;
            void (async () => {
              try {
                // Destructive on purpose: this stops every Wine process in
                // the game's prefix, as the user explicitly asked. Wait for
                // the server to settle before relaunching so the new launch
                // does not immediately see the dying processes.
                await forceStopThenLaunch(
                  running.game.wineRef?.current ?? baseWine,
                  () => startGameLaunch(running.game)
                );
              } catch (error) {
                await reportActionFailure(locale, "LAUNCH", error);
              }
            })();
          }}
        />

        <LaunchErrorModal
          opened={wineLaunchIssue() !== undefined}
          title={
            wineLaunchIssue()?.requiredBackends
              ? locale.currentLanguage.startsWith("zh")
                ? "Wine 图形后端不兼容"
                : "Incompatible Wine graphics backend"
              : locale.currentLanguage.startsWith("zh")
              ? "Wine 不可用"
              : "Wine unavailable"
          }
          message={(() => {
            const issue = wineLaunchIssue();
            if (!issue) return "";
            const title = issue.game.title;
            const zh = locale.currentLanguage.startsWith("zh");
            if (issue.requiredBackends) {
              return zh
                ? `“${title}”需要支持 ${issue.requiredBackends} 的 Wine。请在 Wine 设置中选择兼容版本后再启动。`
                : `${title} requires a Wine version with ${issue.requiredBackends} support. Select a compatible version in Wine Settings.`;
            }
            return zh
              ? `“${title}”选择的 Wine 已不存在或无法使用。请在 Wine 设置中下载、添加或重新选择 Wine 版本后再启动。`
              : `The Wine selected for ${title} is missing or unavailable. Download, add, or select a Wine version in Wine Settings before launching again.`;
          })()}
          cancelLabel={locale.get("SETTING_CANCEL")}
          settingsLabel={
            locale.currentLanguage.startsWith("zh")
              ? "打开全局 Wine 设置"
              : "Open Global Wine Settings"
          }
          alternateSettingsLabel={
            locale.currentLanguage.startsWith("zh")
              ? "打开游戏 Wine 设置"
              : "Open Game Wine Settings"
          }
          onCancel={() => setWineLaunchIssue()}
          onOpenAlternateSettings={() => {
            const game = wineLaunchIssue()?.game;
            setWineLaunchIssue();
            if (game) void openNativeSettings(game, GAME_SETTINGS_WINE_TAB);
          }}
          onOpenSettings={() => {
            setWineLaunchIssue();
            closeNativeSettings();
            setGlobalSettingsInitialTab(GLOBAL_SETTINGS_TAB.wine);
            setGlobalModalRoute("settings");
          }}
        />

        <LaunchErrorModal
          opened={winePrefixNeedsInit() != undefined}
          title={
            locale.currentLanguage.startsWith("zh")
              ? "独立 Wine 环境需要初始化"
              : "Separate Wine environment needs initialization"
          }
          message={
            locale.currentLanguage.startsWith("zh")
              ? `“${
                  winePrefixNeedsInit()?.title ?? "该游戏"
                }”的独立 Wine 前缀不存在或尚未初始化（可能刚重置过）。直接启动只会生成一个空白的 Wine 环境，游戏可能无法正常运行。`
              : `The separate Wine prefix for ${
                  winePrefixNeedsInit()?.title ?? "this game"
                } is missing or not initialized (it may have just been reset). Launching now would only create an empty Wine environment, so the game may not run correctly.`
          }
          cancelLabel={locale.get("SETTING_CANCEL")}
          settingsLabel={
            locale.currentLanguage.startsWith("zh")
              ? "立即初始化并启动"
              : "Initialize and launch"
          }
          onCancel={() => setWinePrefixNeedsInit()}
          onOpenSettings={() => {
            const game = winePrefixNeedsInit();
            setWinePrefixNeedsInit();
            if (game) initializeGameWinePrefixAndLaunch(game);
          }}
        />

        <LaunchErrorModal
          opened={missingGameExecutableGame() != undefined}
          title={
            locale.currentLanguage.startsWith("zh")
              ? "游戏文件缺失"
              : "Game executable missing"
          }
          message={
            locale.currentLanguage.startsWith("zh")
              ? `“${
                  missingGameExecutableGame()?.title ?? "该游戏"
                }”的游戏可执行文件不存在或无法访问。请确认安装目录，或检查游戏文件完整性后再启动。`
              : `The game executable for ${
                  missingGameExecutableGame()?.title ?? "this game"
                } is missing or inaccessible. Verify the installation directory or check game file integrity before launching again.`
          }
          cancelLabel={locale.get("SETTING_CANCEL")}
          settingsLabel={
            locale.currentLanguage.startsWith("zh")
              ? "打开游戏设置"
              : "Open Game Settings"
          }
          alternateSettingsLabel={
            locale.currentLanguage.startsWith("zh")
              ? "检查完整性"
              : "Check Integrity"
          }
          onCancel={() => setMissingGameExecutableGame()}
          onOpenAlternateSettings={() => {
            const game = missingGameExecutableGame();
            setMissingGameExecutableGame();
            if (game) startCheckIntegrity(game);
          }}
          onOpenSettings={() => {
            const game = missingGameExecutableGame();
            setMissingGameExecutableGame();
            if (game) void openNativeSettings(game);
          }}
        />

        <GameCrashModal
          opened={crashedGame() != undefined}
          locale={locale}
          onIgnore={() => setCrashedGame()}
          onOpenSettings={() => {
            const game = crashedGame();
            setCrashedGame();
            if (game) void openNativeSettings(game);
          }}
        />

        <Show when={wineRecoveryChoice()} keyed>
          {missing => (
            <WineMissingModal
              locale={locale}
              missing={missing}
              onOpenSettings={() => {
                setWineRecoveryChoice();
                closeNativeSettings();
                setGlobalSettingsInitialTab(GLOBAL_SETTINGS_TAB.wine);
                setGlobalModalRoute("settings");
              }}
              onCancel={() => setWineRecoveryChoice()}
            />
          )}
        </Show>

        <Show when={initialWineSetup()} keyed>
          {setup => {
            return (
              <InitialWineSetupModal
                locale={locale}
                recommended={recommendedWine}
                defaultDistro={
                  setup.distributions.find(
                    distro => distro.id === wineDistroId
                  ) ?? recommendedWine
                }
                distributions={setup.distributions}
                onClose={() => setInitialWineSetup(undefined)}
                onConfirm={startInitializeWine}
              />
            );
          }}
        </Show>

        <GlobalModals
          route={globalModalRoute}
          onRouteChange={route => {
            setGlobalModalRoute(route);
            if (route != "settings")
              setGlobalSettingsInitialTab(GLOBAL_SETTINGS_TAB.general);
            if (route == null) void refreshThemeColor();
          }}
          settingsUI={GlobalConfigurationUI}
          settingsInitialTab={globalSettingsInitialTab}
          onOpenLogs={openLogs}
          actionDisabled={actionDisabled}
          locale={locale}
          channelCode={aboutChannelCode()}
          onCheckUpdate={onCheckUpdate}
        />

        <Show when={pullGame()}>
          {game => (
            <PullAnalysisDialog
              opened={pullsOpen()}
              onClose={() => setPullsOpen(false)}
              onArchiveStatusChange={setPullArchiveStatus}
              gameInstalled={
                selectedGame().client.installState() === "INSTALLED"
              }
              installDir={selectedGame().client.installDir()}
              executable={selectedGame().client.gameExecutable?.()}
              winePrefix={
                selectedGame().wineRef?.current?.prefix ?? baseWine.prefix
              }
              game={game()}
              title={selectedGame().title}
              chinese={locale.currentLanguage.startsWith("zh")}
              accent={themeHex()}
              accentText={themeText()}
            />
          )}
        </Show>

        <GameUninstallDialog />
      </div>
    );
  };
}
