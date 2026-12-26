import { describe, expect, it } from "vitest";
import {
  buildNapLaunchArgs,
  parseNapResolutionRegistryKeys,
} from "./launch-args";

describe("buildNapLaunchArgs", () => {
  it("returns resolution flags when custom resolution is enabled", () => {
    expect(
      buildNapLaunchArgs(
        {
          resolutionCustom: true,
          resolutionWidth: "1280",
          resolutionHeight: "800",
        },
        false
      )
    ).toEqual([
      "-screen-width",
      "1280",
      "-screen-height",
      "800",
      "-screen-fullscreen",
      "0",
    ]);
  });

  it("includes -use-d3d12 alongside custom resolution flags", () => {
    expect(
      buildNapLaunchArgs(
        {
          resolutionCustom: true,
          resolutionWidth: " 1920 ",
          resolutionHeight: " 1080 ",
        },
        true
      )
    ).toEqual([
      "-screen-width",
      "1920",
      "-screen-height",
      "1080",
      "-screen-fullscreen",
      "0",
      "-use-d3d12",
    ]);
  });

  it("omits resolution flags when custom resolution is disabled or invalid", () => {
    expect(
      buildNapLaunchArgs(
        {
          resolutionCustom: false,
          resolutionWidth: "1280",
          resolutionHeight: "800",
        },
        false
      )
    ).toEqual([]);

    expect(
      buildNapLaunchArgs(
        {
          resolutionCustom: true,
          resolutionWidth: "0",
          resolutionHeight: "800",
        },
        true
      )
    ).toEqual(["-use-d3d12"]);

    expect(
      buildNapLaunchArgs(
        {
          resolutionCustom: true,
          resolutionWidth: "1280 & calc",
          resolutionHeight: "800",
        },
        false
      )
    ).toEqual([]);
  });
});

describe("parseNapResolutionRegistryKeys", () => {
  it("extracts Unity Screenmanager keys with spaces and ignores Default and Stereo 3D keys", () => {
    const regQueryOutput = [
      "HKEY_CURRENT_USER\\Software\\miHoYo\\ZenlessZoneZero",
      "    Screenmanager Fullscreen mode Default_h401710285    REG_DWORD    0x3",
      "    Screenmanager Fullscreen mode_h3630240806    REG_DWORD    0x0",
      "    Screenmanager Resolution Height Default_h1380706816    REG_DWORD    0x438",
      "    Screenmanager Resolution Height_h2627697771    REG_DWORD    0x320",
      "    Screenmanager Resolution Use Native Default_h1405981789    REG_DWORD    0x1",
      "    Screenmanager Resolution Use Native_h1405027254    REG_DWORD    0x0",
      "    Screenmanager Resolution Width Default_h680557497    REG_DWORD    0x780",
      "    Screenmanager Resolution Width_h182942802    REG_DWORD    0x500",
      "    Screenmanager Stereo 3D_h1665754519    REG_DWORD    0x1",
    ].join("\r\n");

    expect(parseNapResolutionRegistryKeys(regQueryOutput)).toEqual([
      "Screenmanager Fullscreen mode_h3630240806",
      "Screenmanager Resolution Height_h2627697771",
      "Screenmanager Resolution Use Native_h1405027254",
      "Screenmanager Resolution Width_h182942802",
    ]);
  });

  it("handles legacy Screenmanager Is Fullscreen mode keys with LF line endings", () => {
    const output =
      "    Screenmanager Is Fullscreen mode_h3981298716    REG_DWORD    0x0\n";
    expect(parseNapResolutionRegistryKeys(output)).toEqual([
      "Screenmanager Is Fullscreen mode_h3981298716",
    ]);
  });
});
