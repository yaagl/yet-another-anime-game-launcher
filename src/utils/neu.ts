import { join } from "path-browserify";
import { build, CommandSegments, rawString } from "./command-builder";
import { wait } from "./helper";

export function resolve(path: string): string {
  if (!path.startsWith("/")) {
    path = join(
      import.meta.env.PROD
        ? window.NL_PATH
        : join(window.NL_CWD, window.NL_PATH),
      path
    );
    // await Neutralino.os.showMessageBox("1", command, "OK");
    if (!path.startsWith("/") || path == "/")
      throw new Error("Assertation failed " + path);
  }
  return path;
}

export async function exec(
  segments: CommandSegments,
  env?: { [key: string]: string },
  sudo = false,
  log_redirect: string | undefined = undefined
): Promise<Neutralino.os.ExecCommandResult> {
  const cmd = build(
    [...segments, ...(log_redirect ? [rawString("&>"), log_redirect] : [])],
    env
  );
  await log(sudo ? runInSudo(cmd) : cmd);
  const ret = await Neutralino.os.execCommand(sudo ? runInSudo(cmd) : cmd, {});
  if (ret.exitCode != 0) {
    throw new Error(
      `Command return non-zero code (${ret.exitCode}) \n${cmd}\nStdOut:\n${ret.stdOut}\nStdErr:\n${ret.stdErr}`
    );
  }
  return ret;
}

export async function exec2(
  segments: CommandSegments,
  env?: { [key: string]: string },
  sudo = false,
  log_redirect: string | undefined = undefined
): Promise<Neutralino.os.ExecCommandResult> {
  const cmd = build(
    [...segments, ...(log_redirect ? [rawString("&>"), log_redirect] : [])],
    env
  );
  await log(cmd);
  const { id, pid } = await Neutralino.os.spawnProcess(cmd);
  return await new Promise((res, rej) => {
    const handler: Neutralino.events.Handler<
      Neutralino.os.SpawnProcessResult
    > = event => {
      if (!event) return;
      let stdErr = "",
        stdOut = "";
      if (event.detail.id == id) {
        if (event.detail["action"] == "exit") {
          const exit = Number(event.detail["data"]);
          if (exit == 0) {
            res({
              pid,
              exitCode: exit,
              stdErr,
              stdOut,
            });
          } else {
            rej(
              new Error(
                `Command return non-zero code (${exit}) \n${cmd}\nStdOut:\n${stdOut}\nStdErr:\n${stdErr}`
              )
            );
          }

          Neutralino.events.off("spawnedProcess", handler);
        } else if (event.detail["action"] == "stdOut") {
          stdOut += event.detail["data"];
        } else if (event.detail["action"] == "stdErr") {
          stdErr += event.detail["data"];
        }
      }
    };
    Neutralino.events.on("spawnedProcess", handler);
  });
}

export function runInSudo(cmd: string) {
  return build([
    "osascript",
    "-e",
    [
      "do",
      "shell",
      "script",
      `"${`${cmd}`.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`,
      "with",
      "administrator",
      "privileges",
    ].join(" "),
  ]);
}

export function tar_extract(src: string, dst: string) {
  return exec(["tar", "-zxvf", src, "-C", dst]);
}

export function tar_extract_directory(
  src: string,
  dst: string,
  dir: string,
  isXZ: boolean
) {
  const stripCount = dir.split("/").length;
  return exec([
    "tar",
    `--strip-components=${stripCount}`,
    "-C",
    dst,
    isXZ ? "-Jxvf" : "-zxvf",
    src,
    dir,
  ]);
}

export async function spawn(
  segments: CommandSegments,
  env?: { [key: string]: string }
) {
  const cmd = build(segments, env);
  await log(cmd);
  const { pid, id } = await Neutralino.os.spawnProcess(cmd);
  // await Neutralino.os.
  await log(pid + "");
  await log(cmd);
  return { pid, id };
}

export async function getKey(key: string): Promise<string> {
  return await Neutralino.storage.getData(key);
}

export async function getKeyOrDefault(
  key: string,
  defaultValue: string
): Promise<string> {
  try {
    return await getKey(key);
  } catch {
    return defaultValue;
  }
}

export async function setKey(key: string, value: string | null) {
  return await Neutralino.storage.setData(key, value);
}

export function log(message: string) {
  return Neutralino.debug.log(message, "INFO");
}

export function warn(message: string) {
  return Neutralino.debug.log(message, "WARNING");
}

export function logerror(message: string) {
  return Neutralino.debug.log(message, "ERROR");
}

export function restart() {
  return Neutralino.app.restartProcess();
}

export async function fatal(error: unknown) {
  await Neutralino.os.showMessageBox(
    "Fatal error",
    `${error instanceof Error ? String(error) : JSON.stringify(error)}`,
    "OK"
  );
  await shutdown();
  await exit(-1);
}

export async function appendFile(path: string, content: string) {
  await Neutralino.filesystem.appendFile(resolve(path), content);
}

export async function forceMove(source: string, destination: string) {
  return await exec([
    "mv",
    "-f",
    `${resolve(source)}`,
    `${resolve(destination)}`,
  ]);
}

export async function cp(source: string, destination: string) {
  return await exec([
    "cp",
    "-p",
    `${resolve(source)}`,
    `${resolve(destination)}`,
  ]);
}

export async function rmrf_dangerously(target: string) {
  return await exec(["rm", "-rf", target]);
}

export async function prompt(title: string, message: string) {
  const out = await Neutralino.os.showMessageBox(title, message, "YES_NO");
  return out == "YES";
}

export async function promptUpdate(
  title: string,
  message: string,
  cancelText: string,
  ignoreText: string,
  updateText: string
) {
  try {
    const script = `button returned of (display dialog "${message.replaceAll(
      '"',
      '\\"'
    )}" with title "${title.replaceAll(
      '"',
      '\\"'
    )}" buttons {"${ignoreText}", "${cancelText}", "${updateText}"} default button "${updateText}")`;
    const ret = await Neutralino.os.execCommand(`osascript -e '${script}'`, {});
    const val = ret.stdOut.trim();
    if (val === updateText) return "UPDATE";
    if (val === ignoreText) return "IGNORE";
    return "CANCEL";
  } catch (e) {
    const out = await Neutralino.os.showMessageBox(
      title,
      message,
      "YES_NO_CANCEL"
    );
    if (out == "YES") return "UPDATE";
    if (out == "NO") return "IGNORE";
    return "CANCEL";
  }
}

export async function alert(title: string, message: string) {
  return await Neutralino.os.showMessageBox(title, message, "OK");
}

export async function openDir(title: string) {
  const out = await Neutralino.os.showFolderDialog(title, {});
  return out;
}

export async function readFile(path: string) {
  return await Neutralino.filesystem.readFile(resolve(path));
}

export async function readBinary(path: string) {
  return await Neutralino.filesystem.readBinaryFile(resolve(path));
}

export async function readAllLines(path: string) {
  const content = await Neutralino.filesystem.readFile(resolve(path));
  if (content.indexOf("\r\n") >= 0) {
    return content.split("\r\n");
  }
  return content.split("\n");
}

export async function readAllLinesIfExists(path: string) {
  try {
    await stats(resolve(path));
  } catch {
    return [];
  }
  const content = await Neutralino.filesystem.readFile(resolve(path));
  if (content.indexOf("\r\n") >= 0) {
    return content.split("\r\n");
  }
  return content.split("\n");
}

export async function writeBinary(path: string, data: ArrayBuffer) {
  return await Neutralino.filesystem.writeBinaryFile(resolve(path), data);
}

export async function writeFile(path: string, data: string) {
  return await Neutralino.filesystem.writeFile(resolve(path), data);
}

export async function removeFile(path: string) {
  return await Neutralino.filesystem.removeFile(resolve(path));
}

export async function removeFileIfExists(path: string) {
  try {
    await stats(resolve(path));
  } catch {
    return;
  }
  return await Neutralino.filesystem.removeFile(resolve(path));
}

export async function stats(path: string) {
  return await Neutralino.filesystem.getStats(resolve(path));
}

export async function fileOrDirExists(path: string) {
  try {
    await stats(path);
    return true;
  } catch {
    return false;
  }
}

export async function env(key: string) {
  return Neutralino.os.getEnv(key);
}

export async function exit(exitCode = 0) {
  if (window.NL_OS === "Darwin") {
    // Avoid Neutralino's macOS window teardown crash after cleanup.
    await wait(100);
    return Neutralino.app.killProcess();
  }
  return Neutralino.app.exit(exitCode);
}

export function getMemoryInfo() {
  return Neutralino.computer.getMemoryInfo();
}

export function getCPUInfo() {
  return Neutralino.computer.getCPUInfo();
}

export async function getDisplayRefreshRate(): Promise<number> {
  try {
    const displays = await Neutralino.computer.getDisplays();
    const primary = displays.find(d => d.refreshRate > 0);
    if (primary && primary.refreshRate > 0) {
      return Math.round(primary.refreshRate);
    }
  } catch {
    // fallback below
  }
  return 60;
}

export function getDefaultPreferredMaxFrameRate(refreshRate: number): number {
  const rate =
    Number.isFinite(refreshRate) && refreshRate > 0
      ? Math.round(refreshRate)
      : 60;
  return Math.ceil(rate / Math.max(1, Math.floor(rate / 60)));
}

export async function resolvePreferredMaxFrameRate(config: {
  maxFrameRateCustom?: boolean;
  maxFrameRate?: string;
}): Promise<number> {
  if (config.maxFrameRateCustom) {
    const customRefreshRate = Number(config.maxFrameRate);
    if (Number.isFinite(customRefreshRate)) {
      if (customRefreshRate <= 0) {
        return 0;
      }
      return getDefaultPreferredMaxFrameRate(customRefreshRate);
    }
  }
  return 60;
}

export function open(url: string) {
  return Neutralino.os.open(url);
}

export async function readDir(path: string) {
  return await Neutralino.filesystem.readDirectory(resolve(path));
}

export async function copyFilesToClipboard(paths: string[]) {
  if (paths.length === 0) {
    throw new Error("No files to copy to clipboard");
  }
  const script =
    'ObjC.import("AppKit"); function run(argv) { const pb = $.NSPasteboard.generalPasteboard; pb.clearContents; const urls = $.NSMutableArray.alloc.init; for (const p of argv) { urls.addObject($.NSURL.fileURLWithPath($(p))); } if (pb.writeObjects(urls) === false) { throw new Error("Failed to write files to pasteboard"); } pb.setPropertyListForType(argv, $.NSFilenamesPboardType); }';
  await exec([
    "/usr/bin/osascript",
    "-l",
    "JavaScript",
    "-e",
    script,
    ...paths,
  ]);
}

export const sha1sum = async (message: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer)); // convert buffer to byte array
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join(""); // convert bytes to hex string
  return hashHex;
};

const hooks: Array<(forced: boolean) => Promise<boolean>> = [];

export function addTerminationHook(fn: (forced: boolean) => Promise<boolean>) {
  hooks.push(fn);
  return () => {
    const index = hooks.indexOf(fn);
    if (index !== -1) {
      hooks.splice(index, 1);
    }
  };
}

// ??
export async function GLOBAL_onClose(forced: boolean) {
  for (const hook of [...hooks].reverse()) {
    if (!(await hook(forced)) && !forced) {
      return false; // aborted
    }
  }
  return true;
}

export async function shutdown() {
  for (const hook of [...hooks].reverse()) {
    await hook(true);
  }
}

let relaunching = false;

export async function _safeRelaunch() {
  if (relaunching) return;
  relaunching = true;
  let handoffPID = 0;
  try {
    const launch = import.meta.env.PROD
      ? ["/usr/bin/open", "-n", await Neutralino.os.getEnv("PATH_LAUNCH")]
      : window.NL_ARGS;
    if (!launch[0] || (import.meta.env.PROD && !launch[2]))
      throw new Error("Launcher path is missing");
    await shutdown();
    // Reopen only after the old launcher exits, with its arguments intact.
    const command = [
      "/usr/bin/nohup",
      "/bin/sh",
      "-c",
      'while kill -0 "$1" 2>/dev/null; do sleep 0.1; done; shift; exec "$@"',
      "yaagl-restart",
      String(window.NL_PID),
      ...launch,
    ]
      .map(arg => `'${arg.replaceAll("'", "'\\''")}'`)
      .join(" ");
    const { pid } = await Neutralino.os.execCommand(
      `exec ${command} </dev/null >/dev/null 2>&1`,
      { background: true }
    );
    handoffPID = pid;
    await exit(0);
  } catch (error) {
    if (handoffPID > 0) {
      await Neutralino.os
        .execCommand(build(["kill", String(handoffPID)]))
        .catch(() => undefined);
    }
    throw error;
  } finally {
    relaunching = false;
  }
}
