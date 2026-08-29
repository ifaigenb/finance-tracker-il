# Fork purpose

This repository is `ifaigenb/wealthfolio`, a fork of
[Wealthfolio](https://github.com/wealthfolio/wealthfolio). It is maintained as a
self-hosted finance tracker for this homelab, with room for Israel-specific
product work without giving up the ability to adopt upstream changes.

The fork keeps the upstream architecture: a React/Vite frontend, a Rust Tauri
desktop application, and a Rust/Axum web server backed by local SQLite. The
self-hosted deployment uses the web-server image.

## Branches and releases

`main` is the fork's only development and release branch. `upstream/main` is a
fetch-only reference used when adopting upstream changes. Rebase `main` onto
`upstream/main` after first running the relevant containerized tests, then run
those tests again after the rebase.

A push to `main` runs `.github/workflows/publish-image.yml`, publishing:

- `ghcr.io/ifaigenb/wealthfolio:main`
- `ghcr.io/ifaigenb/wealthfolio:sha-<commit-sha>`

Production deployments should pin the `sha-<commit-sha>` image tag (or its
digest), rather than a moving tag. Portainer GitOps is the intended production
deployment mechanism on the homelab.

## Fork-specific changes

- The primary button variant explicitly uses `text-white` in light mode and
  `dark:text-black` in dark mode. This fixes low-contrast primary actions and is
  protected by `apps/frontend/src/components/button-variants.test.ts`.
- Docker publishing targets this fork's GitHub Container Registry namespace; it
  does not publish to upstream Docker Hub images.
- `compose.dev.yml` names the locally built image `finance-tracker-il:dev` for
  repeatable local Compose use.
- `Dockerfile.ci` and `compose.ci.yml` provide the supported Windows development
  verification path: all builds and checks execute in Docker, not directly on
  Windows.

## Containerized verification

Run these from the repository root:

```powershell
docker compose -f compose.ci.yml run --rm --build frontend-check
docker compose -f compose.ci.yml run --rm --build frontend-e2e-check
docker compose -f compose.ci.yml run --rm --build rust-check
docker build --file Dockerfile --tag finance-tracker-il:local .
```

`frontend-check` mirrors the upstream frontend CI contract. It normalizes
Windows CRLF line endings only inside the container because this checkout uses
`core.autocrlf=true`; the local working tree is not changed.
`frontend-e2e-check` adds the upstream Playwright addon-sandbox coverage for
Chromium, Firefox, and WebKit.

The CI Compose file keeps pnpm and Cargo dependency/build caches in named Docker
volumes. The caches speed up repeated local checks but do not contain source
code; Docker invalidates builds when the checkout changes.

## Updating from upstream

1. Start with a clean working tree and preserve any user-owned local edits.
2. Fetch `upstream` and inspect the fork delta.
3. Run the focused regression tests and the relevant containerized baseline.
4. Rebase `main` onto `upstream/main`.
5. Resolve conflicts by preserving the fork behavior and adapting it to the new
   upstream design; add a focused test only where coverage is missing.
6. Re-run the complete containerized verification suite and a production image
   build.
7. Push rewritten `main` with `--force-with-lease`, never a bare `--force`.

See [AI_HANDOFF.md](AI_HANDOFF.md) for the active handoff context and operating
rules for the next agent.
