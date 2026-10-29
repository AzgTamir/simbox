# Agent instructions: port the SimBox API into the owner's backend

You are a Claude agent. Your job: implement the SimBox read routes in the owner's existing backend, using `apps/api` in this repo as a **reference** (it is never deployed). The same content for a human is `docs/implementing-the-api.md`; read it fully, it holds the tables and checklists. This file tells you the order, the limits and how to know you are done.

**SimBox only shows the lab (decided 2026-10-29).** Every create, edit, move, connect and delete happens in SIMS. SimBox has GET routes only, plus sign-in and sign-out.

## 0. Ground rules

- The owner's backend covers SIMS. You add: the five tables (read by SimBox, written by SIMS or its tools) and the routes in `docs/api-routes.md`.
- The backend does not import `@simbox/contracts`. Copy objects out of it (list: `packages/contracts/README.md`, and `docs/implementing-the-api.md` section 7).
- The web app (`apps/web`) is the product and is already built against `docs/api-routes.md`. That file is the contract.
- Do not commit unless the owner tells you to.
- You may not know the owner's backend language, framework, ORM, migration tool or naming. Find out by reading it. If you cannot tell, ask.

## 1. Inputs to read, in this order

1. `docs/architecture.md` (vocabulary, request flow).
2. `docs/implementing-the-api.md` (what to build, tables, read checks, SIMS calls, hardening, tests).
3. `docs/api-routes.md` (the contract).
4. `packages/contracts/README.md`, then the files it lists under "Copy these".
5. Reference code: `apps/api/src/database/entities/`, `apps/api/src/migrations/1759300000000-create-simbox-tables.ts`, `apps/api/src/access/`, `apps/api/src/racks/rack-view.composer.ts`, `apps/api/src/core/`, `apps/api/src/sims-api/clients/`.
6. The owner's backend: its existing SIMS endpoints, models, auth, error format, migration tooling, test setup.
7. `docs/backend-needs.md` (what the web relies on).

## 2. Steps (do them in order; finish and verify each before the next)

1. **Survey the backend.** Write down (in your reply, not a file in the repo) where models, routes, services, migrations and tests live, how auth identifies the user and how errors are shaped.
2. **Resolve SIMS access.** For each of the 16 `SIMS_API_CALL()` placeholders in `apps/api/src/sims-api/clients/*.client.ts`, find the equivalent in the owner's backend. Make a table: placeholder -> existing endpoint or service method -> gaps. Do **not** write code for a gap. List every gap for the owner and stop on that call.
3. **Contracts.** Copy the SimBox-owned objects: `src/dto/*.ts`, `api-error.ts`, `viewable.ts`, `rules/messages.ts`, `rules/geometry.ts`, `enums.ts`, `refs.ts`. Keep message **text** exactly as is.
4. **Tables.** If SIMS does not already have them, create the migration for `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel` as in `docs/implementing-the-api.md` section 3, with the unique (`objectKind`, `objectId`) index, FKs and CHECK constraints. Ask the owner who writes them (SIMS, its admin tools, or a seed).
5. **Routes**, in the order of the table in `docs/implementing-the-api.md` section 2.
6. **Read checks.** `GET /rack-space` for SysAdmins only; `GET /projects/:id/permissions` for Admins on that project. 403 "You can't do that here.", never a role name.
7. **Hardening** from `docs/implementing-the-api.md` section 6: one SIMS helper that forwards the token, has timeouts, maps failures to 502 / 504; token validated against SIMS `me` on every route.
8. **Tests.** Port the specs listed in `docs/implementing-the-api.md` section 8, then add the token test.
9. **Update docs.** If anything differs from the docs after your work, fix `docs/api-routes.md` and `docs/implementing-the-api.md` and say so in your reply.

## 3. Rules to preserve (do not weaken)

- Restricted items: never expose name, ports, IPs, project or anything beyond `{ id, kind, owner, centers, tags }`. They still show as taking their U.
- DC switches, serial switches and PDUs are public: always full for every caller (`getPublicByIds`, no permission filter). Devices plugged into them keep their own visibility.
- `/rack-space` is the only response that carries a range's `projectId`. Rack views say only `mine`.
- No role name in any user-facing message or in `/capabilities`.
- Role order is fixed by SIMS (Viewer=0, Developer=1, Admin=2, SysAdmin=3).
- Rooms, racks, hardware models readable by every authenticated caller. No audit log.
- Error shape: `ApiError { status, code, message, requestId, fields? }` plus `X-Request-Id`. Codes from `ApiErrorCode`.
- No write routes. Anything other than GET (besides sign-in, sign-out) answers 404.

## 4. Acceptance checks

You are done only when all are true. Report each as pass/fail with evidence.

- [ ] The five tables exist (or SIMS already has them) with the columns, indexes, FKs and CHECK constraints in `docs/implementing-the-api.md` section 3.
- [ ] Every route in `docs/api-routes.md` exists, with the same method, path, response and status codes, or the difference is listed for the owner.
- [ ] No route writes anything.
- [ ] A restricted item never leaks name, ports or project in any response (`restricted-leak.e2e.spec.ts` ported).
- [ ] A user in no project sees DC switches, serial switches and PDUs in full (`public-infrastructure.e2e.spec.ts` ported).
- [ ] An invalid token gets 401 on every route.
- [ ] SIMS calls: all go through one helper that forwards the token and has a timeout; SIMS down -> 502, slow -> 504.
- [ ] No fake SIMS, no `/test/reset`, no demo seed in the backend.
- [ ] `docs/api-routes.md` still matches the implementation.

## 5. Things NOT to do

- Do not invent SIMS endpoints, fields, roles or error codes. If SIMS has no equivalent, list the gap and ask the owner.
- Do not add write routes. SimBox is view only.
- Do not change the web contract (paths, responses, status codes, `ApiError` codes, message text) without updating `docs/api-routes.md` in the same change and telling the owner.
- Do not edit `apps/web`. If the web must change, say what and why; do not do it.
- Do not copy `packages/contracts/src/items/` or `src/sims-api/` into the backend.
- Do not port the fake SIMS, `SIMS_API=fake`, `POST /api/test/reset`, or the demo seed (its reset deletes all five tables unfiltered).
- Do not add an audit log, caching across requests, project/site scoping for rooms/racks/models, or push updates.
- Do not touch deployment (Dockerfile, Helm, TLS, MSSQL login). The owner handles it.
- Do not change compiler settings in this repo (owner decision).
- Do not guess when the docs say "ask the owner". Ask.

## 6. Questions you must put to the owner (do not decide)

1. Who writes the five tables (rooms, racks, what is racked where, rack space, hardware models): SIMS, its admin tools, or something else?
2. Do SimBox code and SIMS run in the same process (direct calls) or does SimBox call SIMS over HTTP?
3. For any SIMS call with no equivalent in the owner's backend: what should it map to?
4. What is the API base path the chart exposes? The web defaults to `/api`.

## 7. Final report format

Reply with: (1) files created/changed in the backend; (2) the placeholder -> SIMS mapping table with gaps; (3) acceptance checklist with pass/fail; (4) differences from `docs/api-routes.md`; (5) open questions.
