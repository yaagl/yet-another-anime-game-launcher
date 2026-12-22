import type { OperationParameters, SophonRpcClient } from "@sophon-rpc";

export interface InstallSelection {
  mode: "full" | "base";
  voicePacks: string[];
}

// The languages the Sophon client accepts as voice packs.
const VOICE_LANGUAGES = {
  "en-us": "English",
  "ja-jp": "Japanese",
  "ko-kr": "Korean",
  "zh-cn": "Chinese",
};

// A game may split a language by content: "en-us", "en-us-10103", ...
// The client takes the language and selects the parts itself.
function isVoicePackOf(language: string, field: string) {
  return field === language || field.startsWith(`${language}-`);
}

interface BranchCategory {
  type: string;
  matching_field: string;
  scenarios: string[];
}

export async function getInstallOptions(
  client: SophonRpcClient,
  params: Pick<OperationParameters, "game" | "cn">
) {
  const [configs, branches, build] = await Promise.all([
    client.call<{
      launch_configs: {
        enable_scenario_pkg: boolean;
        scenario_pkg_info?: {
          full_pkg_desc: string;
          base_pkg_desc: string;
        } | null;
      }[];
    }>("api.configs", params),
    client.call<{
      game_branches: { main: { tag: string; categories: BranchCategory[] } }[];
    }>("api.branches", params),
    client.call<{
      tag: string;
      manifests: {
        matching_field: string;
        stats: { uncompressed_size: number };
      }[];
    }>("api.sophonBuild", params),
  ]);
  const branch = branches.game_branches[0]?.main;
  if (!branch || build.tag !== branch.tag)
    throw new Error("Game information changed. Please try again.");

  const fields = (type: string, scenario?: string) => [
    ...new Set(
      branch.categories
        .filter(
          category =>
            category.type === type &&
            (!scenario || category.scenarios.includes(scenario))
        )
        .map(category => category.matching_field)
    ),
  ];
  const size = (field: string) => {
    const bytes = build.manifests.find(
      manifest => manifest.matching_field === field
    )?.stats.uncompressed_size;
    if (bytes === undefined || !Number.isSafeInteger(bytes) || bytes < 0)
      throw new Error(`Installation size is unavailable for ${field}.`);
    return bytes;
  };
  const modes = (["full", "base"] as const).flatMap(mode => {
    const resources = fields(
      "CATEGORY_TYPE_RESOURCE",
      `CATEGORY_SCENARIO_${mode.toUpperCase()}`
    );
    if (
      !resources.length ||
      (mode === "base" && !configs.launch_configs[0]?.enable_scenario_pkg)
    )
      return [];
    return [
      {
        mode,
        label: mode === "full" ? "Full install" : "Base install",
        description:
          configs.launch_configs[0]?.scenario_pkg_info?.[
            mode === "full" ? "full_pkg_desc" : "base_pkg_desc"
          ]?.trim(),
        size: resources.reduce((total, field) => total + size(field), 0),
      },
    ];
  });
  if (!modes.some(option => option.mode === "full"))
    throw new Error("No full installation is available for this game.");
  const voiceSize = (language: string, mode: InstallSelection["mode"]) =>
    fields("CATEGORY_TYPE_AUDIO", `CATEGORY_SCENARIO_${mode.toUpperCase()}`)
      .filter(field => isVoicePackOf(language, field))
      .reduce((total, field) => total + size(field), 0);
  return {
    modes,
    voicePacks: Object.entries(VOICE_LANGUAGES)
      .filter(([language]) =>
        fields("CATEGORY_TYPE_AUDIO").some(field =>
          isVoicePackOf(language, field)
        )
      )
      .map(([id, label]) => ({
        id,
        label,
        size: { full: voiceSize(id, "full"), base: voiceSize(id, "base") },
      })),
  };
}
