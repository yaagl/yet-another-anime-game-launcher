const { bh3GlobalSuffix } = require("./src/constants/yaaglm-config.secret.json");
const execa = require("execa");
const crypto = require("crypto");
const fs = require("fs-extra");
const path = require("path");
const { rimraf } = require("rimraf");
const { IconIcns } = require("@shockpkg/icon-encoder");

(async () => {
  const icns = new IconIcns();
  const raw = true;

  await execa("cp", ["neutralino.config.json", "neutralino.config.json.bak"]);
  // build done read neutralino.config.js file
  const config = await fs.readJSON(
    path.resolve(process.cwd(), "neutralino.config.json")
  );
  if (process.env["YAAGL_VERSION"]) {
    config.version = process.env["YAAGL_VERSION"];
  }
  let bundleId;
  let appDistributionName;
  let appSupportDirectory;
  let includeSophon = false;
  const channel = process.env["YAAGL_CHANNEL_CLIENT"] ?? "mhycn";
  switch (channel) {
    case "hk4ecn":
      bundleId = config.applicationId;
      appDistributionName = "Yaaglm GI CN";
      config.modes.window.title = "Yaaglm GI CN";
      includeSophon = true;
      break;
    case "hk4eos":
      bundleId = config.applicationId + ".hk4e.os";
      appDistributionName = config.cli.binaryName + " GI OS";
      config.modes.window.title = "Yaaglm GI OS";
      includeSophon = true;
      break;
    case "mhyos":
      bundleId = config.applicationId + ".os";
      appDistributionName = "Yaaglm OS";
      config.modes.window.title = "Yaaglm OS";
      includeSophon = true;
      break;
    case "mhycn":
      bundleId = config.applicationId + ".cn";
      appDistributionName = "Yaaglm CN";
      config.modes.window.title = "Yaaglm CN";
      includeSophon = true;
      break;
    case "all":
      bundleId = config.applicationId + ".all";
      appDistributionName = "Yaagl";
      appSupportDirectory = "com.3shain.yaaglm";
      config.modes.window.title = "Yet Another Anime Game Launcher Modified";
      includeSophon = true;
      break;
    case "hk4euniversal":
      bundleId = config.applicationId + ".uni";
      appDistributionName = config.cli.binaryName + " Uni";
      includeSophon = true;
      break;
    case "hkrpgcn":
      bundleId = config.applicationId + ".hkrpg.cn";
      appDistributionName = config.cli.binaryName + " HSR";
      config.modes.window.icon = "/src/assets/March7th.cr.png";
      includeSophon = true;
      break;
    case "hkrpgos":
      bundleId = config.applicationId + ".hkrpg.os";
      appDistributionName = config.cli.binaryName + " HSR OS";
      config.modes.window.icon = "/src/assets/March7th.cr.png";
      includeSophon = true;
      break;
    case "bh3glb":
      bundleId = config.applicationId + ".bh3.glb";
      appDistributionName = config.cli.binaryName + ` ${bh3GlobalSuffix}`;
      config.modes.window.icon = "/src/assets/Elysia.cr.png";
      break;
    case "cbjq":
      bundleId = config.applicationId + ".scz.os";
      appDistributionName = config.cli.binaryName + " SCZ OS";
      break;
    case "cbjqcn":
      bundleId = config.applicationId + ".scz.cn";
      appDistributionName = config.cli.binaryName + " SCZ";
      break;
    case "napos":
      bundleId = config.applicationId + ".nap.os";
      appDistributionName = config.cli.binaryName + " ZZZ OS";
      config.modes.window.icon = "/src/assets/ZZZ_Bang.cr.png";
      includeSophon = true;
      break;
    case "napcn":
      bundleId = config.applicationId + ".nap.cn";
      appDistributionName = config.cli.binaryName + " ZZZ";
      config.modes.window.icon = "/src/assets/ZZZ_Bang.cr.png";
      includeSophon = true;
      break;
    case "hygos":
      bundleId = config.applicationId + ".hyg.os";
      appDistributionName = config.cli.binaryName + " PP OS";
      config.modes.window.title = appDistributionName;
      includeSophon = true;
      break;
    case "hygcn":
      bundleId = config.applicationId + ".hyg.cn";
      appDistributionName = config.cli.binaryName + " PP";
      config.modes.window.title = appDistributionName;
      includeSophon = true;
      break;
    default:
      throw new Error(`Unknown YAAGL_CHANNEL_CLIENT: ${channel}`);
  }
  if (!appSupportDirectory) appSupportDirectory = appDistributionName;
  if (process.env["YAAGL_TEST"]) {
    bundleId += ".test";
    appDistributionName += " Test";
  }
  await fs.writeJSON(
    path.resolve(process.cwd(), "neutralino.config.json"),
    config
  );
  try {
    await execa("./node_modules/.bin/tsc"); // do typecheck first
    await execa("rm", ["-rf", "./.tmp"]);
    await execa("./node_modules/.bin/vite", ["build"]);
    await execa("cp", ["./neutralino.js", "./dist/neutralino.js"]);
    // run neu build command
    await execa("./node_modules/.bin/neu", ["build"]);
  } finally {
    await execa("mv", [
      "-f",
      "neutralino.config.json.bak",
      "neutralino.config.json",
    ]);
  }

  const appname = config.cli.binaryName;
  const buildArch = process.env["YAAGL_BUILD_ARCH"] ?? "arm64";
  if (!new Set(["arm64", "x64", "universal"]).has(buildArch)) {
    throw new Error(`Unknown YAAGL_BUILD_ARCH: ${buildArch}`);
  }
  const binaryName = `${config.cli.binaryName}-mac_${buildArch}`;
  const releaseDir = path.resolve(process.cwd(), "release", buildArch);
  const appBundlePath = path.resolve(
    releaseDir,
    `${appDistributionName}.app`
  );

  // read package.json
  const pkg = await fs.readJSON(path.resolve(process.cwd(), "package.json"));
  // Keep every generated app under its architecture-specific release folder.
  await fs.ensureDir(releaseDir);
  await rimraf(appBundlePath);
  await fs.mkdir(appBundlePath);
  await fs.mkdir(path.resolve(appBundlePath, "Contents"));
  await fs.mkdir(
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS"
    )
  );
  await fs.mkdir(
    path.resolve(
      appBundlePath,
      "Contents",
      "Resources"
    )
  );
  await fs.mkdir(
    path.resolve(
      appBundlePath,
      "Contents",
      "Resources",
      ".storage"
    )
  );
  // move binary to app folder
  await fs.move(
    path.resolve(process.cwd(), "dist", appname, binaryName),
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      binaryName
    )
  );
  await fs.rename(
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      binaryName
    ),
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      appname
    )
  );

  // move res.neu or resources.neu to app folder
  const resources = fs.readdirSync(
    path.resolve(process.cwd(), "dist", appname)
  );
  const resourcesFile = resources.find(file => /res(ources)?/.test(file));
  await fs.copy(
    path.resolve(process.cwd(), "dist", appname, resourcesFile),
    path.resolve(
      appBundlePath,
      "Contents",
      "Resources",
      resourcesFile
    )
  );

  // check if file exists
  if (fs.existsSync(path.join(process.cwd(), config.modes.window.icon))) {
    const iconFile = await fs.readFile(
      path.join(process.cwd(), config.modes.window.icon)
    );
    icns.addFromPng(iconFile, ["ic09"], raw);
    // icns.addFromPng(iconFile, ['ic07'], raw);
    // icns.addFromPng(iconFile, ['ic08'], raw);
    // icns.addFromPng(iconFile, ['ic04'], raw);
    // icns.addFromPng(iconFile, ['ic09'], raw);
    // icns.addFromPng(iconFile, ['ic05'], raw);
    // icns.addFromPng(iconFile, ['ic12'], raw);
    // icns.addFromPng(iconFile, ['ic13'], raw);
    // icns.addFromPng(iconFile, ['ic14'], raw);
    // icns.addFromPng(iconFile, ['ic10'], raw);
    // icns.addFromPng(iconFile, ['ic11'], raw);
  }
  // save icns file
  await fs.writeFile(
    path.resolve(
      appBundlePath,
      "Contents",
      "Resources",
      "icon.icns"
    ),
    icns.encode()
  );

  // create an empty icon file in the app folder
  // await fs.ensureFile(
  //   path.resolve(appBundlePath, "Icon")
  // );

  //
  await fs.writeFile(
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      "parameterized"
    ),
    `#!/usr/bin/env bash
SCRIPT_DIR="$( cd -- "$( dirname -- "\${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
APST_DIR="$HOME/Library/Application Support/${appSupportDirectory}"
echo $APST_DIR
mkdir -p "$APST_DIR"
CONTENTS_DIR="$(dirname "$SCRIPT_DIR")"
# Keep the working directory for user data and temporary files only. Published
# resources are loaded directly from the app bundle below.
cd "$APST_DIR" || exit 1
export YAAGL_APP_SUPPORT_DIR="$APST_DIR"
export YAAGL_BUNDLE_PATH="$(dirname "$CONTENTS_DIR")"
PATH_LAUNCH="$(dirname "$CONTENTS_DIR")" exec "$SCRIPT_DIR/${appname}" --path="$CONTENTS_DIR/Resources"`
  );

  await fs.chmod(
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      "parameterized"
    ),
    0o755
  );
  await fs.chmod(
    path.resolve(
      appBundlePath,
      "Contents",
      "MacOS",
      appname
    ),
    0o755
  );
  // copy sidecar
  const sidecarSrc = path.resolve(process.cwd(), `sidecar`);
  const sidecarDst = path.resolve(
    appBundlePath,
    `Contents`,
    `Resources`,
    `sidecar`
  );
  const buildArchs = buildArch == "universal" ? ["arm64", "x64"] : [buildArch];
  const windowProbeBuildDir = path.resolve(process.cwd(), ".tmp", "window-probe");
  await fs.ensureDir(windowProbeBuildDir);
  for (const arch of buildArchs) {
    const output = path.resolve(windowProbeBuildDir, arch, "window-probe");
    await fs.ensureDir(path.dirname(output));
    await execa("clang", [
      path.resolve(process.cwd(), "native", "window-probe.c"),
      "-Os",
      "-arch",
      arch == "x64" ? "x86_64" : "arm64",
      "-mmacosx-version-min=10.15",
      "-framework",
      "ApplicationServices",
      "-framework",
      "CoreFoundation",
      "-o",
      output,
    ]);
  }
  for (const entry of await fs.readdir(sidecarSrc)) {
    if (["arm64", "x64", "sophon_server"].includes(entry)) continue;
    await fs.copy(path.resolve(sidecarSrc, entry), path.resolve(sidecarDst, entry), {
      preserveTimestamps: true,
    });
  }
  for (const arch of buildArchs) {
    const destination = path.resolve(sidecarDst, arch);
    await fs.copy(path.resolve(sidecarSrc, arch), destination, {
      preserveTimestamps: true,
      filter: source => !["sophon_server", "sophon-swift"].includes(path.basename(source)),
    });
    if (includeSophon) {
      await fs.copy(
        path.resolve(process.cwd(), "sophon_server", "dist", arch),
        path.resolve(destination, "sophon-swift"),
        { preserveTimestamps: true }
      );
    }
    if (channel === "mhycn" || channel === "hk4ecn") {
      await execa("bash", [
        "scripts/stage-wish-history.sh",
        path.resolve(sidecarDst, ".."),
        arch,
      ]);
    }
    await fs.copy(
      path.resolve(windowProbeBuildDir, arch, "window-probe"),
      path.resolve(sidecarDst, arch, "window-probe", "window-probe")
    );
  }
  // Remove protonextras for hkrpg
  if (["hkrpgcn", "hkrpgos"].includes(process.env["YAAGL_CHANNEL_CLIENT"])) {
    await fs.remove(path.resolve(sidecarDst, "protonextras"));
  }

  await (async function getFiles(dir) {
    const dirents = await fs.readdir(dir, { withFileTypes: true });
    await Promise.all(
      dirents.map(dirent => {
        const res = path.resolve(dir, dirent.name);
        return dirent.isDirectory()
          ? getFiles(res)
          : dirent.isFile()
            ? dirent.name.split(".").length == 1
              ? fs.chmod(res, 0o755).then(() => {
                console.log("chmod +x " + res);
              })
              : Promise.resolve()
            : Promise.resolve();
      })
    );
  })(sidecarDst);

  // chmod executable
  // create info.plist file
  await fs.writeFile(
    path.resolve(
      appBundlePath,
      "Contents",
      "Info.plist"
    ),
    `<?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE plist PUBLIC "-//Apple Computer//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
    <plist version="1.0">
    <dict>
        <key>NSHighResolutionCapable</key>
        <true/>
        <key>CFBundleExecutable</key>
        <string>parameterized</string>
        <key>CFBundleIconFile</key>
        <string>icon.icns</string>
        <key>CFBundleIdentifier</key>
        <string>${bundleId}</string>
        <key>CFBundleName</key>
        <string>${config.modes.window.title}</string>
        <key>CFBundleDisplayName</key>
        <string>${config.modes.window.title}</string>
        <key>CFBundlePackageType</key>
        <string>APPL</string>
        <key>CFBundleVersion</key>
        <string>${config.version}</string>
        <key>CFBundleShortVersionString</key>
        <string>${config.version}</string>
        <key>NSHumanReadableCopyright</key>
        <string>Copyright © 2023 3Shain.</string>
        <key>LSMinimumSystemVersion</key>
        <string>${includeSophon ? "13.0.0" : "10.15.0"}</string>
        <key>NSAppTransportSecurity</key>
        <dict>
            <key>NSAllowsArbitraryLoads</key>
            <true/>
        </dict>
    </dict>
    </plist>`
  );

  // Sign launcher and hosts-helper binaries (ad-hoc + hardened runtime),
  // then compute hashes and write build-manifest.json (contract section 4).
  const launcherBinaryPath = path.resolve(
    appBundlePath,
    "Contents",
    "MacOS",
    appname
  );
  const helperBinaryPaths = buildArchs.map(arch =>
    path.resolve(
      sidecarDst,
      arch,
      "yaaglm-hosts-helper",
      "yaaglm-hosts-helper"
    )
  );
  const windowProbeBinaryPaths = buildArchs.map(arch =>
    path.resolve(sidecarDst, arch, "window-probe", "window-probe")
  );
  for (const target of [
    launcherBinaryPath,
    ...helperBinaryPaths,
    ...windowProbeBinaryPaths,
  ]) {
    await execa("codesign", [
      "--force",
      "--options",
      "runtime",
      "--sign",
      "-",
      target,
    ]);
  }

  const sha256 = file =>
    crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  const launcherSha256 = sha256(launcherBinaryPath);
  const helperSha256ByArch = {};
  for (const arch of buildArchs) {
    helperSha256ByArch[arch] = sha256(
      path.resolve(sidecarDst, arch, "yaaglm-hosts-helper", "yaaglm-hosts-helper")
    );
  }
  const helperSha256 =
    helperSha256ByArch[buildArch == "universal" ? "arm64" : buildArch];
  const helperVersionPath = path.resolve(
    sidecarSrc,
    "yaaglm-hosts-helper",
    "VERSION"
  );
  const helperVersion = (await fs.readFile(helperVersionPath, "utf8")).trim();
  if (!helperVersion) {
    throw new Error(`Missing Hosts Helper release version: ${helperVersionPath}`);
  }

  await fs.writeJSON(
    path.resolve(
      appBundlePath,
      "Contents",
      "Resources",
      "build-manifest.json"
    ),
    {
      bundleId,
      version: config.version,
      appName: appDistributionName,
      launcherPath: `MacOS/${appname}`,
      launcherSha256,
      clientSha256: helperSha256,
      helperSha256,
      helperSha256ByArch,
      helperVersion,
    },
    { spaces: 2 }
  );
  console.log(`Built ${appBundlePath}`);
})();
