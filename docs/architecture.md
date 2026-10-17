# SimBox architecture

How the code is laid out and why. Read this first; then `docs/api-routes.md` (every route) and `docs/implementing-the-api.md` (building the backend).

Status of this file: written 2026-10-17 against the working tree (it includes uncommitted changes). If code and this file disagree, the code wins; fix the file.

## 1. Purpose, and who owns what

SimBox is a NetBox-style UI for the lab: racks, devices, switches, PDUs, port maps. **The UI is the product.**

| Piece             | Where                | Status                                                                                                                                                                       |
| ----------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web UI            | `apps/web`           | The product. Holds no placement rules; asks the API.                                                                                                                         |
| Reference API     | `apps/api`           | **Never deployed.** Shows the person who builds the real thing what to build. Runs against a fake SIMS for demos and tests.                                                  |
| Shared types      | `packages/contracts` | The owner's backend does **not** import it. A human copies objects out of it (list in `packages/contracts/README.md`).                                                       |
| SIMS              | owner's backend      | Exists. Owns devices, switches, PDUs, ports, projects, users, roles, permissions, tags, sites, networks, centers. SIMS ids are globally unique; SIMS never writes placement. |
| SimBox tables+API | owner's backend      | **Not built yet.** A human implements them there. See `docs/implementing-the-api.md` (human) and `docs/AGENT-IMPLEMENT-API.md` (Claude agent).                               |

**SimBox owns exactly five tables:** `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel` (entities in `apps/api/src/database/entities/`). Everything else is read and written through the SIMS API.

| SimBox decides                                                   | SIMS decides                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------------ |
| Where an item sits (rack, face, U) and whether a spot is allowed | Who the user is, their role per project (`me`)               |
| Which project owns which U of a rack (rack space)                | What an item is, who may see or edit it, ports, links        |
| Rooms and racks; the hardware model catalog                      | Projects, sites, tags, networks, centers, permissions        |
| Creation rules for its own tables (`creation-rules.config.ts`)   | The real yes/no on every SIMS write (SimBox only pre-checks) |

The browser talks only to the SimBox API. The SimBox API forwards the user's SIMS JWT on every SIMS call. A single Bearer token is the only auth. Role order is fixed by SIMS: Viewer=0, Developer=1, Admin=2, SysAdmin=3 (`packages/contracts/src/enums.ts`). The UI never names a role.

## 2. Repo map

```
apps/web/                 React 19 + Vite + MUI 7 + TanStack Query 5 + React Router 7 + RHF/zod + dnd-kit
  src/api/                http.ts (one fetch wrapper), keys.ts, *.queries.ts per area, visibleTabPolling.ts, invalidate.ts
  src/app/                providers, router, pages.ts (menu + routes), pageComponents.tsx (lazy pages), layout/
  src/auth/               sign-in page, token storage, 401 handling
  src/capabilities/       LabContext + <Can>: what the UI may render (from GET /capabilities)
  src/object-kinds/       what the drawer draws per ObjectKind
  src/features/<area>/    one folder per screen area (racks, sites, floating, drawer, ...)
  src/ui/                 shared building blocks (PageQuery, DialogQuery, Loading, ErrorBoundary, toasts, fields)
  src/theme/              palette.ts (every color), theme.ts (MUI), cssVariables.ts, global.css (shell + utilities), rackElevation.css, faceplate.css
apps/api/                 NestJS 11 + TypeORM 0.3 (reference only)
  src/<area>/             one Nest module per area: controller, service, dto/*.body.ts
  src/rack-elevations/    place / move / take out / validate placement, and rules/ (the rule pipeline)
  src/access/             CreationPolicy, rack-space policy, role helpers
  src/core/               shared loaders: ItemLoader, hardware-model catalog, rack contents, placement resolver
  src/object-kinds/       registry + one handler per ObjectKind
  src/database/           entities/, mappers/ (entity -> DTO), data-source
  src/migrations/         TypeORM Table API; runs on SQLite and MSSQL
  src/sims-api/           clients/ (SIMS_API_CALL placeholders), fake/ (in-memory SIMS), tokens, module
  src/demo/               demo data + seed CLI
packages/contracts/       enums, Viewable, ApiError, dto/, items/, sims-api/, rules/ (messages + geometry)
e2e/                      behave + Playwright (see e2e/README.md)
prototype/                the clickable prototype (UX reference; left as is)
deploy/                   web Dockerfile, nginx, Helm values (see deploy/README.md)
docs/                     this file, api-routes.md, backend-needs.md, implementing-the-api.md, AGENT-IMPLEMENT-API.md
plans/01-design/          simbox-plan.md (living status file)
```

Other files that matter: `instruction.md` (stays where it is), `.claude/` (team agents and skills, committed).

## 3. Request flow: dragging an item to a rack

Steps with the files that do them. U1 is at the bottom of a rack.

| #   | Step                                                                                                                                                                                                         | Where                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 1   | The user grabs an item (from a rack, or from the "Put in a rack" tray). The item becomes a `PlaceSubject`.                                                                                                   | `features/racks/RackDnd.tsx`, `useRackDrag.ts`, `useDragPointerTracking.ts`, `subject.ts`, `features/carry/`          |
| 2   | The pointer rests on a spot (rack, face, U). The pointer maths picks the spot. The UI shows "pending" (neutral).                                                                                             | `features/racks/dropTarget.ts`, `usePlacementValidation.ts`                                                           |
| 3   | After 120 ms on one spot, the web calls `POST /api/rack-elevations/validate-placement` with a `ValidatePlacementRequest` (same fields as place). Once per spot per drag; the old request is aborted on move. | `usePlacementValidation.ts` -> `api/rack-elevations.queries.ts` (`validatePlacement`) -> `api/http.ts` (Bearer token) |
| 4   | The API tags the request with an id and the token; the guard lets it through if a token is present.                                                                                                          | `common/request-context.middleware.ts`, `auth/jwt-forward.guard.ts`                                                   |
| 5   | The controller hands it to `RackElevationsService.validatePlacement`. The caller is fetched from SIMS `me` (once per request).                                                                               | `rack-elevations/rack-elevations.controller.ts`, `auth/current-user.service.ts`                                       |
| 6   | The item is loaded from SIMS as `Viewable<Item>` (full or restricted). Unknown -> 404. The item's current `RackElevation` row (if any) is read. "Already exactly here" -> `same: true`.                      | `core/item-loader.service.ts` -> SIMS `Items.getByIds`; `rack-elevations.service.ts`                                  |
| 7   | `PlacementContextBuilder` loads everything the rules need once: target rack, the item's hardware model, what already sits in the rack (occupants), rack space of the racks left and entered.                 | `rack-elevations/placement-context.builder.ts`, `core/rack-contents.loader.ts`, `core/hardware-model.catalog.ts`      |
| 8   | The spot is sanity-checked (`assertFaceFits`: 0U items only on the side strip), then the **rule pipeline** runs in order; the first refusal wins.                                                            | `rack-elevations/placement-spot.ts`, `rules/index.ts` (`PLACEMENT_RULES`, `firstFailure`)                             |
| 9   | The answer is `200 { ok: true }` or `{ ok: false, same, reason }`. `reason` is the `RuleMessages` text. Nothing is written.                                                                                  | `PlacementValidationDto` in `contracts/src/dto/rack-elevation.dto.ts`                                                 |
| 10  | The ghost goes green, red with the reason, or neutral if the validation failed. Only a known refusal blocks the drop.                                                                                        | `features/racks/placementValidationResult.ts`, `dragStatusMessage.ts`                                                 |
| 11  | On drop the web sends `POST /api/rack-elevations` (new) or `PATCH /api/rack-elevations/:id` with `version` (move). It does not wait for the validation: the API runs the same rules again.                   | `api/rack-elevations.queries.ts` (`runPlacement`), `features/racks/usePlaceItem.ts`                                   |
| 12  | The API runs the same pipeline (`assertRules`), writes the row with the optimistic lock, answers `RackElevationDto`. A refusal is 422 `RULE_BLOCKED`; a stale `version` is 409 `VERSION_CONFLICT`.           | `rack-elevations.service.ts` (`place`, `move`), `database/entities/rack-elevation.entity.ts`                          |
| 13  | Success or failure, the affected views reload. A 409 refreshes the item and says what is true now.                                                                                                           | `api/invalidate.ts` (`invalidatePlacement`), `features/racks/placeMessage.ts` (`conflictMessage`)                     |

### The rule pipeline

`apps/api/src/rack-elevations/rules/index.ts` lists the rules. Each is a pure function of a `PlacementContext` and returns a message or `null`. Order matters:

1. `item-visible`: restricted item -> "You can't move an item you can't see."
2. `edit-rights`: the caller can't edit it.
3. `connected-stays`: a connected item can't leave its rack (see `docs/implementing-the-api.md` for the owner decision that changes entry).
4. `fits-rack`: the U range must lie inside the rack.
5. `slot-free`: no overlap with another item, unless both are half depth on opposite faces.
6. `rack-space`: every U left and entered must be space the caller may use.

Full meaning of each rule: `docs/implementing-the-api.md`. Messages: `packages/contracts/src/rules/messages.ts`.

### SIMS port vs fake

- A **port** is an interface in `packages/contracts/src/sims-api/*.api.ts` (for example `ItemsApi`), bound to a token in `apps/api/src/sims-api/sims-api.tokens.ts`. Services inject the token and never know what is behind it.
- The **placeholder client** (`sims-api/clients/*.client.ts`) implements the port with `SIMS_API_CALL()` (answers 501 `SIMS_API_NOT_WIRED`), plus a comment saying what to send and expect.
- The **fake** (`sims-api/fake/`) implements the same ports in memory with the demo lab. `SIMS_API=fake` selects it (`sims-api/sims-api.module.ts`). Used by unit tests, local demo, and e2e.

## 4. Glossary

| Term                    | Meaning                                                                                                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Viewable<T>`           | What SIMS returns for an item by id: `{ access: 'full', data: T }` or `{ access: 'restricted', data: RestrictedItem }` (`contracts/src/viewable.ts`).                                                                                                                                |
| Restricted item         | An item the caller may not see. Only `id`, `kind`, `owner`, `centers`, allowed `tags` are known: never name, ports, IPs, project. It still occupies U and blocks others ("U12 is taken by a restricted item."). Tested in `apps/api/src/restricted-leak.e2e.spec.ts`.                |
| Object-kind registry    | One handler per `ObjectKind` (device, officeSwitch, dcSwitch, serialSwitch, pdu): `rackable`, `defaultHeight`, `canEdit`, `connectionCount`, `farEnds`. API: `apps/api/src/object-kinds/`. Web: `apps/web/src/object-kinds/` (what the drawer draws). Services never switch on kind. |
| Rule pipeline           | `PLACEMENT_RULES`: the ordered list of placement rules; the first refusal wins. Used by validate-placement, place, move and take-out.                                                                                                                                                |
| SIMS port vs fake       | See section 3.                                                                                                                                                                                                                                                                       |
| `RackElevation` version | Integer on every `RackElevation` row, starting at 1, +1 on each move. Move and take-out must send the version they saw; a mismatch is 409 `VERSION_CONFLICT`. Place of an already-racked item is also 409.                                                                           |
| Creation rules          | `apps/api/src/config/creation-rules.config.ts`: lowest role needed to create or change each SimBox-owned thing. Checked by `CreationPolicy` against roles from SIMS `me`.                                                                                                            |
| Rack space              | A U range of a rack owned by one SIMS project (`RackSlotOwnership`). Only the lab-setup (SysAdmin) screens show the project.                                                                                                                                                         |
| Side strip / 0U         | `RackFace.Side`: items with height 0 (PDUs); no U position. Only 0U items go there, and they go only there.                                                                                                                                                                          |
| Capabilities            | `GET /capabilities`: what the UI may render. `LabContext` and `<Can>` use it.                                                                                                                                                                                                        |

## 5. Where do I add X?

### A placement rule

1. New file `apps/api/src/rack-elevations/rules/<name>.rule.ts` exporting a `PlacementRule` (`id`, `check(ctx)`).
2. Add it to `PLACEMENT_RULES` in `rules/index.ts` at the right place in the order.
3. Need more data? Add a field to `PlacementContext` (`placement-context.ts`) and load it in `placement-context.builder.ts`. Rules do no queries.
4. Add the user-facing text to `RuleMessages` in `packages/contracts/src/rules/messages.ts` (say what is blocked, never which role).
5. Tests: `<name>.rule.spec.ts`, a row in `rules/rules-matrix.spec.ts`, and update `rules/rules-order.spec.ts`.
6. Web: nothing. It shows `reason` from the validate-placement route. Do not add a rule to `apps/web`.
7. Update `docs/implementing-the-api.md` (rule list) and, if the validate-placement/place behaviour changes, `docs/api-routes.md`.

### A route

1. Request/response types in `packages/contracts/src/dto/<area>.dto.ts` (`*Request`, `*Dto`), exported from `dto/index.ts`.
2. API: a module under `apps/api/src/<area>/` with `<area>.controller.ts`, `<area>.service.ts`, `dto/<name>.body.ts` (class-validator class `implements` the contract request), and the module in `FEATURES` in `app.module.ts`.
3. Needs SIMS? Add a method to the port in `contracts/src/sims-api/`, a placeholder in `sims-api/clients/` (with the comment), and an implementation in `sims-api/fake/apis/`.
4. Document the route in `docs/api-routes.md` (the web contract). If the web changes, update that file in the same change.
5. Web: a hook or function in `apps/web/src/api/<area>.queries.ts`, a key in `api/keys.ts`, and invalidation (`api/invalidate.ts`) after writes.
6. Tests: an e2e spec using `apps/api/src/testing/test-app.ts`.

### A page

1. Add an entry to `PAGE_LIST` in `apps/web/src/app/pages.ts`: `key`, `path`, `label`, `icon`, `errorTitle`, `roots` (query-key roots the menu click resets), optional `show(caps)`.
2. Add the same `key` to `PAGE_COMPONENTS` in `app/pageComponents.tsx` (lazy import). It is typed by `PageKey`, so a missing one does not compile.
3. Put the page in `features/<area>/<Name>Page.tsx` as a **named** export. Use `PageQuery` for loading and errors.
4. Add data hooks in `api/<area>.queries.ts`. For a view that can drift, spread `...visibleTabPollingOptions`.

### A hardware-model field

1. Entity `apps/api/src/database/entities/hardware-model.entity.ts` and a **new** migration in `apps/api/src/migrations/` (never edit an applied one), registered in `migrations/index.ts`.
2. Mapper `database/mappers/hardware-model.mapper.ts`.
3. Contract: `HardwareModelDto` and the create/update requests in `packages/contracts/src/dto/hardware-model.dto.ts`.
4. Body class `apps/api/src/hardware-models/dto/hardware-model.body.ts`, and the service (`hardware-models.service.ts`, `clean()` and create).
5. Fake and demo data: `apps/api/src/demo/simbox-demo-data.ts`.
6. Web: `features/hardware-models/ModelDialog.tsx` and `HardwareModelsPage.tsx`.
7. If the field changes height or depth, the owner decision applies: re-validate racked items (see `docs/implementing-the-api.md`, "Owner decisions").
8. Update `docs/api-routes.md` only if routes change; update the contracts README if the object list changes.

## 6. Web structure

| Folder          | What goes there                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api/`          | Everything that talks to the API. `http.ts` is the only `fetch` (Bearer token, one `ApiError` shape, 401 ends the session, abort support). `*.queries.ts`: query hooks, plain fetchers, mutations per area. `keys.ts`: query keys. `invalidate.ts`: what reloads after a write. `visibleTabPolling.ts`: polling options.                                    |
| `app/`          | Wiring: `providers.tsx` (order documented in the file), `router.tsx`, `pages.ts`, `pageComponents.tsx`, `queryClient.ts`, `layout/` (AppShell, TopBar, SideNav, ShellGate).                                                                                                                                                                                 |
| `auth/`         | Sign-in page, token in `localStorage` (`simbox.token`), `RequireAuth`, session-ended handling.                                                                                                                                                                                                                                                              |
| `capabilities/` | `LabContext` (caps + lookups) and `<Can>`.                                                                                                                                                                                                                                                                                                                  |
| `features/`     | One folder per area. A feature owns its components, its hooks and its tests. Features do import each other in places (for example sites use the racks dialogs); put anything used by many features in `ui/`.                                                                                                                                                |
| `ui/`           | Shared pieces with no feature knowledge: `PageQuery`, `DialogQuery`, `Loading`, `ErrorBoundary`, `ErrorPanel`, toasts, form fields, `useZodForm`, `createContextWithRequiredProvider`.                                                                                                                                                                      |
| `theme/`        | `palette.ts` (the only place a color is set: 3 brand colors plus light/dark neutrals), `theme.ts` (MUI theme and component defaults), `cssVariables.ts` (writes `--bg`, `--ink`, `--accent`, ... from the MUI theme), `SchemeProvider` (light/dark), `global.css` (shell grid, utilities), `rackElevation.css` and `faceplate.css` (rack drawing geometry). |
| `object-kinds/` | Per-kind drawer detail (`registry.tsx`) and kind labels.                                                                                                                                                                                                                                                                                                    |

Gate order for a page (outside in): `RequireAuth` -> `SignedIn` (drawer, carry tray) -> `AppShell` (layout, error boundary, Suspense skeleton) -> `ShellGate` (capabilities + lookups) -> `PageGate` (page hidden for this user goes to the dashboard). Described in `app/PageGate.tsx`.

Rack geometry in the web (`features/racks/rackGeometry.ts`) is display-only: where to draw a range and how many U look free. It decides nothing.

## 7. Data freshness policy

The owner's CLI changes data outside the UI, so the UI favours accuracy over fewer requests (owner decision, 2026-10-17).

| What                                     | Behaviour                                                                                                                                                                                                                                                                                                        | Where                                                                                                                       |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Every view                               | Reloads when the tab regains focus (TanStack default, left on).                                                                                                                                                                                                                                                  | `app/queryClient.ts`                                                                                                        |
| Rack view, item drawer, floating devices | Also reload every 30 s while the tab is visible. Paused in the background. No push.                                                                                                                                                                                                                              | `api/visibleTabPolling.ts`, used in `rooms.queries.ts`, `items.queries.ts`, `devices.queries.ts`                            |
| Drawer open                              | Shows cached data at once and refreshes in the background (no "Loading" flash for an item seen before).                                                                                                                                                                                                          | `features/drawer/DrawerProvider.tsx`                                                                                        |
| Menu click                               | Resets the page's query roots, so the page loads fresh (or shows why it can't).                                                                                                                                                                                                                                  | `app/pages.ts` (`resetPage`)                                                                                                |
| After a write                            | Related views reload: `invalidateLab`, `invalidatePlacement`, `invalidateReference`.                                                                                                                                                                                                                             | `api/invalidate.ts`                                                                                                         |
| Retries / reconnect                      | No retries (an error shows at once). A reconnect refetches, like a refocus.                                                                                                                                                                                                                                      | `app/queryClient.ts`                                                                                                        |
| A refresh fails with data on screen      | Old data stays; a `RefreshFailedNotice` in that component says when the data is from and when the next try comes (every 30 s, only while failed, paused in a background tab). It goes away when a try works. Forms and dialogs are not touched. A first-load failure still shows the error panel with Try again. | `ui/RefreshFailedNotice.tsx`, `api/failedRefreshRetry.ts`, used by `PageQuery`, `DialogQuery`, the drawer and the rack view |
| Rack-elevation writes                    | The `version` check stays. 409 `VERSION_CONFLICT` reloads the views and says what is true now.                                                                                                                                                                                                                   | `features/racks/usePlaceItem.ts`, `placeMessage.ts`                                                                         |

An expired token is noticed within 30 s of a visible tab (the next poll gets a 401). A cheaper polling option (ETag) is item 2 in `docs/backend-needs.md`.

## 8. Naming and conventions (what the code does today)

| Area                   | Convention                                                                                                                                              | Example                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Web components         | `PascalCase.tsx`, one main component per file, named export                                                                                             | `features/racks/RackElevation.tsx`                 |
| Web hooks / helpers    | `useThing.ts` for hooks, `camelCase.ts` for plain functions                                                                                             | `usePlacementValidation.ts`, `dropTarget.ts`       |
| Web API layer          | `<area>.queries.ts` (hooks + fetchers + mutations). Query keys only in `keys.ts`.                                                                       | `api/rack-elevations.queries.ts`                   |
| Web tests              | Next to the file, `<name>.test.ts(x)`, Vitest                                                                                                           | `usePlacementValidation.test.tsx`                  |
| API files              | `<name>.<role>.ts`: `.controller`, `.service`, `.module`, `.policy`, `.rule`, `.client`, `.kind`, `.widget`, `.entity`, `.mapper`, `.composer`, `.body` | `rules/slot-free.rule.ts`                          |
| API request bodies     | Class `XxxBody` in `<area>/dto/<name>.body.ts`, `implements` the contract `XxxRequest`, validated with class-validator                                  | `rack-elevations/dto/placement.body.ts`            |
| API tests              | `<file>.spec.ts` next to the file (Jest); whole-app tests are `*.e2e.spec.ts`                                                                           | `rules/slot-free.rule.spec.ts`, `app.e2e.spec.ts`  |
| API errors             | Throw through `Errors.*` (`common/errors.ts`); one `ApiError` shape out (`common/api-error.filter.ts`)                                                  | `Errors.ruleBlocked(message)`                      |
| Contracts              | Files `kebab-case`; response types end `Dto`, request types end `Request`; SIMS interfaces end `Api` in `sims-api/*.api.ts`                             | `RackElevationDto`, `PlaceItemRequest`, `ItemsApi` |
| Contracts import rule  | Files import only siblings in `packages/contracts/src`, so any file can be copied out alone                                                             | see `packages/contracts/README.md`                 |
| User-facing words      | Say what is blocked, never which role. Plain sentences. Rule words live in `rules/messages.ts`.                                                         | `RuleMessages`, `SimBoxMessages`                   |
| Error codes            | UPPER_SNAKE strings from `ApiErrorCode`; SIMS codes pass through                                                                                        | `VERSION_CONFLICT`                                 |
| Web test hooks for e2e | Ids/classes/aria labels listed in the plan ("Web test hooks") must keep working                                                                         | `#work`, `figure.rack`, `.item`                    |
| Formatting             | Prettier and ESLint at the repo root (`pnpm format`, `pnpm lint`)                                                                                       |                                                    |

## 9. Styling convention

- **Use MUI** for UI. One token system: `apps/web/src/theme/palette.ts` is the only place a color is set (the three brand colors and the light/dark neutrals). `theme.ts` turns them into the MUI theme, and `cssVariables.ts` writes the CSS variables (`--c1`..`--c3`, `--bg`, `--ink`, `--accent`, ...) from that theme, so the plain CSS files read the same tokens. Do not hard-code colors elsewhere.
- **Wrappers over MUI** keep call sites short and the e2e hooks stable: `ui/Button.tsx` (`primary`, `danger`, `small`), `ui/fields.tsx` (labelled text, number, textarea, native select, checkbox, radio), `ui/layout.tsx` (`Panel`, `Callout`, `Tools`, form body and actions), `ui/chips.tsx`, `ui/Table.tsx`, `ui/Seg.tsx`. Selects stay native (`NativeSelect`).
- **What stays plain CSS** (about 320 lines in `global.css`): the page shell grid (`#app`, `.shell`, `#nav`, `#work`, `#drawer` and their phone rules), a few text utilities (`.hint`, `.eyebrow`, `.mono`, `.num`, `.muted`), the logo, the drawer's `dl.meta`, and the error details list. The rack drawing (`rackElevation.css`: frame, rails, items, drop ghost, carry tray, legend) and the switch faceplate (`faceplate.css`) are layout geometry from rack math (`--u` per rack unit, used by `rackGeometry.ts`), which MUI has no equivalent for. Do not add UI styling to these files; use MUI components and `sx`.
- Keep the e2e hooks (section 8) intact when changing markup: ids, classes (`.item`, `.restricted`, `.rack-head`, `.toast`, `.bad`, `.nav-label`), roles and labels are what the browser tests find.

## 10. Known gaps and next steps

See `plans/01-design/simbox-plan.md` ("Codebase review", "Progress") and `docs/backend-needs.md`.
