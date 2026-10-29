# SimBox

A view of the lab's racks, devices, switches, PDUs and port maps, on top of SIMS.

**SimBox only shows.** Everything is created and changed in SIMS; SimBox reads it through the SIMS API (decided 2026-10-29).

- SimBox reads five tables of its own: `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel`. SIMS or its tools write them.
- Everything else (devices, switches, PDUs, ports, projects, users, permissions) lives in SIMS.
- Same MSSQL database as SIMS. The browser talks only to the SimBox API, and the SimBox API forwards the user's SIMS JWT.

## Layout

```
packages/contracts   shared types: enums, items, DTOs, ApiError, SIMS interfaces, messages, rack labels
apps/api             NestJS + TypeORM: GET routes over the SimBox tables and the calls to SIMS
apps/web             React + MUI: the UI (read only)
e2e                  behave + Playwright end-to-end tests (prototype or real app)
prototype            the clickable prototype (the UX reference; still shows the old editing)
docs/                architecture, API routes, implementer guides (see Documentation)
deploy/              web Dockerfile, nginx, Helm values
plans/               the plan and build notes
```

`apps/api` is a reference implementation and is never deployed. The UI is the product.

## Documentation

| Doc                                                              | For                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)                     | Start here: ownership, repo map, request flow, glossary, where to add things |
| [docs/api-routes.md](docs/api-routes.md)                         | Every SimBox API route (the web's contract)                                  |
| [docs/implementing-the-api.md](docs/implementing-the-api.md)     | The human building the SimBox read routes in the owner's backend             |
| [docs/AGENT-IMPLEMENT-API.md](docs/AGENT-IMPLEMENT-API.md)       | Instructions for a Claude agent doing that port                              |
| [docs/backend-needs.md](docs/backend-needs.md)                   | What the web needs from the real backend (required and nice-to-have)         |
| [deploy/README.md](deploy/README.md)                             | Web image and Helm values                                                    |
| [packages/contracts/README.md](packages/contracts/README.md)     | Which contract objects to copy into the backend                              |
| [e2e/README.md](e2e/README.md)                                   | End-to-end tests                                                             |
| [plans/01-design/simbox-plan.md](plans/01-design/simbox-plan.md) | Plan, status and known gaps (see "Progress (2026-10-17)")                    |

## Setup

Needs Node 22+ and pnpm 9.

POSIX (bash, zsh):

```
pnpm install
cp .env.example apps/api/.env
pnpm --filter @simbox/contracts build
```

PowerShell:

```powershell
pnpm install
Copy-Item .env.example apps/api/.env
pnpm --filter "@simbox/contracts" build
```

The API loads the **built** contracts (`packages/contracts/dist`), so build them before `pnpm dev:api`, and again after you change anything in `packages/contracts/src`. There is no root script for this step. The web reads the contracts source directly and needs no build. `pnpm build`, `pnpm typecheck` and `pnpm test` build the contracts themselves.

## Run locally (demo lab, no SIMS needed)

`SIMS_API=fake` uses an in-memory SIMS with the demo lab. SQLite stores the SimBox tables in `apps/api/.data/`. Use two terminals.

`.env.example` already sets `SIMS_API=fake`, and the API defaults to `fake` when it is unset, so you can usually just run `pnpm dev:api`. To set it explicitly:

POSIX:

```
SIMS_API=fake pnpm dev:api
```

PowerShell (inline `VAR=value` does not work there):

```powershell
$env:SIMS_API = 'fake'; pnpm dev:api
```

Second terminal (same in both shells):

```
pnpm dev:web
```

Open:

http://localhost:5173

- Sign in as `noa.s` with any password.
- Other demo users: `itzik.b` (SysAdmin: also sees the Admin page), `dana.r` (sees Atlas only) and `guest.v` (no projects).

## Connect to SIMS

All calls to SIMS live in `apps/api/src/sims-api/clients/`. Each one is a placeholder:

```ts
return SIMS_API_CALL(); // what the call does
```

The comment above each one says what to send and what shape comes back.

To wire one up:

- Replace `SIMS_API_CALL()` with the HTTP call to your SIMS endpoint.
- Forward the caller's JWT from `RequestContext.token()`.
- On failure, throw `ApiException.fromSims(status, code, message)`.

Until it's wired, that call answers `501 SIMS_API_NOT_WIRED`. Then set `SIMS_API=real` and the MSSQL settings in `apps/api/.env`.

## Database

- Migrations: `apps/api/src/migrations/`. They run on start when `DB_MIGRATE_ON_START=true`.
- They use TypeORM's `Table` API, so the same files run on SQLite and MSSQL.
- Foreign keys to the SIMS `Site` and `Project` tables are added only when `SIMS_SITE_TABLE` and `SIMS_PROJECT_TABLE` are set.
- To fill an empty database with the demo lab's SimBox rows (runs the built API, so run `pnpm build` first):

```
pnpm build
pnpm demo:seed
```

## Checks

Same in POSIX and PowerShell:

```
pnpm build
pnpm typecheck
pnpm lint
pnpm test
```

## End-to-end tests

Browser tests with behave + Playwright. They need **Python 3** and a **virtual environment** (they are not part of `pnpm test`). Full instructions: `e2e/README.md`.

POSIX:

```
cd e2e
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium
behave
```

PowerShell (use `py -3` if `python3` is not on your PATH):

```powershell
cd e2e
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
playwright install chromium
behave
```

To run against the real app instead of the prototype, start the API and web first (above), then set `SIMBOX_BASE_URL`: POSIX `SIMBOX_BASE_URL=http://localhost:5173 behave`; PowerShell `$env:SIMBOX_BASE_URL = 'http://localhost:5173'; behave`.

## Status and known gaps

What is done, what is not, and the open questions are in `plans/01-design/simbox-plan.md`: see "Progress (2026-10-17)" and "Still open". What the web needs from the real backend: `docs/backend-needs.md`.

## Brand colors

The three brand colors are constants in `apps/web/src/theme/palette.ts`. Users only switch light / dark.
