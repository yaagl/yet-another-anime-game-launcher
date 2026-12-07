import { describe, expect, it } from "vitest";
import { readHygInstallConfig } from "../../../src/clients/mhy/hyg/install-config";

describe("HYG installation config", () => {
  it("reads a regional installation and ignores other sections", () => {
    expect(
      readHygInstallConfig(
        "\uFEFF[General]\r\nsub_channel=1\r\nGame_Version=1.0.0\r\n[Other]\r\nsub_channel=0"
      )
    ).toEqual({ region: "cn", version: "1.0.0" });
    expect(
      readHygInstallConfig("[general]\nsub_channel = 0\ngame_version = 1.0.1")
    ).toEqual({ region: "os", version: "1.0.1" });
  });

  it("accepts existing installations without complete metadata", () => {
    expect(readHygInstallConfig("[General]\ngame_version=1.0.0")).toEqual({
      region: undefined,
      version: "1.0.0",
    });
    expect(
      readHygInstallConfig("[General]\nsub_channel=1\ngame_version=invalid")
    ).toEqual({
      region: "cn",
      version: null,
    });
  });
});
