import { describe, expect, it } from "vitest";
import {
  progressEvent,
  type SophonSnapshot,
} from "../../src/integrations/sophon-progress";

describe("Sophon predownload progress", () => {
  it("switches from file verification to patch byte progress with network speed", () => {
    const common = {
      network: { completed: 150, rate: 90 },
      read: { completed: 0 },
      write: { completed: 0, total: 0 },
      files: { completed: 0, total: 10 },
      timing: {
        elapsedSeconds: 10,
        stageElapsedSeconds: 2,
        phaseDurations: {},
      },
    };
    const scan: SophonSnapshot = {
      phase: "scanning",
      currentFile: "data.blk",
      metrics: {
        common,
        verification: {
          files: { completed: 10, total: 10 },
          bytes: { completed: 0 },
          chunks: { completed: 0 },
          missingFiles: 0,
          brokenFiles: 0,
        },
        downloadedChunks: 0,
        processing: { bytes: 0 },
        retries: 0,
      },
    };
    const caching: SophonSnapshot = {
      phase: "caching",
      metrics: {
        common,
        patch: {
          data: { completed: 400, total: 1000 },
          network: { completed: 100, rate: 80 },
          retainedBytes: 300,
          verifiedBytes: 300,
          bundlesReady: 1,
        },
        repair: { files: 0 },
        skippedFiles: 0,
        cachedFiles: 1,
      },
    };

    expect(progressEvent("task", scan)).toMatchObject({
      type: "processing_progress",
      filename: "data.blk",
      processed_files: 10,
      total_files: 10,
    });
    expect(progressEvent("task", caching)).toMatchObject({
      type: "chunk_progress",
      overall_progress: {
        downloaded_size: 400,
        total_size: 1000,
        download_speed: 80,
        overall_percent: 40,
      },
    });
    expect(
      progressEvent("task", {
        ...scan,
        phase: "running",
        currentFile: "new-data.blk",
        metrics: {
          ...scan.metrics,
          download: { completed: 150, total: 600 },
        },
      })
    ).toMatchObject({
      type: "chunk_progress",
      filename: "new-data.blk",
      overall_progress: {
        downloaded_size: 150,
        total_size: 600,
        download_speed: 90,
        overall_percent: 25,
      },
    });
  });
});
