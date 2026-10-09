# SimBox

Racks, devices, switches, PDUs and port maps for the lab, on top of SIMS.

- SimBox owns only five tables: `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel`.
- Everything else (devices, switches, PDUs, ports, projects, users, permissions) lives in SIMS. SimBox reads and writes it through the SIMS API.
- Same MSSQL database as SIMS. The browser talks only to the SimBox API, and the SimBox API forwards the user's SIMS JWT.

## Layout

```
packages/contracts   shared types: enums, items, DTOs, ApiError, SIMS interfaces, rule messages, rack geometry
apps/api             NestJS + TypeORM: SimBox tables, rules, and the calls to SIMS
apps/web             React + MUI: the UI
e2e                  behave + Playwright end-to-end tests (prototype or real app)
prototype            the clickable prototype (the UX reference)
docs/api-routes.md   every SimBox API route, who may call it, error codes
plans/               the plan and build notes
```

## Setup

Needs Node 22+ and pnpm 9.

```
pnpm install
cp .env.example apps/api/.env
```

## Run locally (demo lab, no SIMS needed)

`SIMS_API=fake` uses an in-memory SIMS with the demo lab. SQLite stores the SimBox tables in `apps/api/.data/`. Use two terminals:

```
SIMS_API=fake pnpm dev:api
```

```
pnpm dev:web
```

Open:

http://localhost:5173

- Sign in as `noa.s` with any password.
- Other demo users: `itzik.b` (sets up the lab) and `dana.r` (view only).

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
- To fill an empty database with the demo lab's SimBox rows:

```
pnpm demo:seed
```

## Checks

```
pnpm build
pnpm typecheck
pnpm lint
pnpm test
```

End-to-end tests: see `e2e/README.md`.

## Brand colors

The three brand colors are constants in `apps/web/src/theme/palette.ts`. Users only switch light / dark.
