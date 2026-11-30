import { afterEach, describe, expect, it, vi } from "vitest";
import type { DownloadStream } from "@download/types";
import {
  attachDownloadStream,
  beginDownloadTask,
  detachDownloadStream,
  endDownloadTask,
  getDownloadTasks,
  resolveDownloadTaskId,
  updateDownloadStream,
  updateDownloadTaskOverall,
  updateDownloadTaskPhase,
} from "@download/task-registry";

const createdTasks: string[] = [];

function createTask(title = "Game 1.0.0") {
  const id = beginDownloadTask({ title, key: "game" });
  createdTasks.push(id);
  return id;
}

function makeStream(
  ownerTaskId: string,
  overrides: Partial<DownloadStream> = {}
): DownloadStream {
  return {
    id: "stream",
    kind: "aria2",
    taskId: "backend-task",
    ownerTaskId,
    key: "game",
    title: "part-1.zip",
    status: "active",
    progress: 25,
    speed: 1024,
    downloaded: 25,
    total: 100,
    canPause: true,
    canResume: true,
    canCancel: true,
    pause: async () => undefined,
    resume: async () => undefined,
    cancel: async () => undefined,
    setSpeedLimit: async () => undefined,
    ...overrides,
  };
}

afterEach(() => {
  for (const id of createdTasks.splice(0)) endDownloadTask(id);
  vi.restoreAllMocks();
});

describe("download task snapshots", () => {
  it("can show a configuration task before a download stream starts", () => {
    const taskId = beginDownloadTask({
      title: "Initialize environment",
      key: "game",
      showImmediately: true,
    });
    createdTasks.push(taskId);

    expect(getDownloadTasks()).toHaveLength(1);
    expect(getDownloadTasks()[0]).toMatchObject({
      id: taskId,
      title: "Initialize environment",
      status: "active",
      indeterminate: true,
    });
  });

  it("keeps task-wide totals separate from the current aria2 file", () => {
    const taskId = createTask();
    const stream = makeStream(taskId);
    attachDownloadStream(stream);
    updateDownloadTaskOverall(taskId, {
      progress: 40,
      downloaded: 400,
      total: 1000,
      totalKnown: true,
    });

    const task = getDownloadTasks()[0];
    expect(task).toMatchObject({
      id: taskId,
      title: "Game 1.0.0",
      progress: 40,
      downloaded: 400,
      total: 1000,
      indeterminate: false,
    });
    expect(task.files).toHaveLength(1);
    expect(task.files[0]).toMatchObject({ name: "part-1.zip", progress: 25 });
    expect(task.currentFile).toBe("part-1.zip");
  });

  it("shows the runtime archive and its bytes during a parent task's initialization", () => {
    const taskId = createTask();
    const scan = makeStream(taskId, {
      id: "sophon",
      kind: "sophon",
      phaseKind: "verifying",
      currentFile: "data.blk",
    });
    attachDownloadStream(scan);
    updateDownloadStream(scan);
    updateDownloadTaskPhase(taskId, "Verifying", false, "data.blk");
    expect(getDownloadTasks()[0].currentFile).toBe("data.blk");
    detachDownloadStream(scan);

    updateDownloadTaskPhase(taskId, "Initializing", false);
    const runtime = makeStream(taskId, {
      runtime: true,
      title: "dxmt-runtime.zip",
      downloaded: 8,
      total: 16,
      progress: 50,
    });
    attachDownloadStream(runtime);
    expect(getDownloadTasks()[0]).toMatchObject({
      phase: "Initializing",
      phaseKind: "transferring",
      transferring: true,
      currentFile: "dxmt-runtime.zip",
      downloaded: 8,
      total: 16,
      progress: 50,
      files: [expect.objectContaining({ name: "dxmt-runtime.zip" })],
    });
    detachDownloadStream(runtime);
    expect(getDownloadTasks()[0].currentFile).toBeUndefined();
  });

  it("keeps one minute of aria2 speed samples across files and skips paused streams", () => {
    const clock = vi.spyOn(performance, "now").mockReturnValue(0);
    const taskId = createTask();
    const stream = makeStream(taskId);
    attachDownloadStream(stream);
    updateDownloadStream(stream);

    clock.mockReturnValue(100);
    updateDownloadStream(stream);
    clock.mockReturnValue(1000);
    updateDownloadStream({ ...stream, speed: 2048 });
    clock.mockReturnValue(2000);
    updateDownloadStream({ ...stream, status: "paused" });
    detachDownloadStream(stream);

    expect(getDownloadTasks()[0].aria2History).toEqual([
      { time: 0, values: { "common.network": 1024 } },
      { time: 1, values: { "common.network": 2048 } },
    ]);

    const nextFile = makeStream(taskId, { id: "next-file", speed: 4096 });
    clock.mockReturnValue(61_000);
    attachDownloadStream(nextFile);
    updateDownloadStream(nextFile);
    expect(getDownloadTasks()[0].aria2History).toEqual([
      { time: 1, values: { "common.network": 2048 } },
      { time: 61, values: { "common.network": 4096 } },
    ]);
  });

  it("uses the Wine icon while the task owns the Wine archive stream", () => {
    const taskId = createTask();
    const stream = makeStream(taskId, { icon: "wine" });
    attachDownloadStream(stream);
    expect(getDownloadTasks()[0].icon).toBe("wine");
    detachDownloadStream(stream);
    expect(getDownloadTasks()[0].icon).toBeUndefined();
  });

  it("shows at most eight concurrent Sophon files", () => {
    const taskId = createTask();
    const stream = makeStream(taskId, {
      kind: "sophon",
      files: Array.from({ length: 10 }, (_, index) => ({
        id: `file-${index}`,
        name: `file-${index}.bin`,
        progress: index,
        speed: 100,
        downloaded: index,
        total: 100,
      })),
    });
    attachDownloadStream(stream);
    updateDownloadStream(stream);

    const task = getDownloadTasks()[0];
    expect(task.engines).toEqual(["sophon"]);
    expect(task.files).toHaveLength(8);
    expect(task.files[7].name).toBe("file-7.bin");
  });

  it("keeps mixed-engine files and associates activity with its Sophon operation", () => {
    const id = createTask();
    const aria = makeStream(id);
    const sophon = makeStream(id, {
      id: "sophon:swift-operation",
      kind: "sophon",
      files: [
        {
          id: "bundle",
          name: "bundle-1",
          progress: 50,
          speed: 500,
          downloaded: 50,
          total: 100,
        },
      ],
      sophonActivity: {
        id: "swift-operation",
        kind: "repair",
        predownload: false,
        status: "running",
        history: [{ time: 1, values: { "common.network": 500 } }],
      },
    });
    attachDownloadStream(aria);
    attachDownloadStream(sophon);
    const [task] = getDownloadTasks();
    expect(task.engines).toEqual(["aria2", "sophon"]);
    expect(task.files.map(file => file.name)).toEqual([
      "part-1.zip",
      "bundle-1",
    ]);
    expect(task.sophonActivities?.get(sophon.id)?.history).toEqual(
      sophon.sophonActivity?.history
    );
    expect(task).toMatchObject({ canPause: true, canCancel: true });

    detachDownloadStream(sophon);
    expect(getDownloadTasks()[0].sophonActivities).toBeUndefined();
    expect(getDownloadTasks()[0].files.map(file => file.name)).toEqual([
      "part-1.zip",
    ]);
  });

  it("uses stream state for the badge and never turns zero speed into pause", () => {
    const taskId = createTask();
    const stream = makeStream(taskId, { speed: 0, status: "active" });
    attachDownloadStream(stream);
    updateDownloadTaskPhase(taskId, "Downloading", true);

    expect(getDownloadTasks()[0]).toMatchObject({
      status: "active",
      speed: 0,
      phase: "Downloading",
      transferring: true,
    });
  });

  it("resolves concurrent streams by their control key", () => {
    const first = createTask("Game A");
    const second = beginDownloadTask({ title: "Game B", key: "other-game" });
    createdTasks.push(second);

    expect(resolveDownloadTaskId("game")).toBe(first);
    expect(resolveDownloadTaskId("other-game")).toBe(second);
  });

  it("returns the generated owner id when a stream has no registered owner", () => {
    const stream = makeStream("missing-task", {
      id: "orphan-stream",
      ownerTaskId: undefined,
      key: "orphan-game",
    });

    const ownerTaskId = attachDownloadStream(stream);

    expect(ownerTaskId).toMatch(/^download-task:/);
    expect(stream.ownerTaskId).toBe(ownerTaskId);
    detachDownloadStream(stream);
  });
});
