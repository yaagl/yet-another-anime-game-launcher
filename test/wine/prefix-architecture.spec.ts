import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@platform/neutralino", () => ({
  readBinary: vi.fn(),
  fileOrDirExists: vi.fn(),
}));

import { fileOrDirExists, readBinary } from "@platform/neutralino";
import {
  architectureFromMachine,
  peMachine,
  prefixArchitecture,
  prefixNeedsRecreation,
  wineBuildSupportsArchitecture,
} from "@wine/prefix-architecture";

const PE_MACHINE_AMD64 = 0x8664;
const PE_MACHINE_AARCH64 = 0xaa64;

function peImage(machine: number) {
  const buffer = new ArrayBuffer(0x100);
  const view = new DataView(buffer);
  view.setUint16(0, 0x5a4d, true);
  view.setUint32(0x3c, 0x80, true);
  view.setUint32(0x80, 0x00004550, true);
  view.setUint16(0x84, machine, true);
  return buffer;
}

beforeEach(() => {
  vi.mocked(readBinary).mockReset();
  vi.mocked(fileOrDirExists).mockReset();
});

describe("peMachine", () => {
  it("reads the COFF machine field", () => {
    expect(peMachine(peImage(PE_MACHINE_AARCH64))).toBe(PE_MACHINE_AARCH64);
    expect(peMachine(peImage(PE_MACHINE_AMD64))).toBe(PE_MACHINE_AMD64);
  });

  it("rejects buffers that are not PE images", () => {
    expect(peMachine(new ArrayBuffer(8))).toBeUndefined();
    const buffer = new ArrayBuffer(0x100);
    new DataView(buffer).setUint16(0, 0x1234, true);
    expect(peMachine(buffer)).toBeUndefined();
  });

  it("rejects a truncated PE header", () => {
    const buffer = new ArrayBuffer(0x40);
    const view = new DataView(buffer);
    view.setUint16(0, 0x5a4d, true);
    view.setUint32(0x3c, 0x3e, true);
    expect(peMachine(buffer)).toBeUndefined();
  });
});

describe("architectureFromMachine", () => {
  it("maps the Wine machine types", () => {
    expect(architectureFromMachine(PE_MACHINE_AARCH64)).toBe("aarch64");
    expect(architectureFromMachine(PE_MACHINE_AMD64)).toBe("x86_64");
    expect(architectureFromMachine(0x014c)).toBeUndefined();
    expect(architectureFromMachine(undefined)).toBeUndefined();
  });
});

describe("prefixArchitecture", () => {
  it("reads ntdll.dll from the prefix", async () => {
    vi.mocked(readBinary).mockResolvedValue(peImage(PE_MACHINE_AARCH64));
    await expect(prefixArchitecture("/prefix")).resolves.toBe("aarch64");
    expect(readBinary).toHaveBeenCalledWith(
      expect.stringContaining("system32/ntdll.dll")
    );
  });

  it("returns undefined when the prefix has no readable ntdll.dll", async () => {
    vi.mocked(readBinary).mockRejectedValue(new Error("ENOENT"));
    await expect(prefixArchitecture("/prefix")).resolves.toBeUndefined();
  });
});

describe("wineBuildSupportsArchitecture", () => {
  it("checks for the matching lib/wine directory", async () => {
    vi.mocked(fileOrDirExists).mockResolvedValue(true);
    await expect(
      wineBuildSupportsArchitecture("/wine", "aarch64")
    ).resolves.toBe(true);
    expect(fileOrDirExists).toHaveBeenCalledWith(
      expect.stringContaining("aarch64-windows")
    );
  });
});

describe("prefixNeedsRecreation", () => {
  it("recreates an x86_64 prefix when the selected build is ARM64 only", async () => {
    vi.mocked(readBinary).mockResolvedValue(peImage(PE_MACHINE_AMD64));
    vi.mocked(fileOrDirExists).mockImplementation(async path =>
      path.includes("aarch64-windows")
    );
    await expect(prefixNeedsRecreation("/prefix", "/arm64-wine")).resolves.toBe(
      true
    );
  });

  it("keeps a prefix the selected build can load", async () => {
    vi.mocked(readBinary).mockResolvedValue(peImage(PE_MACHINE_AMD64));
    vi.mocked(fileOrDirExists).mockImplementation(async path =>
      path.includes("x86_64-windows")
    );
    await expect(prefixNeedsRecreation("/prefix", "/x86-wine")).resolves.toBe(
      false
    );
  });

  it("does nothing when the prefix architecture is unknown", async () => {
    vi.mocked(readBinary).mockRejectedValue(new Error("ENOENT"));
    await expect(prefixNeedsRecreation("/prefix", "/wine")).resolves.toBe(
      false
    );
    expect(fileOrDirExists).not.toHaveBeenCalled();
  });
});
