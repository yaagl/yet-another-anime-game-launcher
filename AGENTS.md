# Repository Guidelines

## Project Overview
Yaaglm (Yet Another Anime Game Launcher Modified) is a macOS desktop launcher built with Neutralinojs, a SolidJS + TypeScript (Vite) UI, and a Swift "Sophon" JSON-RPC sidecar. Each supported game/region is a channel selected at build time via the `YAAGL_CHANNEL_CLIENT` environment variable.

## Project Structure & Module Organization
- `src/` — Frontend source (TS/TSX): `clients/` per-channel game configs; `config/` launcher settings; `launcher/` game library, launch, and task-queue logic; `utils/` helpers with co-located tests; `locale/`, `icons/`, `assets/` for i18n, icons, and static assets.
- `sophon_server/` — development mirror of the Sophon source. Packaging does not compile or verify it.
- `sophon.release` — pinned Sophon release downloaded by `build-sophon.sh`. Workflows do not select this version.
- `sidecar/` — bundled binaries (aria2, 7z, hpatchz, xdelta, and runtime helpers).
- `bin/`, `external/`, `dist/`, `dev/` — generated artifacts; gitignored, never commit them.
- Build scripts: `configure.sh`, `build-app.js`, `build-sophon.sh`, `scripts/build-release.sh`.

## Build, Test, and Development Commands
- `pnpm install` — install dependencies.
- `./configure.sh` — generates channel constants and fetches Neutralinojs binaries. Use `./configure.sh --secrets-only` to generate the constants without downloading the runtime.
- `pnpm dev` — Vite dev server; `pnpm start` — build and run the default (`hk4ecn`) channel; `pnpm run start-<channel>` for others.
- `pnpm build` / `pnpm run build-<channel>` — production builds; `node build-app.js` / `bash scripts/build-release.sh` — package release `.app` bundles.
- `pnpm exec tsc` — type check; `pnpm run lint` — ESLint over `src`; `pnpm run format` / `format-check` — Prettier write/check.
- `pnpm exec vitest` — run unit tests; `pnpm run precommit` — tsc + lint + format-check.

## Coding Style & Naming Conventions
- TypeScript in strict mode; SolidJS components are PascalCase, files are kebab-case (`command-builder.ts`).
- Prettier defaults (semicolons, double quotes, no arrow parens) in `.prettierrc`; ESLint config in `.eslintrc`.
- Import through tsconfig path aliases: `@config/*`, `@locale/*`, `@utils`, `@constants`, `@aria2`, `@wine`, `@sophon`.

## Testing Guidelines
- Vitest (configured in `vite.config.ts`); co-locate tests as `src/**/*.spec.ts` next to the code they cover, run in a Node environment.

## Commit & Pull Request Guidelines
- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `ci:`, `style:`; scope game-specific fixes (e.g., `fix(hk4e):`).
- Use neutral names such as **The Anime Game** and **The Anime Company** in commit messages, issues, pull requests, and project discussions.
- The required PR check scans added launcher text, commit messages, and the PR title and description for names listed in the Yaaglm payload. It also requires the upstream payload to remain byte-for-byte intact.
- PRs to `main` must pass CI (`ci-pr.yaml` / `tests.yaml`: type check, lint, format, frontend tests, and the frontend coverage policy), including the required `check` status. A pull request that only changes `sophon_server/` does not run those tests. Link the related issue, describe the change, and add screenshots for UI changes.
- Support questions belong on Discord; file issues only for technical problems with logs and system info.

## Required Branch and PR Workflow (IMPORTANT)

1. Start every new task that changes repository files (including documentation, tests, configuration, and CI) on a new `codex/<task>` branch based on the latest remote `main`: `git fetch fork main`, then `git switch -c codex/<task> fork/main`. Keep follow-up fixes for that task on the same branch until its PR is merged. Do not make or commit changes directly on local `main`, and do not reuse an already merged task branch for a new task. Preserve unrelated working changes; do not reset or discard them to switch branches.
2. Use the `fork` remote and target `MXJinjing/yet-another-anime-game-launcher`. The `upstream` remote is for reading upstream changes; do not push there or open a PR there unless explicitly requested.
3. Make the requested changes and run appropriate tests. Use `pnpm run test:coverage` for frontend behavior. Sophon behavior is tested in `MXJinjing/sophon`, not in this repository's CI. Follow the local verification timing below; documentation-only changes do not require rebuilding the app.
4. Review the diff and commit only files belonging to the task. Keep secrets, generated artifacts, reports, and unrelated files out of the commit. Push the task branch with `git push -u fork codex/<task>` and open a PR targeting the fork's `main`, for example `gh pr create --repo MXJinjing/yet-another-anime-game-launcher --base main --head codex/<task>`. Describe the final change and its validation in the PR.
5. Wait for the shared frontend test job and the required `check` status to succeed. A pull request that only changes the Sophon source mirror does not run frontend tests; `check` still must succeed. Queued, missing, failed, or cancelled tests are not a pass. Fix failures on the PR branch and let CI run again. If `main` advances, update the branch and wait for checks against the updated code.
6. Merge a PR only after the user explicitly authorizes merging that PR. Without authorization, leave the PR open, even after all required checks pass. Explicit authorization is also required before enabling auto-merge or adding the PR to a merge queue. After authorization and successful checks, merge through the protected PR, matching the verified PR head (for example with `gh pr merge --merge --match-head-commit <verified-head-sha>`). Never push directly to `main`, use an administrator bypass, disable protection, or weaken coverage gates to get a change merged. After merging, fetch `fork/main` and fast-forward local `main`; do not force-reset local work.
7. For a requested release, start `Build Release` from the tested `main` commit in one of two ways: run it manually with a new version such as `1.1.5` (leave the version empty to fall back to `package.json`), or push a version tag whose name starts with a digit (for example `1.1.5`) at that commit. A pushed tag must point at a commit already contained in `main`; otherwise the resolve job stops before building. Both entries produce the same draft release: a manually triggered run creates the tag only when the draft release is published, while a tag-triggered run reuses the tag that was just pushed. Do not tag an unmerged commit and do not start packaging by any other means. Keep `Build Main` manual-only: merging or pushing to `main` must not automatically start a packaging build unless the user explicitly asks to restore that behavior.

## Security & Configuration Tips
- Keep the upstream payload at `src/clients/secret.b64` byte-for-byte unchanged when adding Yaaglm-specific fields. Store those fields in `src/constants/yaaglm-config.b64`.
- Use neutral names or channel IDs in tracked source and test fixtures. When compatibility requires an exact game or company name, such as in a Wine registry key, log path, or updater archive name, keep the exact value in the encoded payload and reference the generated constant.
- Regenerate `src/clients/secret.ts` and `src/constants/yaaglm-config.secret.json` with `./configure.sh --secrets-only` or the full setup command. Keep both generated files out of Git. The payload uses reversible Base64 encoding. Never commit credentials or tokens.
- Add a new game as a file in `src/clients/`, then register its channel in `scripts/build-release.sh`.

## Verification Timing (IMPORTANT)
- Do NOT automatically run local `pnpm exec tsc`, `pnpm run lint`, or `pnpm run format-check` right after modifying code.
- Only run these local checks when the user explicitly asks to build (`pnpm build`, `pnpm run build-<channel>`, `node build-app.js`, `bash scripts/build-release.sh`, or similar), immediately before the build.
- This timing restriction applies to local checks. Automatic PR and release CI must always run their configured checks and coverage policies.

## Sophon sidecar

- Production packaging downloads the Swift CLI from the release named in `sophon.release`. Do not put that version in a workflow.
- `sophon_server/` is a development mirror. CI does not compile, test, check, or synchronize it, and packaging does not read it.
- Implement shared fixes in `MXJinjing/sophon`, publish a release there, then change `sophon.release` when the launcher should move to that build. An older pin keeps working after upstream publishes a newer release.
- `SOPHON_FROM_SOURCE=1 ./build-sophon.sh` can compile the local mirror for development. Do not use that path in CI or release packaging.
