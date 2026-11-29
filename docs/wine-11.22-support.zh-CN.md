# Wine 11.22（ARM64）支持说明

本文记录 Yaaglm 引入上游 Yaagl 的 Wine 11.22 支持方式，便于后续维护和排查。

## 背景

上游 `yaagl/yet-another-anime-game-launcher` 在提交
`780ef1a feat(wine): select the patcher by runtime architecture` 中引入了：

- `wine-11-22-alpha-1-arm64` 发行版（ARM64 专用，要求 macOS 26.4 及以上）；
- `WineDistributionAttributes` 的 `architecture` / `minimumMacOSVersion` 字段，并按宿主机架构与 macOS 版本过滤可选发行版；
- DXMT、Jadeite 等运行时按 Wine 架构选择 aarch64 / x86_64 构建。

Yaaglm（`MXJinjing/yet-another-anime-game-launcher`，`main` 分支 `0a01ca1`）此前只包含
x86_64 的 DXMT 运行时与 Jadeite `4.1.0`，没有发行版架构信息，因此无法使用只能运行在
ARM64 的 Wine 11.22。本改动按上游实现补齐这条链路。

## 改动点

1. **发行版清单**（`src/wine/distro.ts`）
   - 新增 `wine-11-22-alpha-1-arm64`：
     - 资源：`yaagl/anime-game-wine` 的 `wine-11-22-alpha1` 发布，
       `wine-11.22-alpha-1-arm64.tar.xz`；
     - 校验和：`sha-256=45480533a1b4bb7cbf6d1dc2ae05dee4546b2e655dd064b661621c3efd506ba1`；
     - 属性：`architecture: "arm64"`、`minimumMacOSVersion: "26.4.0"`、DXMT、包内目录 `wine`。
   - 其余内置发行版补充 `architecture` / `minimumMacOSVersion`：
     x86_64 构建要求 macOS 15 及以上；D3DMetal 运行时标记为 ARM64（其安装流程本身会校验
     Apple 芯片与 macOS 26）。
2. **宿主过滤**（`src/wine/distro.ts`）
   - 启动时通过 `uname -m` 与 `sw_vers -productVersion` 读取宿主信息，失败则回退到
     `Neutralino.computer.getArch()`；
   - 规则与上游一致：Intel Mac 只保留 x86_64 构建；Apple 芯片可用 ARM64，也可通过
     Rosetta 2 使用 x86_64 构建；所有构建还需满足各自的 `minimumMacOSVersion`；
   - 无法识别宿主（例如非 macOS 开发环境）时不隐藏任何构建，保持原有行为。
3. **DXMT 运行时**（`src/wine/runtime-resources.ts`、`src/clients/mhy/patch.ts`、
   `src/clients/mhy/nap/program-launch-game.ts`）
   - 新增 `getDXMTArchitecture(wine)`：ARM64 Wine → `aarch64`，其余 → `x86_64`；
   - 安装时从 DXMT 归档取出 `<arch>-windows` 与 `<arch>-unix/winemetal.so`；
   - 安装标记改为按架构区分：x86_64 仍为 `654f547`，aarch64 为 `654f547-aarch64`，
     切换 Wine 架构会触发一次重装，避免把 x86_64 运行库装进 ARM64 Wine；
   - 补丁阶段把 DXMT 文件写入 `lib/wine/<arch>-windows`、`winemetal.so` 写入
     `lib/wine/<arch>-unix`，不再是固定 `x86_64-*`。
4. **Jadeite**（`src/wine/runtime-resources.ts`）
   - ARM64 Wine 使用 `4.1.0-arm64-ready`（含校验和），x86_64 保持原有 `4.1.0`；
   - 版本标记并存，互不覆盖。
5. **调用方**：`bh3`、`hk4e`、`hkrpg`、`nap`、`cbjq` 客户端把当前 `wine` 传入
   `isDXMTInstalled`、`checkAndDownloadDXMT`、`checkAndDownloadJadeite`。

## 行为边界

- Wine 11.22 只在 Apple 芯片且 macOS ≥ 26.4 时出现在 Wine 列表；不满足时列表与之前一致。
- 自定义 Wine / 系统 GPTK 没有架构元数据，DXMT 选择保持旧的 x86_64 行为。
- 默认发行版未改动，仍是各渠道原有的 `DEFAULT_WINE_DISTRO_TAG`；需要时可在设置里手动
  选择 Wine 11.22。

## 验证

- `pnpm exec tsc --noEmit`：通过；
- `pnpm run precommit`（tsc + eslint + prettier）：通过（仅保留仓库原有的 non-null 断言告警）；
- `pnpm exec vitest run`：125 个测试文件，952 通过、3 跳过；
- `pnpm run build`：前端打包成功；
- 发行版条目、aarch64 DXMT 安装路径、aarch64 Jadeite 下载与标记均补充了单元测试。
