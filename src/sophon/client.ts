import { SophonRpcClient } from "@sophon-rpc";
import { addTerminationHook, log, resolve } from "@utils";

let client: SophonRpcClient | undefined;
let clientDebugLogging = false;
let pending: Promise<unknown> = Promise.resolve();

addTerminationHook(async () => {
  await client?.close();
  return true;
});

// Serialized so concurrent callers never start or close the process twice.
export function getSophonClient(
  debugLogging = false
): Promise<SophonRpcClient> {
  const next = pending.then(() => acquire(debugLogging));
  pending = next.catch(() => undefined);
  return next;
}

// A slow reply is not a dead process: only the transport's exit closes a client.
async function acquire(debugLogging: boolean) {
  if (client && !client.isClosed && clientDebugLogging === debugLogging)
    return client;
  await client?.close();
  client = undefined;
  const started = await SophonRpcClient.stdio(
    resolve("./sidecar/sophon/SophonCLI"),
    [
      "--progress-snapshots-only",
      "--manifest-cache-dir",
      resolve("./sophon/manifests"),
      "--log-file",
      resolve("./sophon.log"),
      "--log-level",
      debugLogging ? "debug" : "info",
    ],
    {
      onStderr: text => log(text),
      onNotificationError: error => log(String(error)),
    }
  );
  try {
    await started.call("rpc.discover", {}, { timeoutMs: 5000 });
  } catch (error) {
    await started.close();
    throw error;
  }
  client = started;
  clientDebugLogging = debugLogging;
  return started;
}
