# Agent instructions: port the SimBox API into the owner's backend

You are a Claude agent. Your job: implement the SimBox parts of the API in the owner's existing backend, using `apps/api` in this repo as a **reference** (it is never deployed). The same content for a human is `docs/implementing-the-api.md`; read it fully, it holds the tables, rules and checklists. This file tells you the order, the limits and how to know you are done.

## 0. Ground rules

- The owner's backend covers SIMS only. You add: five tables, the placement rules, and the routes in `docs/api-routes.md`.
- The backend does not import `@simbox/contracts`. Copy objects out of it (list: `packages/contracts/README.md`, and `docs/implementing-the-api.md` section 10).
- The web app (`apps/web`) is the product and is already built against `docs/api-routes.md`. That file is the contract.
- Do not commit unless the owner tells you to.
- You may not know the owner's backend language, framework, ORM, migration tool or naming. Find out by reading it. If you cannot tell, ask.

## 1. Inputs to read, in this order

1. `docs/architecture.md` (vocabulary, request flow, rule pipeline).
2. `docs/implementing-the-api.md` (what to build, tables, rules, SIMS calls, owner decisions, hardening, tests).
3. `docs/api-routes.md` (the contract).
4. `packages/contracts/README.md`, then the files it lists under "Copy these".
5. Reference code: `apps/api/src/rack-elevations/` (service, context builder, `rules/`), `apps/api/src/database/entities/`, `apps/api/src/migrations/1759300000000-create-simbox-tables.ts`, `apps/api/src/access/`, `apps/api/src/config/creation-rules.config.ts`, `apps/api/src/sims-api/clients/`.
6. The owner's backend: its existing SIMS endpoints, models, auth, error format, migration tooling, test setup.
7. `docs/backend-needs.md` (what the web relies on; item 1 is required).

## 2. Steps (do them in order; finish and verify each before the next)

1. **Survey the backend.** Write down (in your reply, not a file in the repo) where models, routes, services, migrations and tests live, how auth identifies the user and how errors are shaped. Identify how the SIMS data (items, projects, sites, `me`) is reached from the new code.
2. **Resolve SIMS access.** For each of the 31 `SIMS_API_CALL()` placeholders in `apps/api/src/sims-api/clients/*.client.ts`, find the equivalent in the owner's backend. Make a table: placeholder -> existing endpoint or service method -> gaps. Do **not** write code for a gap. List every gap for the owner and stop on that call.
3. **Contracts.** Copy the SimBox-owned objects: `src/dto/*.ts`, `api-error.ts`, `viewable.ts`, `rules/messages.ts`, `rules/geometry.ts`, `enums.ts`, `refs.ts`. Keep message **text** exactly as is. Do not copy `items/` or `sims-api/`; map from the backend's own models.
4. **Tables.** Create the migration for `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel` exactly as in `docs/implementing-the-api.md` section 4, including: the unique (`objectKind`, `objectId`) index, FKs, `RackSlotOwnership` -> `Rack` ON DELETE CASCADE, FKs to the SIMS site and project tables, and the CHECK constraints (`Rack.uHeight >= 1`, `RackElevation.uPosition >= 1` when not null, `RackElevation.uHeight >= 0`, `RackSlotOwnership.startU >= 1`, `RackSlotOwnership.height >= 1`, `HardwareModel.uHeight >= 0`).
5. **Rule pipeline.** Implement the six rules as pure functions of one context object, in this order: `item-visible`, `edit-rights`, `connected-stays`, `fits-rack`, `slot-free`, `rack-space`. First refusal wins. Use the messages from `rules/messages.ts`. Port the rule specs (`apps/api/src/rack-elevations/rules/*.spec.ts`) first and make them pass.
6. **Apply owner decision 2 in `connected-stays`:** refuse only when the item is racked now **and** the target is null or a different rack. Entering a rack with connections is allowed. Change the spec case "does not rack items that are already cabled" and the matrix row to match.
7. **Placement routes.** Implement `POST /rack-elevations/validate-placement`, `POST /rack-elevations`, `PATCH /rack-elevations/:id`, `DELETE /rack-elevations/:id?version=N` exactly as in `docs/api-routes.md` and `docs/implementing-the-api.md` section 5. All four use the same pipeline. Wrap every write in one transaction that locks the rack row (MSSQL `UPDLOCK`), re-reading occupants and rack space inside it.
8. **Remaining routes**, in the order of the table in `docs/implementing-the-api.md` section 3. Rooms, racks, hardware models, rack space, items/where, floating, views.
9. **Creation rules.** Port `creation-rules.config.ts` and `CreationPolicy` as one config plus one policy. Same thresholds. A refusal is 403 "You can't do that here." and never names a role.
10. **Owner decision 1 (model change).** In `PATCH /hardware-models/:id`, when `uHeight` or `isFullDepth` changes, re-validate every racked item that uses the model against the new numbers in one transaction. Fits: update `RackElevation.uHeight`. Conflicts: reject the whole change with 422 `RULE_BLOCKED` and a message that says what conflicts. If the way to find "items using the model" is unclear (restricted items hide their model), **ask the owner**.
11. **Owner decision 3 (rack space).** SysAdmin only. Block a change that conflicts with the rack's current state. The meaning of "conflict" is **not defined**: ask the owner before coding anything beyond overlap and rack bounds.
12. **Hardening** from `docs/implementing-the-api.md` section 9: one SIMS helper that forwards the token, has timeouts, maps failures to 502 `SIMS_UNAVAILABLE` / 504 `SIMS_TIMEOUT`; token validated against SIMS `me` on every route; FK errors mapped to 409; unique-violation on (`objectKind`, `objectId`) mapped to 409 `VERSION_CONFLICT`.
13. **Tests.** Port the specs listed in `docs/implementing-the-api.md` section 11, then add the new ones (race, model change, connected device racking, token).
14. **Update docs.** If anything differs from the docs after your work, fix `docs/api-routes.md` and `docs/implementing-the-api.md` and say so in your reply.

## 3. Rules to preserve (do not weaken)

- Order of the six rules. The validate-placement route and the write routes run the same rules in the same order, so a green ghost is never refused on drop.
- `validate-placement` is read-only. It answers 200 for every validation result: `{ ok: true }` or `{ ok: false, same, reason }`. `same` is true only for "Current spot" and **never** for a restricted item. A malformed spot (no U, wrong face for the height) is a verdict. Unknown item or rack -> 404. Bad body -> 400. No token or a bad token -> 401.
- `version` on `RackElevation`: starts at 1, +1 per move; stale -> 409 `VERSION_CONFLICT` (also "already racked" on place). Keep `GET /items/:kind/:id` returning the current `placement.elevation` and `placement.where`.
- Restricted items: never expose name, ports, IPs, project or anything beyond `{ id, kind, owner, centers, tags }`. They still occupy U and block others.
- Hidden or model-less items count as **full depth**.
- 0U (height 0) goes only on the side strip (`face = side`, `uPosition` null), and only 0U items go there.
- `/rack-space` responses are the only ones that carry `projectId`.
- No role name in any user-facing message.
- Role order is fixed by SIMS (Viewer=0, Developer=1, Admin=2, SysAdmin=3).
- SIMS ids are globally unique. SIMS never writes placement; only SimBox writes `RackElevation`.
- Rooms, racks, hardware models readable by every authenticated caller. No audit log.
- Error shape: `ApiError { status, code, message, requestId, fields? }` plus `X-Request-Id`. Codes from `ApiErrorCode`.

## 4. Acceptance checks

You are done only when all are true. Report each as pass/fail with evidence (command output summary or test names).

- [ ] The five tables exist with the columns, indexes, FKs and CHECK constraints in `docs/implementing-the-api.md` section 4, via the backend's own migration tool.
- [ ] Every route in `docs/api-routes.md` exists, with the same method, path, body, response and status codes, or the difference is listed for the owner.
- [ ] Ported rule specs pass: item-visible, edit-rights, connected-stays (updated), fits-rack, slot-free, rack-space, rules-order, rules-matrix.
- [ ] `POST /rack-elevations/validate-placement` and `POST /rack-elevations` agree for the same input (the reference spec `rack-elevations.validate-placement.e2e.spec.ts` ported).
- [ ] A device with connections can be placed into a rack, can move within it, and cannot leave it or change rack.
- [ ] Two concurrent writes for the same U: exactly one succeeds.
- [ ] Changing a hardware model's height/depth: fits -> racked items updated; conflicts -> 422 and nothing changed.
- [ ] A restricted item never leaks name, ports or project in any response (`restricted-leak.e2e.spec.ts` ported).
- [ ] An invalid token gets 401 on every route including `validate-placement`.
- [ ] SIMS calls: all go through one helper that forwards the token and has a timeout; SIMS down -> 502, slow -> 504.
- [ ] No fake SIMS, no `/test/reset`, no demo seed in the backend.
- [ ] `docs/api-routes.md` still matches the implementation.

## 5. Things NOT to do

- Do not invent SIMS endpoints, fields, roles or error codes. If SIMS has no equivalent, list the gap and ask the owner.
- Do not change the web contract (paths, bodies, status codes, `ApiError` codes, message text) without updating `docs/api-routes.md` in the same change and telling the owner.
- Do not edit `apps/web`. If the web must change, say what and why; do not do it.
- Do not put placement rules in the web or duplicate them anywhere but the rule pipeline.
- Do not copy `packages/contracts/src/items/` or `src/sims-api/` into the backend.
- Do not port the fake SIMS, `SIMS_API=fake`, `POST /api/test/reset`, or the demo seed (its reset deletes all five tables unfiltered).
- Do not skip the rack-row lock, the CHECK constraints or the SIMS FKs because the reference did.
- Do not add an audit log, caching across requests, project/site scoping for rooms/racks/models, or push updates.
- Do not touch deployment (Dockerfile, Helm, TLS, MSSQL login). The owner handles it.
- Do not change compiler settings in this repo (owner decision).
- Do not guess when the docs say "ask the owner". Ask.

## 6. Questions you must put to the owner (do not decide)

1. What exactly is a "conflict" for a rack-space change (shrink, move, reassign project, delete) while items are racked in it?
2. For a model height/depth change: how do you find racked items that use the model when some are restricted? Is a change between 0U and non-0U always blocked?
3. Do SimBox code and SIMS run in the same process (direct calls) or does SimBox call SIMS over HTTP?
4. For any SIMS call with no equivalent in the owner's backend: what should it map to?
5. What is the API base path the chart exposes (still open in `plans/01-design/simbox-plan.md`, "Still open")? The web defaults to `/api`.

## 7. Final report format

Reply with: (1) files created/changed in the backend; (2) the placeholder -> SIMS mapping table with gaps; (3) acceptance checklist with pass/fail; (4) differences from `docs/api-routes.md`; (5) open questions.
