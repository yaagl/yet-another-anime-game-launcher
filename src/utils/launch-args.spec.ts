import { describe, expect, it } from "vitest";
import {
  formatBatchArg,
  formatBatchArgs,
  parseLaunchArgs,
} from "./launch-args";

describe("parseLaunchArgs", () => {
  it("returns empty array for undefined, empty, or whitespace-only input", () => {
    expect(parseLaunchArgs(undefined)).toEqual([]);
    expect(parseLaunchArgs("")).toEqual([]);
    expect(parseLaunchArgs("   \t  ")).toEqual([]);
  });

  it("splits standard Unity and Unreal command-line flags", () => {
    expect(
      parseLaunchArgs("-job-worker-count 6 -monitor 1 -popupwindow")
    ).toEqual(["-job-worker-count", "6", "-monitor", "1", "-popupwindow"]);
  });

  it("preserves Windows paths and quoted arguments with spaces", () => {
    expect(
      parseLaunchArgs(
        "-logFile \"C:\\Users\\My User\\game.log\" -title 'Two Words'"
      )
    ).toEqual([
      "-logFile",
      "C:\\Users\\My User\\game.log",
      "-title",
      "Two Words",
    ]);
  });

  it("handles escaped quotes and backslash runs before closing quotes", () => {
    expect(parseLaunchArgs('-msg "say \\"hi\\""')).toEqual([
      "-msg",
      'say "hi"',
    ]);
    expect(parseLaunchArgs('-logDir "C:\\My Dir\\\\" -monitor 1')).toEqual([
      "-logDir",
      "C:\\My Dir\\",
      "-monitor",
      "1",
    ]);
    expect(parseLaunchArgs('-msg "a\\\\\\"b" -monitor 1')).toEqual([
      "-msg",
      'a\\"b',
      "-monitor",
      "1",
    ]);
  });

  it("splits unquoted newlines and strips control characters inside quotes", () => {
    expect(parseLaunchArgs("-a 1\r\n-b 2")).toEqual(["-a", "1", "-b", "2"]);
    expect(parseLaunchArgs('"-a\r\ncalc\0"')).toEqual(["-acalc"]);
  });
});

describe("formatBatchArg and formatBatchArgs", () => {
  it("leaves plain flags unquoted", () => {
    expect(formatBatchArgs(["-job-worker-count", "6", "-monitor", "1"])).toBe(
      "-job-worker-count 6 -monitor 1"
    );
  });

  it("quotes arguments with spaces, equals signs, or cmd.exe metacharacters", () => {
    expect(formatBatchArg("C:\\Program Files\\game.log")).toBe(
      '"C:\\Program Files\\game.log"'
    );
    expect(formatBatchArg("-ChannelID=1")).toBe('"-ChannelID=1"');
    expect(formatBatchArg("a&calc|dir")).toBe('"a&calc|dir"');
  });

  it("escapes percent signs and trailing backslashes safely for batch files", () => {
    expect(formatBatchArg("%PATH%")).toBe("%%PATH%%");
    expect(formatBatchArg("C:\\My Dir\\")).toBe('"C:\\My Dir\\\\"');
  });

  it("keeps embedded quotes balanced for both cmd.exe and CommandLineToArgvW", () => {
    expect(formatBatchArg('a"&calc')).toBe('"a"\\^""&calc"');
    expect(formatBatchArg('a\\"&calc')).toBe('"a\\\\"\\^""&calc"');
    expect(formatBatchArg('-msg="hello world"')).toBe(
      '"-msg="\\^""hello world"\\^"'
    );
    expect(formatBatchArg('"')).toBe('\\^"');
  });

  it("strips CR, LF, and NUL characters before formatting", () => {
    expect(formatBatchArg("foo\r\ncalc\0")).toBe("foocalc");
  });
});
