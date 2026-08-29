# AI handoff

## Current objective

Maintain `ifaigenb/wealthfolio` as a self-hosted Wealthfolio fork. Keep its
small, intentional customizations while regularly rebasing onto `upstream/main`.
The user develops on Windows but does not want application builds, dependencies,
or tests to execute directly on Windows; use the Docker verification files in
this repository.

## User priorities

- Keep changes surgical and use focused, behavior-level tests instead of broad
  snapshot coverage.
- Preserve the primary-action contrast fix.
- Publish fork-owned Linux/amd64 images to GHCR when changes reach `main`.
- Deploy production through Portainer Business Edition GitOps in the homelab.
  Production Compose definitions live outside this repository under
  `C:\Users\idofa\source_code\homelab`; pin an immutable SHA-tagged image or
  digest there.
- Do not push, deploy, delete data, or alter the production Compose files unless
  the user explicitly asks.

## Repository map

- `apps/frontend`: React/Vite frontend.
- `apps/server`: Axum web server used by the container image.
- `apps/tauri` and `crates`: Tauri desktop app and shared Rust domain/storage
  logic.
- `packages/ui`: shared UI components, including primary button variants.
- `.github/workflows/publish-image.yml`: fork release image workflow for `main`.
- `Dockerfile`: production image build.
- `Dockerfile.ci` and `compose.ci.yml`: Docker-only local verification.

## Verified fork state

The fork was rebased cleanly onto upstream commit `71f801925`. The resulting
work was verified in Docker with:

```powershell
docker compose -f compose.ci.yml run --rm --build frontend-check
docker compose -f compose.ci.yml run --rm --build frontend-e2e-check
docker compose -f compose.ci.yml run --rm --build rust-check
docker build --file Dockerfile --tag finance-tracker-il:rebase-verified .
```

The frontend check covers formatting, linting, type checks, Vitest, and the
frontend build. The E2E check covers the addon sandbox in Chromium, Firefox, and
WebKit. The Rust check covers `cargo fmt`, clippy with warnings denied,
workspace tests, and a release server check.

Known non-failing upstream warnings include Vite sourcemap/chunk-size notices,
unset Connect authentication variables in test/release checks, and Docker's
warning about Connect authentication values passed through `ARG`/`ENV`. Do not
silence or refactor these without a separately scoped task.

## Git workflow

Remotes:

- `origin`: the user's GitHub fork. GitHub currently redirects its old URL to
  `https://github.com/ifaigenb/wealthfolio.git`; update the local remote only if
  the user asks.
- `upstream`: `https://github.com/wealthfolio/wealthfolio.git`.

Use feature branches for reviewable changes. Rebase integration work on
`product/main`; only merge it into `main` when the user wants a production image
published. A rebase rewrites history, so pushing `product/main` normally
requires:

```powershell
git push --force-with-lease origin product/main
```

Confirm the branch, exact diff, and that user-owned uncommitted files are not
being included before any force push.

## Important implementation details

- `packages/ui/src/components/ui/button-variants.ts` uses explicit foreground
  colors for the default button in both light and dark themes.
- `apps/frontend/src/components/button-variants.test.ts` is the focused
  regression test for that contract.
- `.github/workflows/docker-publish.yml` was adapted to publish only to
  `ghcr.io/${{ github.repository }}`.
- `compose.dev.yml` includes `image: finance-tracker-il:dev` before the build
  configuration. It is intentional.
- Docker CI normalizes selected text-file line endings after copying source into
  the Linux container. This is required because `core.autocrlf=true` on Windows
  otherwise makes Prettier compare CRLF files, unlike GitHub Actions.

Read [README.md](README.md) before making changes, then inspect the current
branch and working tree rather than assuming this document is still current.
