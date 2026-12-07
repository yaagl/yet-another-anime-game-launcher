import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { expect, it } from "vitest";
import yaaglmConfig from "../../src/constants/yaaglm-config.secret.json";

const root = new URL("../../", import.meta.url);
const apps = {
  hk4ecn: "Yaaglm GI CN",
  hk4eos: "Yaaglm GI OS",
  mhyos: "Yaaglm OS",
  mhycn: "Yaaglm CN",
  all: "Yaagl",
  hkrpgcn: "Yaaglm HSR",
  hkrpgos: "Yaaglm HSR OS",
  bh3glb: `Yaaglm ${yaaglmConfig.bh3GlobalSuffix}`,
  napos: "Yaaglm ZZZ OS",
  napcn: "Yaaglm ZZZ",
  hygos: "Yaaglm PP OS",
  hygcn: "Yaaglm PP",
};
const config = '{"version":"previous"}\n';

function withReleaseFixture(run: (directory: string) => void) {
  const directory = mkdtempSync(join(tmpdir(), "yaaglm-test-release-"));
  try {
    mkdirSync(join(directory, "scripts"));
    mkdirSync(join(directory, "bin"));
    mkdirSync(join(directory, "src", "constants"), { recursive: true });
    writeFileSync(
      join(directory, "src", "constants", "yaaglm-config.secret.json"),
      JSON.stringify(yaaglmConfig)
    );
    for (const script of ["build-release.sh", "create-release-dmg.sh"]) {
      const file = `scripts/${script}`;
      copyFileSync(new URL(file, root), join(directory, file));
    }
    writeFileSync(join(directory, "neutralino.config.json"), config);
    writeFileSync(
      join(directory, "build-app.js"),
      `
const fs = require("node:fs");
const path = require("node:path");
const apps = ${JSON.stringify(apps)};
const app = apps[process.env.YAAGL_CHANNEL_CLIENT];
const dir = path.join("release", process.env.YAAGL_BUILD_ARCH, app + ".app");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "test-app"), process.env.YAAGL_VERSION);
`
    );
    writeFileSync(
      join(directory, "bin", "ditto"),
      '#!/usr/bin/env bash\nexec cp -R "$1" "$2"\n',
      { mode: 0o755 }
    );
    writeFileSync(
      join(directory, "bin", "hdiutil"),
      `#!/usr/bin/env bash
set -euo pipefail
case "$1" in
  create)
    shift
    while [ "$#" -gt 1 ]; do
      case "$1" in
        -quiet) shift ;;
        -format) [ "$2" = UDZO ]; shift 2 ;;
        -fs) shift 2 ;;
        -volname) volume="$2"; shift 2 ;;
        -srcfolder) payload="$2"; shift 2 ;;
        *) exit 1 ;;
      esac
    done
    test "$(readlink "$payload/Applications")" = /Applications
    cat "$payload/$volume.app/test-app" > "$1"
    ;;
  verify)
    test -s "$3"
    test "\${TEST_REJECT_DMG:-0}" = 0
    ;;
  *) exit 1 ;;
esac
`,
      { mode: 0o755 }
    );
    run(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function releaseScript(
  directory: string,
  arch: string,
  { rejectDmg = false, cnArm64AppOnly = false, verifyAssets = false } = {}
) {
  const args = ["scripts/build-release.sh"];
  if (verifyAssets) args.push("--verify-assets");
  execFileSync("bash", args, {
    cwd: directory,
    env: {
      ...process.env,
      PATH: [join(directory, "bin"), process.env.PATH].join(delimiter),
      YAAGL_BUILD_ARCH: arch,
      YAAGL_VERSION: "1.2.3",
      YAAGL_CN_ARM64_APP_ONLY: cnArm64AppOnly ? "1" : "0",
      TEST_REJECT_DMG: rejectDmg ? "1" : "0",
    },
  });
}

it.each(["arm64", "x64", "universal"])(
  "packages %s installers alongside the existing updater archives",
  arch => {
    withReleaseFixture(directory => {
      releaseScript(directory, arch);
      const output = join(directory, "release-assets", arch);
      const expected = Object.values(apps).flatMap(app => {
        const name = app.replaceAll(" ", ".");
        const files = [`${name}-${arch}.dmg`, `${name}.app-${arch}.tar.gz`];
        if (arch === "universal") files.push(`${name}.app.tar.gz`);
        return files;
      });
      expect(readdirSync(output).sort()).toEqual(expected.sort());
      releaseScript(directory, arch, { verifyAssets: true });
      const workflow = readFileSync(
        new URL(".github/workflows/build-ontag.yaml", root),
        "utf8"
      ).replaceAll(
        "${{ steps.distribution.outputs.bh3_archive }}",
        apps.bh3glb.replaceAll(" ", ".")
      );
      const linked = [...workflow.matchAll(/\/([\w.-]+\.(?:dmg|tar\.gz))\)/g)]
        .map(([, file]) => file)
        .filter(
          file =>
            file.endsWith(`-${arch}.dmg`) ||
            file.endsWith(`-${arch}.tar.gz`) ||
            (arch === "universal" && file.endsWith(".app.tar.gz"))
        );
      expect(linked.sort()).toEqual(
        expected.filter(file => !file.endsWith("-universal.tar.gz"))
      );
      expect(readFileSync(join(output, `Yaaglm.CN-${arch}.dmg`), "utf8")).toBe(
        "1.2.3"
      );
      expect(
        readFileSync(join(directory, "neutralino.config.json"), "utf8")
      ).toBe(config);
    });
  }
);

it("rejects a misnamed HYG installer even when the asset count is correct", () => {
  withReleaseFixture(directory => {
    releaseScript(directory, "arm64");
    const output = join(directory, "release-assets", "arm64");
    renameSync(
      join(output, "Yaaglm.PP.OS-arm64.dmg"),
      join(output, "Yaaglm.PP.Global-arm64.dmg")
    );
    expect(() =>
      releaseScript(directory, "arm64", { verifyAssets: true })
    ).toThrow(/Missing or empty asset for hygos/);
    expect(readdirSync(output)).toContain("Yaaglm.PP.Global-arm64.dmg");
  });
});

it("withholds the installer and cleans staging when image verification fails", () => {
  withReleaseFixture(directory => {
    expect(() =>
      releaseScript(directory, "arm64", { rejectDmg: true })
    ).toThrow();
    expect(readdirSync(join(directory, "release-assets", "arm64"))).toEqual([]);
    expect(
      readFileSync(join(directory, "neutralino.config.json"), "utf8")
    ).toBe(config);
  });
});

it("packages the standard CN arm64 app as the only download", () => {
  withReleaseFixture(directory => {
    releaseScript(directory, "arm64", { cnArm64AppOnly: true });
    releaseScript(directory, "arm64", {
      cnArm64AppOnly: true,
      verifyAssets: true,
    });
    const output = join(directory, "release-assets", "arm64");
    const archive = "Yaaglm.CN.app-arm64.tar.gz";
    expect(readdirSync(output)).toEqual([archive]);
    expect(readdirSync(join(directory, "release", "arm64"))).toEqual([
      "Yaaglm CN.app",
    ]);
    expect(
      execFileSync(
        "tar",
        ["-xOzf", join(output, archive), "Yaaglm CN.app/test-app"],
        { encoding: "utf8" }
      )
    ).toBe("1.2.3");
  });
});
