# SimBox architecture

How the code is laid out and why. Read this first; then `docs/api-routes.md` (every route) and `docs/implementing-the-api.md` (building the backend).

If code and this file disagree, the code wins; fix the file.

## 1. Purpose, and who owns what

SimBox is a NetBox-style **view** of the lab: racks, devices, switches, PDUs, port maps. **The UI is the product.**

**SimBox only shows; it never changes anything (decided 2026-10-29).** Rooms, racks, devices, switches, connections, rack space, hardware models and permissions are all created and changed in SIMS. SimBox reads them through the SIMS API.

| Piece           | Where                | Status                                                                                                                                       |
| --------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Web UI          | `apps/web`           | The product. Read only: no forms, no drag and drop, no edit buttons.                                                                         |
| Reference API   | `apps/api`           | **Never deployed.** GET routes only. Shows the person who builds the real thing what to build. Runs against a fake SIMS for demos and tests. |
| Shared types    | `packages/contracts` | The owner's backend does **not** import it. A human copies objects out of it (list in `packages/contracts/README.md`).                       |
| SIMS            | owner's backend      | Exists. Owns everything SimBox shows, and every change to it.                                                                                |
| SimBox read API | owner's backend      | **Not built yet.** See `docs/implementing-the-api.md` (human) and `docs/AGENT-IMPLEMENT-API.md` (Claude agent).                              |

SimBox reads five tables of its own (`Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel`; entities in `apps/api/src/database/entities/`). SIMS or its tools write them. Everything else comes from the SIMS API.

| SimBox decides                                                                  | SIMS decides                                         |
| ------------------------------------------------------------------------------- | ---------------------------------------------------- |
| How to show the lab: racks, rooms, port maps, search, dashboard                 | Who the user is, their role per project (`me`)       |
| Who may read the rack space list (SysAdmin) and a project's permissions (Admin) | What an item is, who may see it, its ports and links |
|                                                                                 | Every create, edit, move, connect and delete         |

The browser talks only to the SimBox API. The SimBox API forwards the user's SIMS JWT on every SIMS call. A single Bearer token is the only auth. Role order is fixed by SIMS: Viewer=0, Developer=1, Admin=2, SysAdmin=3 (`packages/contracts/src/enums.ts`). The UI never names a role.

## 2. Repo map

```
apps/web/                 React 19 + Vite + MUI 7 + TanStack Query 5 + React Router 7
  src/api/                http.ts (one fetch wrapper, GET plus sign-in), keys.ts, *.queries.ts per area, visibleTabPolling.ts
  src/app/                providers, router, pages.ts (menu + routes), pageComponents.tsx (lazy pages), layout/
  src/auth/               sign-in page, token storage, 401 handling
  src/capabilities/       LabContext: which extra pages to show (from GET /capabilities) and lookups
  src/object-kinds/       what the drawer draws per ObjectKind
  src/features/<area>/    one folder per screen area (racks, sites, floating, drawer, office, ...)
  src/ui/                 shared building blocks (PageQuery, Loading, ErrorBoundary, toasts, fields)
  src/theme/              palette.ts (every color), theme.ts (MUI), cssVariables.ts, global.css (shell + utilities), rackElevation.css, faceplate.css
apps/api/                 NestJS 11 + TypeORM 0.3 (reference only, GET routes)
  src/<area>/             one Nest module per area: controller, service
  src/access/             capabilities, the two read checks (read-access.ts), role helpers
  src/core/               shared loaders: ItemLoader, hardware-model catalog, rack contents, placement resolver
  src/object-kinds/       registry + one handler per ObjectKind
  src/database/           entities/, mappers/ (entity -> DTO), data-source
  src/migrations/         TypeORM Table API; runs on SQLite and MSSQL
  src/sims-api/           clients/ (SIMS_API_CALL placeholders), fake/ (in-memory SIMS), tokens, module
  src/demo/               demo data + seed CLI
packages/contracts/       enums, Viewable, ApiError, dto/, items/, sims-api/, rules/ (messages + rack labels)
e2e/                      behave + Playwright (see e2e/README.md)
prototype/                the clickable prototype (UX reference; left as is, still shows the old editing)
deploy/                   web Dockerfile, nginx, Helm values (see deploy/README.md)
docs/                     this file, api-routes.md, backend-needs.md, implementing-the-api.md, AGENT-IMPLEMENT-API.md
plans/01-design/          simbox-plan.md (living status file)
```

Other files that matter: `instruction.md` (stays where it is), `.claude/` (team agents and skills, committed).

## 3. Request flow: opening a room

| #   | Step                                                                                                                                                                        | Where                                                               |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | The user picks a site and room. The web asks `GET /api/rooms/:id/view`, and polls it every 30 s while the tab is visible.                                                   | `features/sites/SitesPage.tsx`, `api/rooms.queries.ts`              |
| 2   | The API tags the request with an id and the token; the guard lets it through if a token is present.                                                                         | `common/request-context.middleware.ts`, `auth/jwt-forward.guard.ts` |
| 3   | The room's racks, their `RackElevation` rows and rack space are read from SimBox's tables in one go.                                                                        | `rooms/room-view.composer.ts`, `racks/rack-view.composer.ts`        |
| 4   | The racked items are loaded from SIMS as `Viewable<Item>`: DC switches, serial switches and PDUs through `getPublicByIds`, devices through `getByIds` (full or restricted). | `core/item-loader.service.ts`                                       |
| 5   | The caller comes from SIMS `me` (once per request); rack space says only `mine` or not.                                                                                     | `access/my-projects.service.ts`                                     |
| 6   | The answer is a `RoomViewDto`. The web draws each rack (U1 at the bottom); a restricted item is a hatched block with no name.                                               | `features/racks/RackElevation.tsx`, `RackItem.tsx`                  |
| 7   | Clicking an item opens the drawer: `GET /api/items/:kind/:id` (details, ports, where it is). Restricted -> 403 and a plain message.                                         | `features/drawer/`, `items/item-detail.service.ts`                  |

### SIMS port vs fake

- A **port** is an interface in `packages/contracts/src/sims-api/*.api.ts` (for example `ItemsApi`), bound to a token in `apps/api/src/sims-api/sims-api.tokens.ts`. Services inject the token and never know what is behind it.
- The **placeholder client** (`sims-api/clients/*.client.ts`) implements the port with `SIMS_API_CALL()` (answers 501 `SIMS_API_NOT_WIRED`), plus a comment saying what to send and expect.
- The **fake** (`sims-api/fake/`) implements the same ports in memory with the demo lab. `SIMS_API=fake` selects it (`sims-api/sims-api.module.ts`). Used by unit tests, local demo, and e2e.

## 4. Glossary

| Term                 | Meaning                                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Viewable<T>`        | What SIMS returns for an item by id: `{ access: 'full', data: T }` or `{ access: 'restricted', data: RestrictedItem }` (`contracts/src/viewable.ts`).                                                                          |
| Restricted item      | An item the caller may not see. Only `id`, `kind`, `owner`, `centers`, allowed `tags` are known: never name, ports, IPs, project. It still shows as taking its U. Tested in `apps/api/src/restricted-leak.e2e.spec.ts`.        |
| Public kinds         | DC switches, serial switches and PDUs (`PUBLIC_KINDS`): everyone sees them in full.                                                                                                                                            |
| Object-kind registry | One handler per `ObjectKind` (device, officeSwitch, dcSwitch, serialSwitch, pdu): `defaultHeight`, `connectionCount`, `farEnds`. API: `apps/api/src/object-kinds/`. Web: `apps/web/src/object-kinds/` (what the drawer draws). |
| SIMS port vs fake    | See section 3.                                                                                                                                                                                                                 |
| Rack space           | A U range of a rack owned by one SIMS project (`RackSlotOwnership`). Rack views say only `mine`; only the Admin page (SysAdmin) shows the project.                                                                             |
| Side strip / 0U      | `RackFace.Side`: items with height 0 (PDUs); no U position.                                                                                                                                                                    |
| Capabilities         | `GET /capabilities`: `{ accessProjectIds, labSetup }`. Which extra pages (Permissions, Admin) the menu shows. `LabContext` holds it.                                                                                           |

## 5. Where do I add X?

### A route

1. Response type in `packages/contracts/src/dto/<area>.dto.ts` (`*Dto`), exported from `dto/index.ts`.
2. API: a module under `apps/api/src/<area>/` with `<area>.controller.ts` (GET only) and `<area>.service.ts`, and the module in `FEATURES` in `app.module.ts`.
3. Needs SIMS? Add a method to the port in `contracts/src/sims-api/`, a placeholder in `sims-api/clients/` (with the comment), and an implementation in `sims-api/fake/apis/`.
4. Document the route in `docs/api-routes.md` (the web contract).
5. Web: a hook in `apps/web/src/api/<area>.queries.ts` and a key in `api/keys.ts`.
6. Tests: an e2e spec using `apps/api/src/testing/test-app.ts`.

### A page

1. Add an entry to `PAGE_LIST` in `apps/web/src/app/pages.ts`: `key`, `path`, `label`, `icon`, `errorTitle`, `roots` (query-key roots the menu click resets), optional `show(caps)`.
2. Add the same `key` to `PAGE_COMPONENTS` in `app/pageComponents.tsx` (lazy import). It is typed by `PageKey`, so a missing one does not compile.
3. Put the page in `features/<area>/<Name>Page.tsx` as a **named** export. Use `PageQuery` for loading and errors.
4. Add data hooks in `api/<area>.queries.ts`. For a view that can drift, spread `...visibleTabPollingOptions`.

### A hardware-model field

1. Entity `apps/api/src/database/entities/hardware-model.entity.ts` and a **new** migration in `apps/api/src/migrations/` (never edit an applied one), registered in `migrations/index.ts`.
2. Mapper `database/mappers/hardware-model.mapper.ts` and `HardwareModelDto` in `packages/contracts/src/dto/hardware-model.dto.ts`.
3. Demo data: `apps/api/src/demo/simbox-demo-data.ts`.
4. Web: `features/hardware-models/HardwareModelsPage.tsx`.

## 6. Web structure

| Folder          | What goes there                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api/`          | Everything that talks to the API. `http.ts` is the only `fetch` (Bearer token, one `ApiError` shape, 401 ends the session, abort support; GET plus the sign-in POST). `*.queries.ts`: query hooks per area. `keys.ts`: query keys.                                                                                                                          |
| `app/`          | Wiring: `providers.tsx` (order documented in the file), `router.tsx`, `pages.ts`, `pageComponents.tsx`, `queryClient.ts`, `layout/` (AppShell, TopBar, SideNav, ShellGate).                                                                                                                                                                                 |
| `auth/`         | Sign-in page, token in `localStorage` (`simbox.token`), `RequireAuth`, session-ended handling.                                                                                                                                                                                                                                                              |
| `capabilities/` | `LabContext` (caps + lookups).                                                                                                                                                                                                                                                                                                                              |
| `features/`     | One folder per area. A feature owns its components, its hooks and its tests. Put anything used by many features in `ui/`.                                                                                                                                                                                                                                   |
| `ui/`           | Shared pieces with no feature knowledge: `PageQuery`, `Loading`, `ErrorBoundary`, `ErrorPanel`, toasts, fields, `createContextWithRequiredProvider`.                                                                                                                                                                                                        |
| `theme/`        | `palette.ts` (the only place a color is set: 3 brand colors plus light/dark neutrals), `theme.ts` (MUI theme and component defaults), `cssVariables.ts` (writes `--bg`, `--ink`, `--accent`, ... from the MUI theme), `SchemeProvider` (light/dark), `global.css` (shell grid, utilities), `rackElevation.css` and `faceplate.css` (rack drawing geometry). |
| `object-kinds/` | Per-kind drawer detail (`registry.tsx`) and kind labels.                                                                                                                                                                                                                                                                                                    |

Gate order for a page (outside in): `RequireAuth` -> `SignedIn` (drawer) -> `AppShell` (layout, error boundary, Suspense skeleton) -> `ShellGate` (capabilities + lookups) -> `PageGate` (page hidden for this user goes to the dashboard). Described in `app/PageGate.tsx`.

Rack geometry in the web (`features/racks/rackGeometry.ts`) is display only: where to draw a range and how many U look free.

## 7. Data freshness policy

Everything changes in SIMS, outside SimBox, so the UI favours accuracy over fewer requests (owner decision, 2026-10-17).

| What                                                      | Behaviour                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every view                                                | Reloads when the tab regains focus (TanStack default, left on).                                                                                                                                                                                                               |
| Rack view, item drawer, floating devices, office switches | Also reload every 30 s while the tab is visible. Paused in the background. No push.                                                                                                                                                                                           |
| Drawer open                                               | Shows cached data at once and refreshes in the background (no "Loading" flash for an item seen before).                                                                                                                                                                       |
| Menu click                                                | Resets the page's query roots, so the page loads fresh (or shows why it can't).                                                                                                                                                                                               |
| Retries / reconnect                                       | No retries (an error shows at once). A reconnect refetches, like a refocus.                                                                                                                                                                                                   |
| A refresh fails with data on screen                       | Old data stays; a `RefreshFailedNotice` in that component says when the data is from and when the next try comes (every 30 s, only while failed, paused in a background tab). It goes away when a try works. A first-load failure still shows the error panel with Try again. | `ui/RefreshFailedNotice.tsx`, `api/failedRefreshRetry.ts`, used by `PageQuery`, the drawer and the rack view |

An expired token is noticed within 30 s of a visible tab (the next poll gets a 401). A cheaper polling option (ETag) is item 1 in `docs/backend-needs.md`.

## 8. Naming and conventions (what the code does today)

| Area                   | Convention                                                                                                                          | Example                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Web components         | `PascalCase.tsx`, one main component per file, named export                                                                         | `features/racks/RackElevation.tsx`              |
| Web hooks / helpers    | `useThing.ts` for hooks, `camelCase.ts` for plain functions                                                                         | `useDebouncedCallback.ts`, `rackGeometry.ts`    |
| Web API layer          | `<area>.queries.ts` (query hooks and fetchers). Query keys only in `keys.ts`.                                                       | `api/rooms.queries.ts`                          |
| Web tests              | Next to the file, `<name>.test.ts(x)`, Vitest                                                                                       | `RackElevation.test.tsx`                        |
| API files              | `<name>.<role>.ts`: `.controller`, `.service`, `.module`, `.client`, `.kind`, `.widget`, `.entity`, `.mapper`, `.composer`, `.body` | `racks/rack-view.composer.ts`                   |
| API tests              | `<file>.spec.ts` next to the file (Jest); whole-app tests are `*.e2e.spec.ts`                                                       | `rack-view.composer.spec.ts`, `app.e2e.spec.ts` |
| API errors             | Throw through `Errors.*` (`common/errors.ts`); one `ApiError` shape out (`common/api-error.filter.ts`)                              | `Errors.forbidden()`                            |
| Contracts              | Files `kebab-case`; response types end `Dto`; SIMS interfaces end `Api` in `sims-api/*.api.ts`                                      | `RackViewDto`, `ItemsApi`                       |
| Contracts import rule  | Files import only siblings in `packages/contracts/src`, so any file can be copied out alone                                         | see `packages/contracts/README.md`              |
| User-facing words      | Plain sentences, never a role name. SimBox's own refusals live in `rules/messages.ts`.                                              | `SimBoxMessages`                                |
| Error codes            | UPPER_SNAKE strings from `ApiErrorCode`; SIMS codes pass through                                                                    | `ITEM_RESTRICTED`                               |
| Web test hooks for e2e | Ids/classes/aria labels listed in the plan ("Web test hooks") must keep working                                                     | `#work`, `figure.rack`, `.item`                 |
| Formatting             | Prettier and ESLint at the repo root (`pnpm format`, `pnpm lint`)                                                                   |                                                 |

## 9. Styling convention

- **Use MUI** for UI. One token system: `apps/web/src/theme/palette.ts` is the only place a color is set (the three brand colors and the light/dark neutrals). `theme.ts` turns them into the MUI theme, and `cssVariables.ts` writes the CSS variables (`--c1`..`--c3`, `--bg`, `--ink`, `--accent`, ...) from that theme, so the plain CSS files read the same tokens. Do not hard-code colors elsewhere.
- **Wrappers over MUI** keep call sites short and the e2e hooks stable: `ui/Button.tsx` (`primary`, `danger`, `small`), `ui/fields.tsx` (labelled fields for sign-in and filters), `ui/layout.tsx` (`Panel`, `Callout`, `Tools`), `ui/chips.tsx`, `ui/Table.tsx`, `ui/Seg.tsx`. Selects stay native (`NativeSelect`).
- **What stays plain CSS** (about 320 lines in `global.css`): the page shell grid (`#app`, `.shell`, `#nav`, `#work`, `#drawer` and their phone rules), a few text utilities (`.hint`, `.eyebrow`, `.mono`, `.num`, `.muted`), the logo, the drawer's `dl.meta`, and the error details list. The rack drawing (`rackElevation.css`: frame, rails, items, legend) and the switch faceplate (`faceplate.css`) are layout geometry from rack math (`--u` per rack unit, used by `rackGeometry.ts`), which MUI has no equivalent for. Do not add UI styling to these files; use MUI components and `sx`.
- Keep the e2e hooks (section 8) intact when changing markup: ids, classes (`.item`, `.restricted`, `.rack-head`, `.toast`, `.bad`, `.nav-label`), roles and labels are what the browser tests find.

## 10. Known gaps and next steps

See `plans/01-design/simbox-plan.md` ("Codebase review", "Progress") and `docs/backend-needs.md`.
