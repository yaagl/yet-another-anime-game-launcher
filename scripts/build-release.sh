#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." &>/dev/null && pwd)"
cd "$ROOT"

MODE="${1:-}"
if [ "$#" -gt 1 ] || { [ -n "$MODE" ] && [ "$MODE" != --verify-assets ]; }; then
  echo "Usage: bash scripts/build-release.sh [--verify-assets]" >&2
  exit 1
fi

ARCH="${YAAGL_BUILD_ARCH:-arm64}"
VERSION="${YAAGL_VERSION:-1.1.0}"
export YAAGL_VERSION="$VERSION"
case "$ARCH" in
  arm64|x64|universal) ;;
  *)
    echo "ERROR: Unsupported YAAGL_BUILD_ARCH: ${ARCH}" >&2
    exit 1
    ;;
esac

CN_ARM64_APP_ONLY="${YAAGL_CN_ARM64_APP_ONLY:-0}"
if [ "$CN_ARM64_APP_ONLY" = 1 ] && [ "$ARCH" != arm64 ]; then
  echo "The CN app-only release requires arm64." >&2
  exit 1
fi

CHANNELS=(hk4ecn hk4eos mhyos mhycn all hkrpgcn hkrpgos bh3glb napos napcn hygos hygcn)
BH3_GLOBAL_SUFFIX="$(node -p 'require("./src/constants/yaaglm-config.secret.json").bh3GlobalSuffix')"
APP_NAMES=(
  "Yaaglm GI CN"
  "Yaaglm GI OS"
  "Yaaglm OS"
  "Yaaglm CN"
  "Yaagl"
  "Yaaglm HSR"
  "Yaaglm HSR OS"
  "Yaaglm $BH3_GLOBAL_SUFFIX"
  "Yaaglm ZZZ OS"
  "Yaaglm ZZZ"
  "Yaaglm PP OS"
  "Yaaglm PP"
)

OUT="$ROOT/release-assets/$ARCH"
if [ "$MODE" != --verify-assets ]; then
  rm -rf "$OUT"
  mkdir -p "$OUT"

  CONFIG_BACKUP="$(mktemp "${TMPDIR:-/tmp}/yaaglm-release-config.XXXXXX")"
  cp neutralino.config.json "$CONFIG_BACKUP"
  restore_config() {
    mv -f "$CONFIG_BACKUP" neutralino.config.json
  }
  trap restore_config EXIT

  node -e '
    const fs = require("fs");
    const path = "neutralino.config.json";
    const config = JSON.parse(fs.readFileSync(path, "utf8"));
    config.version = process.env.YAAGL_VERSION;
    fs.writeFileSync(path, JSON.stringify(config, null, 2) + "\n");
  '
fi

expected_count=0
for i in "${!CHANNELS[@]}"; do
  channel="${CHANNELS[$i]}"
  app="${APP_NAMES[$i]}"
  if [ "$CN_ARM64_APP_ONLY" = 1 ] && [ "$channel" != mhycn ]; then
    continue
  fi
  archive_name="${app// /.}"
  dmg="$OUT/$archive_name-$ARCH.dmg"
  archives=("$OUT/$archive_name.app-$ARCH.tar.gz")
  if [ "$ARCH" = "universal" ]; then
    archives+=("$OUT/$archive_name.app.tar.gz")
  fi

  if [ "$MODE" = --verify-assets ]; then
    expected=("${archives[@]}")
    if [ "$CN_ARM64_APP_ONLY" != 1 ]; then
      expected+=("$dmg")
    fi
    for asset in "${expected[@]}"; do
      if [ ! -f "$asset" ] || [ ! -s "$asset" ]; then
        echo "Missing or empty asset for $channel: $asset" >&2
        exit 1
      fi
    done
    expected_count=$((expected_count + ${#expected[@]}))
    continue
  fi

  echo "=== Building ${ARCH}: ${channel} ==="

  YAAGL_CHANNEL_CLIENT="$channel" \
    YAAGL_BUILD_ARCH="$ARCH" \
    node build-app.js

  if [ "$CN_ARM64_APP_ONLY" != 1 ]; then
    bash scripts/create-release-dmg.sh "release/$ARCH/$app.app" "$dmg"
  fi
  for archive in "${archives[@]}"; do
    tar -czf "$archive" -C "release/$ARCH" "$app.app"
  done
done

if [ "$MODE" = --verify-assets ]; then
  shopt -s nullglob
  assets=("$OUT"/*.dmg "$OUT"/*.tar.gz)
  if [ "${#assets[@]}" -ne "$expected_count" ]; then
    echo "Expected $expected_count release assets in $OUT, found ${#assets[@]}." >&2
    exit 1
  fi
  echo "Verified $expected_count release assets in $OUT"
  exit 0
fi

echo "Release assets ready in ${OUT}"
