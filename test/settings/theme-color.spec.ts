import { describe, expect, it } from "vitest";
import { getContrastText } from "@src/settings/theme/color";

describe("launcher accent foreground", () => {
  it.each([
    ["#FFB224", "#000000"],
    ["#777777", "#000000"],
    ["#757575", "#ffffff"],
    ["#3E63DD", "#ffffff"],
  ])("selects the stronger foreground for %s", (color, foreground) => {
    expect(getContrastText(color)).toBe(foreground);
  });
});
