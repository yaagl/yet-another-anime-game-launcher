import type { Aria2 } from "@aria2";
import { TaskFailedError, type TaskProgram } from "@tasks/task-program";
import { rmrf_dangerously } from "@runtime";
import { setKey } from "@runtime/storage";
import { dirname, join } from "path-browserify";
import { checkWine } from "./distro";
import type { WineDistribution, WineStatus } from "./distro";
import {
  configureWineEnvironmentProgram,
  confirmWinePrefixReset,
  installWineEnvironmentProgram,
  type WinePrefixResetConfirmation,
} from "./wine-install-program";
import { isWineDistroInstalled, uninstallWineDistro, type Wine } from "./wine";

export type WineEnvironmentServiceDependencies = {
  checkWine: (defaultWineDistroTag: string) => Promise<WineStatus>;
  isWineDistroInstalled: (distroId: string) => Promise<boolean>;
  uninstallWineDistro: (distroId: string) => Promise<void>;
  installWineEnvironmentProgram: typeof installWineEnvironmentProgram;
  configureWineEnvironmentProgram: typeof configureWineEnvironmentProgram;
  removePrefix: (path: string) => Promise<unknown>;
  confirmPrefixReset: WinePrefixResetConfirmation;
  /** Clears the persisted shared-environment markers after a reset. */
  clearWineState: () => Promise<void>;
};

const defaultDependencies: WineEnvironmentServiceDependencies = {
  checkWine,
  isWineDistroInstalled,
  uninstallWineDistro,
  installWineEnvironmentProgram,
  configureWineEnvironmentProgram,
  removePrefix: rmrf_dangerously,
  confirmPrefixReset: confirmWinePrefixReset,
  clearWineState: clearSharedWineState,
};

/** Forget the persisted shared-environment markers after a reset. */
export async function clearSharedWineState() {
  await setKey("wine_state", null);
  await setKey("wine_tag", null);
}

export async function checkWineEnvironment(
  defaultWineDistroTag: string
): Promise<WineStatus> {
  return defaultDependencies.checkWine(defaultWineDistroTag);
}

/**
 * Owns Wine-prefix lifecycle operations without coupling them to the app UI.
 * The app supplies its existing Wine instance and signal setter during composition.
 */
export function createWineEnvironmentService({
  aria2,
  wine,
  wineAbsPrefix,
  setWineInstalled,
  dependencies = defaultDependencies,
}: {
  aria2: Aria2;
  wine: Wine;
  wineAbsPrefix: string;
  setWineInstalled: (installed: boolean) => void;
  dependencies?: WineEnvironmentServiceDependencies;
}) {
  async function stopWine() {
    await wine.killAll();
    if (!(await wine.waitForWineServerExit({ timeoutMs: 5_000 }))) {
      throw new TaskFailedError(
        "Wine server did not exit; environment was not changed"
      );
    }
  }

  async function reset() {
    await stopWine();
    await dependencies.removePrefix(wineAbsPrefix);
    // Per-game prefixes are rebuilt on demand, so resetting the environment
    // removes them together with the global prefix.
    await dependencies.removePrefix(
      join(dirname(wineAbsPrefix), "wineprefixes")
    );
    await dependencies.clearWineState();
    setWineInstalled(false);
  }

  async function* initialize(
    wineDistro: WineDistribution,
    beforeActivate?: () => Promise<void>
  ): TaskProgram {
    yield* dependencies.installWineEnvironmentProgram({
      aria2,
      wineAbsPrefix,
      wineDistro,
      activate: false,
      finishMessage: false,
      confirmPrefixReset: dependencies.confirmPrefixReset,
      removePrefix: dependencies.removePrefix,
    });
    yield ["setStateText", "CONFIGURING_ENVIRONMENT"];
    yield ["setUndeterminedProgress"];
    yield* dependencies.configureWineEnvironmentProgram({
      aria2,
      wineAbsPrefix,
      wineDistro,
      beforeActivate,
      confirmPrefixReset: dependencies.confirmPrefixReset,
      removePrefix: dependencies.removePrefix,
    });
    await wine.setDistribution(wineDistro);
    setWineInstalled(true);
  }

  async function* enable(wineDistro: WineDistribution): TaskProgram {
    if (!(await dependencies.isWineDistroInstalled(wineDistro.id))) {
      throw new TaskFailedError(
        `Wine distribution has not been downloaded: ${wineDistro.id}`
      );
    }
    // A Wine prefix cannot safely move between distributions while a server
    // from the previous one remains attached. The UI blocks this action while
    // a game is running, so this only removes stale prefix processes.
    await stopWine();
    yield ["setStateText", "CONFIGURING_ENVIRONMENT"];
    yield ["setUndeterminedProgress"];
    yield* dependencies.configureWineEnvironmentProgram({
      aria2,
      wineAbsPrefix,
      wineDistro,
      confirmPrefixReset: dependencies.confirmPrefixReset,
      removePrefix: dependencies.removePrefix,
    });
    await wine.setDistribution(wineDistro);
    setWineInstalled(true);
  }

  async function* download(
    wineDistro: WineDistribution,
    downloadKey?: string
  ): TaskProgram {
    yield* dependencies.installWineEnvironmentProgram({
      aria2,
      wineAbsPrefix,
      wineDistro,
      activate: false,
      downloadKey,
    });
  }

  async function* uninstall(wineDistro: WineDistribution): TaskProgram {
    yield ["setStateText", "UNINSTALLING_ENVIRONMENT"];
    yield ["setUndeterminedProgress"];
    await dependencies.uninstallWineDistro(wineDistro.id);
    yield ["setStateText", "INSTALL_DONE"];
  }

  return { reset, initialize, download, enable, uninstall };
}
