# Remote Codex start here

Use this checklist when taking over the repository on another machine.

## Read in order

1. [../../AGENTS.md](../../AGENTS.md): repository-wide operating rules.
2. [README.md](README.md): why this fork exists, its branch/release model, and
   required Docker verification commands.
3. [AI_HANDOFF.md](AI_HANDOFF.md): user priorities, preserved fork behavior,
   deployment constraints, and known warnings.

## Establish live state

The documents provide intent, not a substitute for current evidence. First run:

```sh
git status --short --branch
git log --oneline --decorate -8
git remote -v
```

Do not assume the prior agent's Docker images, login state, uncommitted files,
or branches exist on the new machine.

## Required execution model

Run project builds, checks, and tests in Docker:

```sh
docker compose -f compose.ci.yml run --rm --build frontend-check
docker compose -f compose.ci.yml run --rm --build frontend-e2e-check
docker compose -f compose.ci.yml run --rm --build rust-check
```

The CI Dockerfile intentionally normalizes CRLF only inside the Linux image to
mirror GitHub Actions. It must not rewrite the host checkout merely to make
Prettier pass.

## Safety boundaries

- Treat any uncommitted file as user-owned unless its origin is certain.
- Do not push, force-push, deploy, or touch the separate homelab repository
  without explicit user authorization.
- Do not read or print secrets, `.env` files, credentials, or production data.
- For an upstream rebase, follow the full sequence in [README.md](README.md),
  including pre- and post-rebase container verification.

## Where changes belong

| Goal                           | Primary location                                 |
| ------------------------------ | ------------------------------------------------ |
| Shared UI or contrast behavior | `packages/ui/`                                   |
| Frontend regression tests      | `apps/frontend/src/**/*.test.*`                  |
| Backend server behavior        | `apps/server/` and `crates/`                     |
| Fork image publishing          | `.github/workflows/`                             |
| Local verification             | `Dockerfile.ci`, `compose.ci.yml`                |
| Production GitOps definition   | External homelab repository, not this repository |

If documentation and the current checkout disagree, stop and report the evidence
before choosing a direction.
