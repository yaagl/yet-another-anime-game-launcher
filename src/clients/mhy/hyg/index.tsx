import { Divider } from "@hope-ui/solid";
import { batch, createSignal } from "solid-js";
import { createStore } from "solid-js/store";
import { join, normalize } from "path-browserify";
import type {
  ChannelClient,
  ChannelClientConfigUI,
} from "../../../channel-client";
import { fileOrDirExists, readFile } from "@platform/neutralino";
import { createStorage } from "@runtime/storage";
import type { Server } from "@constants";
import { isWineRuntimeReady } from "@wine/distro";
import { checkAndDownloadDXMT, isDXMTInstalled } from "@wine/runtime-resources";
import type { SophonOnlineGameInfo } from "@sophon";
import { getSophonClient } from "../../../integrations/sophon-sidecar";
import { isNewerGameVersion, readGameVersion } from "../../game-version";
import type { CreateClientOptions } from "../../shared";
import {
  CN_ADV_URL,
  CN_COMPANY_NAME,
  CN_UPDATE_URL,
  HYG_CN_HOMEPAGE,
  HYG_CN_ICON,
  HYG_CN_LIBRARY_TITLE,
  HYG_CPS,
  HYG_DATA_DIR,
  HYG_EXECUTABLE,
  HYG_OS_HOMEPAGE,
  HYG_OS_ICON,
  HYG_OS_LIBRARY_TITLE,
  HYG_PROGRAM_NAME,
  OS_ADV_URL,
  OS_UPDATE_URL,
} from "../../secret";
import { getGameUserDataFolder } from "../../game-data-paths";
import {
  getLatestLauncherContent,
  mapBackgroundsToUiContent,
} from "../hyp-connect";
import {
  hasRuntimeReplacementJournal,
  patchRevertProgram,
  revertRuntimeReplacements,
} from "../patch";
import { createSophonGame, sophonPredownloadVersion } from "../sophon-game";
import createBlockNet from "../hk4e/config/block-net";
import createRuntimeReplacement from "../hk4e/config/runtime-replacement";
import createResolution from "../nap/config/resolution";
import {
  launchHygProgram,
  restoreHygRuntimeFiles,
} from "./program-launch-game";
import { readHygInstallConfig } from "./install-config";
import { TaskFailedError } from "@tasks/task-program";

export const HYG_NAMESPACED_STORAGE_KEYS = [
  "config_reshade",
  "config_block_net_rules",
];
const activeInstallTargets = new Set<string>();

function installTargetKey(directory: string) {
  return normalize(directory).replace(/\/$/, "").normalize("NFC");
}

function launcherWebLink(link: string) {
  try {
    const url = new URL(link);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    // The official feed can omit an external destination.
  }
  return "";
}

export async function createHygChannelClient(
  region: "cn" | "os",
  {
    aria2,
    locale,
    wine,
    storage = createStorage(`hyg${region}`, HYG_NAMESPACED_STORAGE_KEYS),
  }: CreateClientOptions
): Promise<ChannelClient> {
  const cn = region === "cn";
  const server: Server = {
    id: cn ? "hyg_cn" : "hyg_global",
    update_url: cn ? CN_UPDATE_URL : OS_UPDATE_URL,
    adv_url: cn ? CN_ADV_URL : OS_ADV_URL,
    channel_id: 1,
    subchannel_id: cn ? 1 : 0,
    cps: HYG_CPS,
    dataDir: HYG_DATA_DIR,
    executable: HYG_EXECUTABLE,
    THE_REAL_COMPANY_NAME: CN_COMPANY_NAME,
    product_name: HYG_PROGRAM_NAME,
    patched: [],
    removed: [],
    hosts: "",
    added: [],
  };
  const sophon = createSophonGame(server, locale, storage, "hyg", region);
  const [installDir, setInstallDir] = createSignal(
    await storage.getKeyOrDefault("game_install_dir", "")
  );
  const [installed, setInstalled] = createSignal(false);
  const [installedVersion, setInstalledVersion] = createSignal("0.0.0");
  const [info, setInfo] = createSignal<SophonOnlineGameInfo>();
  const [predownloaded, setPredownloaded] = createSignal(
    await storage.getKeyOrDefault("predownloaded_all", "")
  );
  const [predownloadDismissed, setPredownloadDismissed] = createSignal(false);
  const [dxmtReady, setDxmtReady] = createSignal(await isDXMTInstalled());
  const latestVersion = () => info()?.version ?? "0.0.0";
  const predownloadVersion = () =>
    sophonPredownloadVersion(info(), installedVersion());

  const launcherData = await getLatestLauncherContent(locale, server, {
    deferContent: true,
  }).catch(() => undefined);
  const backgrounds = mapBackgroundsToUiContent(
    launcherData?.backgrounds ?? []
  );
  const [uiContent, setUiContent] = createStore<ChannelClient["uiContent"]>({
    url: cn ? HYG_CN_HOMEPAGE : HYG_OS_HOMEPAGE,
    iconImage: cn ? HYG_CN_ICON : HYG_OS_ICON,
    channelName: launcherData
      ? undefined
      : cn
      ? HYG_CN_LIBRARY_TITLE
      : HYG_OS_LIBRARY_TITLE,
    ...backgrounds[0],
    backgrounds,
    launcherIconButtons: launcherData?.launcherIconButtons.map(icon => ({
      ...icon,
      link: launcherWebLink(icon.link),
    })),
    launcherContentLoaded: !launcherData?.loadContent,
  });

  async function installConfig(directory: string) {
    const contents = await readFile(join(directory, "config.ini")).catch(
      () => ""
    );
    return readHygInstallConfig(contents);
  }

  async function checkInstallRegion(directory: string) {
    if (!directory) return;
    const config = await installConfig(directory);
    if (config.region && config.region !== region) {
      throw new TaskFailedError(
        locale.currentLanguage.startsWith("zh")
          ? "所选目录为另一个地区的安装目录。请选择此地区专用的目录。"
          : "This directory belongs to another region. Choose a separate installation directory for this region."
      );
    }
  }

  function reserveInstallTarget(directory: string) {
    const key = installTargetKey(directory);
    if (activeInstallTargets.has(key)) {
      throw new TaskFailedError(
        locale.currentLanguage.startsWith("zh")
          ? "已有安装任务正在使用此目录。"
          : "An installation task is already using this directory."
      );
    }
    activeInstallTargets.add(key);
    return () => activeInstallTargets.delete(key);
  }

  async function refreshInstalledState(directory: string) {
    const config = directory && (await installConfig(directory));
    const exists = Boolean(
      config &&
        (!config.region || config.region === region) &&
        (await fileOrDirExists(join(directory, server.executable)))
    );
    let version: string | null = null;
    if (exists && config) {
      version = config.version;
      if (!version) {
        version = readGameVersion(
          await getSophonClient(region)
            .then(client => client.detectInstalledVersion("hyg", directory))
            .catch(() => undefined)
        );
      }
    }
    if (directory !== installDir()) return;
    batch(() => {
      setInstalled(exists);
      setInstalledVersion(version ?? "0.0.0");
    });
  }

  async function updateInstallDirectory(directory: string) {
    await storage.setKey("game_install_dir", directory || null);
    setInstallDir(directory);
    await refreshInstalledState(directory);
  }

  async function requestOnlineInfo(directory: string) {
    const result = await sophon.online(directory);
    if (directory === installDir()) setInfo(result);
    return result;
  }

  async function* continueInstall() {
    if (wine.attributes.renderBackend === "dxmt") {
      yield* checkAndDownloadDXMT(aria2, storage.namespace);
      setDxmtReady(true);
    }
  }

  const userData = getGameUserDataFolder(server.id);
  await refreshInstalledState(installDir());
  if (installed()) {
    await requestOnlineInfo(installDir()).catch(() => undefined);
  }
  return {
    installState: () => (installed() ? "INSTALLED" : "NOT_INSTALLED"),
    installDir,
    gameExecutable: () => server.executable,
    gameLogLocations: [
      {
        root: "wine-prefix",
        path: `yaaglm-logs/${server.id}`,
        recursive: true,
        extensions: [".log"],
      },
      ...(userData
        ? [
            {
              root: "wine-user" as const,
              path: `AppData/LocalLow/${userData}/Player.log`,
            },
          ]
        : []),
    ],
    gameVersion: installedVersion,
    latestVersion,
    uiContent,
    async hydrateUiContent() {
      if (!launcherData?.loadContent) return;
      try {
        const { banners, posts, social_media_list } =
          await launcherData.loadContent();
        setUiContent({
          banners: banners.map(banner => ({
            ...banner,
            image: {
              ...banner.image,
              link: launcherWebLink(banner.image.link),
            },
          })),
          posts: posts.map(post => ({
            ...post,
            link: launcherWebLink(post.link),
          })),
          social_media_list: social_media_list.map(social => ({
            ...social,
            icon: { ...social.icon, link: launcherWebLink(social.icon.link) },
            links: (social.links ?? []).map(link => ({
              ...link,
              link: launcherWebLink(link.link),
            })),
          })),
        });
      } finally {
        setUiContent("launcherContentLoaded", true);
      }
    },
    predownloadVersion,
    showPredownloadPrompt: () => {
      const version = predownloadVersion();
      return (
        !!version && version !== predownloaded() && !predownloadDismissed()
      );
    },
    dismissPredownload: () => setPredownloadDismissed(true),
    updateRequired: () =>
      Boolean(info()?.needs_resume) ||
      isNewerGameVersion(latestVersion(), installedVersion()),
    runtimeReady: () => isWineRuntimeReady(wine.attributes, dxmtReady()),
    supportedWineRenderBackends: ["dxmt", "d3dmetal"],
    async refreshRuntimeReady() {
      setDxmtReady(await isDXMTInstalled());
    },
    continueInstall,
    async installOptions(directory) {
      await checkInstallRegion(directory);
      return sophon.installOptions(directory);
    },
    async integrityOptions(directory) {
      await checkInstallRegion(directory);
      return sophon.integrityOptions(directory);
    },
    async *install(directory, options, skipVerification, importVerification) {
      const release = reserveInstallTarget(directory);
      try {
        await checkInstallRegion(directory);
        await restoreHygRuntimeFiles(directory, wine, locale);
        const onlineInfo = await requestOnlineInfo(directory);
        yield* sophon.install(
          directory,
          onlineInfo,
          options,
          skipVerification,
          importVerification
        );
        await updateInstallDirectory(directory);
        setInfo({ ...onlineInfo, needs_resume: false });
        yield* continueInstall();
      } finally {
        release();
      }
    },
    async *predownload() {
      const directory = installDir();
      await checkInstallRegion(directory);
      await restoreHygRuntimeFiles(directory, wine, locale);
      await requestOnlineInfo(directory);
      const target = predownloadVersion();
      if (!target) return;
      yield* sophon.predownload(directory, installedVersion(), target);
      setPredownloaded(target);
    },
    async *update() {
      const directory = installDir();
      await checkInstallRegion(directory);
      await restoreHygRuntimeFiles(directory, wine, locale);
      const onlineInfo = await requestOnlineInfo(directory);
      yield* sophon.update(directory, installedVersion(), onlineInfo.version);
      await refreshInstalledState(directory);
      setInfo({ ...onlineInfo, needs_resume: false });
    },
    async *checkIntegrity(directory = installDir(), selection) {
      const release = reserveInstallTarget(directory);
      try {
        await checkInstallRegion(directory);
        await restoreHygRuntimeFiles(directory, wine, locale);
        yield* sophon.repair(
          directory,
          directory === installDir()
            ? readGameVersion(installedVersion()) ?? undefined
            : undefined,
          selection
        );
        await updateInstallDirectory(directory);
        setInfo(current => current && { ...current, needs_resume: false });
      } finally {
        release();
      }
    },
    async changeInstallDir(directory) {
      await checkInstallRegion(directory);
      const currentDirectory = installDir();
      await restoreHygRuntimeFiles(currentDirectory, wine, locale);
      if (directory && directory !== currentDirectory) {
        await restoreHygRuntimeFiles(directory, wine, locale);
      }
      setInfo(undefined);
      await updateInstallDirectory(directory);
      if (installed()) {
        await requestOnlineInfo(installDir()).catch(() => undefined);
      }
    },
    async *launch(config) {
      await checkInstallRegion(installDir());
      yield* continueInstall();
      yield* launchHygProgram({
        aria2,
        gameDir: installDir(),
        config,
        locale,
        server,
        storage,
        wine,
      });
    },
    async *init(config) {
      if (!installed()) return;
      const directory = installDir();
      const pendingReplacements = await hasRuntimeReplacementJournal(directory);
      const patched = await storage.getKeyOrDefault("patched", "");
      if (!pendingReplacements && !patched) return;
      // A prior launcher may have left the game running. Keep its runtime
      // files available until Wine has released the prefix.
      if (!(await wine.waitForWineServerExit({ timeoutMs: 5_000 }))) return;
      if (pendingReplacements) await revertRuntimeReplacements(directory);
      if (patched) {
        try {
          yield* patchRevertProgram(directory, wine, server, config, storage);
        } finally {
          if (wine.attributes.renderBackend === "dxmt") {
            await wine.clearNVExtension();
          }
        }
      }
    },
    async createConfig(locale, config): Promise<ChannelClientConfigUI> {
      const [Resolution] = await createResolution({ locale, config, storage });
      const [TemporaryHosts] = await createBlockNet({
        locale,
        config,
        defaultHostsText: "",
        storage,
      });
      const [RuntimeReplacement] = await createRuntimeReplacement({
        locale,
        config,
        gameInstallDir: installDir,
        storage,
        migrateLegacy: false,
        allowImmediateRestore: false,
      });
      return {
        launch: props => (
          <>
            <TemporaryHosts
              onOpenGlobalSettings={props?.onOpenGlobalSettings}
            />
            <Divider />
            <RuntimeReplacement />
          </>
        ),
        video: () => <Resolution />,
      };
    },
  };
}
