import { readGameVersion } from "../../game-version";

export function readHygInstallConfig(contents: string) {
  const fields = new Map<string, string>();
  let inGeneral = false;
  for (const line of contents.split(/\r?\n/)) {
    const text = line.trim();
    if (text.startsWith("[")) {
      inGeneral = text.toLowerCase() === "[general]";
    } else if (inGeneral) {
      const separator = text.indexOf("=");
      if (separator >= 0) {
        fields.set(
          text.slice(0, separator).trim().toLowerCase(),
          text.slice(separator + 1).trim()
        );
      }
    }
  }
  const subChannel = fields.get("sub_channel");
  return {
    version: readGameVersion(fields.get("game_version")),
    region: subChannel === "1" ? "cn" : subChannel === "0" ? "os" : undefined,
  };
}
