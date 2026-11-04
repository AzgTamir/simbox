# SimBox — plan

A NetBox-style UI for the existing lab system: racks, devices, switches, PDUs, port maps.
Approved in the design interview on 2026-10-01. Artifact (plan + clickable prototype): https://claude.ai/artifact/Htk8TWb5d9gsJSzZcoPrpQ

## Phase 0 — Design (done)

- [x] Design interview: 5 rounds, approved
- [x] Plan file (this)
- [x] Artifact: spec + mockups + clickable prototype (fake data)
- [x] Review round 3 changes (2026-10-01): rack items name-only, Floating devices page, new tags, API error display, no role names in UI, login page, fixed + collapsible menu, bigger centered rack name, DeviceType → HardwareModel
- [x] Top bar shows the user's name only, never their roles
- [x] E2E tests with behave + Playwright in `e2e/`, running against the prototype (copy in `prototype/`): 7 features, 25 scenarios, all pass
- [x] Fix found by the e2e tests: first click on a search result didn't open the item (blur redraw)
- [x] User reviews the artifact — superseded: the full app was built from the artifact (see the last item below) and reviewed in the 2026-10-17 codebase review
- [x] Build everything in the artifact (Phases 1–3 + e2e on the real app) and ship `simbox-src.tar` — see "Build notes" below

## Phase 1 — Scaffold

- [x] pnpm monorepo: `apps/web`, `apps/api`, `packages/contracts`
- [x] Lint, format, tsconfig base, test runner (vitest web / jest api)
- [x] `apps/web/src/theme/palette.ts` — the 3 brand colors, the only place they're set
- [x] Shared enums + `Viewable<T>` in `packages/contracts`

## Phase 2 — SimBox API (NestJS + TypeORM, same MSSQL, new tables only)

- [x] Entities + migrations: `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel`
- [x] Your-API adapter: small ports (Auth, Identity, Items, Search, Devices, Connections, OfficeSwitches, Infrastructure, Sites, Reference, Tags: create, ProjectAccess: list / add / remove) + demo HTTP client
- [x] JWT forward guard + current-user decorator (no caching)
- [x] `api-error.filter.ts`: one `ApiError` shape (status, code, message, requestId); passes your API's status + message through
- [x] `creation-rules.config.ts` + `CreationPolicy` (checks SimBox tables only)
- [x] Placement rules, one file each: bounds, collision, connected-must-stay, rack space, edit rights
- [x] Endpoints: capabilities, rooms, racks, rack view, rack elevations (place / move / unrack, with version), rack space, hardware models, floating devices, tags (pass-through), search, dashboard, project permissions (pass-through to your API, no table)
- [x] Unit tests for every rule + policy

## Phase 3 — SimBox web (React + TS + Vite, MUI, TanStack Query, React Router, RHF + zod, dnd-kit)

- [x] Sign-in page before everything (your API's login, same JWT); 401 anywhere → sign-in → back to the same page; sign out
- [x] Shell: logo (svg cube, colors from `palette.ts`), signed-in user from `me`, side menu fixed while the page scrolls and collapsible to icons (remembered per browser; icon rail on phones), capabilities hook, `<Can>`; create options render only when allowed; admin nav only for SysAdmin
- [x] Sites → rooms; DC / storage rooms show rack elevations (front / rear, 0U PDU strip, owned space)
- [x] Rack items show the name only; model and details open in the drawer. Rack name big and centered
- [x] Drag + drop with rule feedback, undo toast, conflict refresh; keyboard "Move…" form as fallback
- [x] Floating devices page; "Put in a rack" opens the racks with the device in a sticky tray to drag from
- [x] API error display: form box, red toast with Details, page panel with Try again; "Details for support" with request ID
- [x] Tag picker on device + switch edit: existing tags or a new one (created in your API on save); bulk edit accepts new tags too
- [x] Device page: ports (network name, MAC annotation, switch + port #), outlets, serial
- [x] Switch page port grid; PDU outlet map; office room list; office-switch move dialog + disconnect all
- [x] Search + filters (shareable URL); bulk edit
- [x] Hardware models list / editor (devices, switches, PDUs); create device from a model or from scratch
- [x] Dashboard: 7 widgets scoped to your projects
- [x] Permissions page (Admin on ≥1 project): list, add, remove users / LDAP groups per project, through your API
- [x] Admin page (SysAdmin): rooms, racks, rack space ownership
- [x] Light / dark switch in the top bar (the only theme control users get)

## Phase 4 — Your side (owner: you)

- [ ] Migration on your tables: `portNumber` on 3 switch-port tables, `hardwareModelId` on Device / OfficeSwitch / DeviceSwitch / SerialSwitch / PDU; tags on switches if missing
- [ ] Map the SimBox API contract to your real endpoints (incl. login and tag create)
- [ ] Error messages fit to show users as is, with no role names
- [ ] Your API returns `{ access: 'restricted', data: { id, kind, owner, centers, tags } }` for hidden items asked for by id
- [ ] Allowed-tags list in your backend config

## Phase 5 — QA

- [ ] Persona walkthrough: Viewer / Developer / Admin / SysAdmin
- [x] Drag rules matrix test (`apps/api/src/rack-elevations/rules/rules-matrix.spec.ts`, 33 rows)
- [x] Restricted items never leak name, ports or project (`apps/api/src/restricted-leak.e2e.spec.ts`)
- [x] Point `e2e/` at the real app: `SIMBOX_BASE_URL` + test user, seed the demo data, add a `page.route` failure injector in `support/failures.py`
- [ ] Run `behave` on every change (CI job)

## Decisions (short)

> Note: in this file "your API" / "their API" means **SIMS**, the owner's existing backend, not the SimBox API in `apps/api` (a reference implementation that is never deployed).

- **SimBox is view only (2026-10-29).** No creating, editing, moving, connecting or deleting in SimBox. All of that happens in SIMS, and every read goes to the SIMS API. The reference API keeps GET routes only (plus sign-in, sign-out and the fake's test reset). Older decisions below about editing, placement rules, creation rules and the version check no longer apply; see "View only (2026-10-29)".
- Site → Room → Rack. Every room is a DC room (no room types). Zone untouched, unrelated.
- **Office switches have no location (2026-10-28).** No office room type, no room on an office switch, no "move to room". They have their own page, "Office switches" (`GET /office-switches`), with each switch's port map and Disconnect all. Floating and office devices may connect to any office switch; racked devices to the DC switches in their room. Migration `1759300000002` deletes existing office rooms. SIMS no longer needs `OfficeSwitch.roomId`.
- Sites, rooms, racks, rack space: public. **DC switches, serial switches and PDUs: public too (2026-10-28)**, in full for everyone (SIMS call `getPublicByIds`, no permission or zone filter); devices plugged into them keep their own visibility, editing still needs rights. Everything else: whatever your API returns.
- Rack space owned only by a project; the project name is never shown (only in the SysAdmin edit form).
- Device placement: racked, office (via office switch, no room), or floating.
- Any item with any connection can't leave its rack.
- SimBox checks only its own tables (creation config + rack space) using roles from your `me`. Your API handles everything else.
- `isPrivate` = only the owner can release from a project. SimBox ignores it.
- Brand colors 1–3 are consts in `palette.ts`, set by developers only. Users can only switch light / dark.
- Permissions page for project Admins. Your API stores and checks every change; SimBox stores no permissions.
- UI never names a role it doesn't show you: no "needs SysAdmin", no list of other roles' rights. Blocked = say what, not who.
- `HardwareModel` (not DeviceType): one catalog for devices, switches, PDUs.
- Sign-in is its own page. Floating devices are their own page.
- No caching. No CSV. No network page (network name shown on ports and devices).

## Build notes (2026-10-01, from "write all the code")

- **Their API is SIMS.** Every call to it is `SIMS_API_CALL()` + a comment (what the call is, what it sends, what it expects). Only in `apps/api/src/sims-api/clients/*.client.ts`. No invented paths.
- **`SIMS_API=fake`** swaps in an in-memory SIMS (`apps/api/src/sims-api/fake/`) seeded with the prototype's demo data. Used by unit tests, local demo and e2e. Default is `real` (the placeholders answer 501 `SIMS_API_NOT_WIRED`).
- **DB:** `DB_TYPE=sqlite` (local, tests, e2e; file in `apps/api/.data/`) or `mssql` (real). Migrations use TypeORM's `Table` API so one migration runs on both. FKs to SIMS tables (Site, Project) are a separate migration, on only when `SIMS_SITE_TABLE` / `SIMS_PROJECT_TABLE` are set.
- **JWT:** web keeps the token from `POST /api/auth/login` (localStorage `simbox.token`) and sends `Authorization: Bearer`. The API also accepts the cookie named in `SIMS_JWT_COOKIE`. The guard puts the token in a request context; SIMS clients forward it.
- **Versions pinned to known-good majors:** TypeScript 5.9, Nest 11, TypeORM 0.3, Jest 29, React 19, MUI 7, React Router 7, TanStack Query 5, RHF 7 + zod 4, dnd-kit 6, Vite 7, Vitest 3, ESLint 9. Newer majors exist (TS 7, Nest 12, TypeORM 1, MUI 9, RR 8); upgrade later on purpose.
- **Endpoints added beyond the spec table** (pass-throughs the web needs): `POST /api/auth/login|logout`, `GET /api/me`, `GET /api/sites`, `POST /api/sites`, `GET /api/rooms`, `GET /api/racks`, `GET /api/rooms/:id/view`, `GET /api/reference`, `GET|PATCH /api/items/:kind/:id`, `POST /api/devices`, `PATCH /api/devices/bulk`, `GET /api/devices/:id/connect-options`, `POST|DELETE /api/connections`, `POST /api/office-switches`, `POST /api/office-switches/:id/move|disconnect-all`, `POST /api/infrastructure/:kind`, `POST /api/test/reset` (fake mode only).
- **Shared in `packages/contracts`:** enums, `Viewable`, `ApiError`, item shapes, DTOs, SIMS interfaces, rule messages, rack geometry. The web imports the TS source (Vite alias); the API imports the built CJS.
- **Web test hooks** (so `e2e/` runs on both the prototype and the real app): `#login`, `#app`, `header.topbar`, `nav[aria-label=SimBox]`, `#nav-toggle` (aria-expanded, "Collapse menu"/"Expand menu"), `.nav-label`, `#work` (scroll box) with one `h1`, `figure.rack` + `.rack-head b` (name) + `.rack-head span` ("42U · …"), `[data-drop-rack]` body, `.item` (+ `.restricted`), tray region "Putting a device in a rack", `#drawer` + `h2` + `dl.meta > div > dt/dd`, `#toasts .toast` (`.bad` for errors), `#results`, error panel = `#work [role=alert]` + `h1` + "Try again". Native `<select>`s in forms.
- **Tar:** `simbox-src.tar` next to the project folder, without node_modules / dist / .data / .venv.

### Build checklist

- [x] Root: pnpm workspace, tsconfig base, ESLint + Prettier, README, .env.example
- [x] `packages/contracts` (builds; route table in `docs/api-routes.md`)
- [x] `apps/api`: config, auth, request context, error filter, SIMS clients (placeholders), SIMS fake + demo data, access policies, object-kind registry, rooms, racks, rack view, rack elevations + 6 rules, rack space, hardware models, items, devices, office switches, infrastructure, connections, floating, search, dashboard widgets, tags, reference, project access, test reset, migrations, demo seed
- [x] `apps/api` unit tests: every rule, creation policy, rack-space policy, rack view composer
- [x] `apps/web`: theme + palette, logo, icons, http + ApiError, session (401 → sign-in → back), shell (collapsible menu, light/dark), capabilities, toasts, error display, sites & racks with dnd-kit drag + tray, office rooms, floating, item drawer (device / switch / PDU), edit + tag picker, move / connect / office move forms, search + filters in URL + bulk edit, hardware models, dashboard, permissions, admin
- [x] `apps/web` unit tests (drop math, hints, error mapping)
- [x] `e2e/`: real-app target (`page.route` failure injector, reset between scenarios); all features pass on prototype and real app
  - [x] Injector, reset hook, layout-free page objects, README; prototype still 25/25
  - [x] Pass on the real app: 25/25, three runs in a row (API `SIMS_API=fake` + Vite)
- [x] Build, typecheck, lint, unit tests, e2e all green; `simbox-src.tar` (`../simbox-src.tar`, 1.7 MB; unpacked copy installs, builds and passes all tests)

### Known gaps after the build (2026-10-01)

- Bulk edit can only add tags (the contract has no "remove tag").
- `FloatingDeviceDto` has no full-depth flag; the web takes it from the hardware model.
- A device made without a model can't set its height (defaults to 1U, full depth).
- Switch port map rows show "port N" / "console · baud": `SwitchPortLink` has no device port name or network.
- `RoomDto` has no office-switch count; the web enables Delete when there are no racks and the API refuses otherwise.
- Web bundle is over 500 kB (Vite warning only); split by route later.
- MSSQL path is written but not run locally (SQLite only). An MSSQL container test is offered, waiting on the user.
- CI job for `behave` not added: no git remote / CI system known yet.

## Codebase review (2026-10-17)

Nine read-only review agents covered the repo: architecture, API correctness, security, database, contracts and types, web (React), UI/UX and accessibility, tests, and build/deploy. No source files were changed. Findings below are filtered through the owner's answers. Anything the owner did not decide is listed under "Still open".

### Direction (owner's answers)

- **The UI is the product.** `apps/api` in this repo is never deployed. It is a reference for the person who will build the missing parts in the owner's existing backend.
- **The existing backend covers SIMS only.** The SimBox tables and rules (rooms, racks, rack elevations, slot ownership, hardware models, placement rules, `docs/api-routes.md`) are not implemented there yet. A human will build them. `apps/api` has to be easy for that person to read, and a separate file must tell another Claude agent what to do.
- **No truth in the UI.** The web app must not re-implement placement rules. It asks the API. (Today `apps/web/src/features/racks/placementHints.ts` and `rackGeometry.ts` mirror API rules.)
- All data stays mocked (`SIMS_API=fake`) until the owner integrates with their backend. A single Bearer token is the only auth.
- Deployment is out of scope except: a Dockerfile for the **frontend only**, and a Helm chart with three values files: `prod`, `dev`, `mini`. The owner handles infrastructure, TLS, instances, the MSSQL login and migrations.
- MSSQL is shared with SIMS under the same credentials. Focus on schemas and architecture, not infrastructure.

### Rule and behaviour decisions

- SIMS ids are unique across all object kinds, and role order (Viewer=0 … SysAdmin=3) is fixed by SIMS. SIMS never writes placement directly.
- **Model height or depth changes:** re-validate every racked item that uses the model. If an item still fits, update it. If it would conflict with another device, block the action with a clear error.
- **A device that has connections can be racked.** The "can't leave its rack" rule stays. The "connected-stays" rule must stop blocking entry into a rack (today `connected-stays.rule.ts:8` treats "no `from`" as leaving).
- **Rack space ownership:** only a SysAdmin can change it. If the change is possible, apply it. If it conflicts with the rack's current state, block it with an error.
- Rooms, racks and hardware models are readable by everyone. No project or site scoping. No audit log.
- Accessibility: `Move…` stays the only keyboard path. No extra work, no WCAG gate. Rear-face items stay as they are.
- Error toasts auto-dismiss. Loading uses skeletons.
- Styling: use one system by convention (MUI, already a dependency). Moving off about 1,640 lines of custom CSS is large, so do it in stages.
- Docs: one `docs/architecture.md` with clear sections. This plan stays a living status file. `instruction.md` stays where it is. `.claude/` agents and skills stay committed (team tooling).
- No MSSQL test coverage needed. Do not run the browser tests.

### Work list

**A. Web (`apps/web`) — main focus**
1. Replace client-side rule mirroring with API calls. The API needs a placement validation route (see `docs/api-routes.md`). Remove or slim `placementHints.ts` and the rule parts of `rackGeometry.ts`.
2. Add an error boundary around `<Outlet/>` in `app/layout/AppShell.tsx` and split routes with `React.lazy` + `Suspense` (also fixes the >500 kB bundle warning).
3. Loading skeletons: one `<Loading/>` / skeleton component used by `PageQuery`, `DialogQuery`, `Drawer`, `MoveDialog`, `SearchPage`, `SitesPage`.
4. Auto-dismiss on error toasts (check `Toaster.tsx` behaviour).
5. `SearchPage`: use `PageQuery`, and make the URL the single source of truth (remove the two-effect sync).
6. Forms: stop syncing derived state in `useEffect` (`ConnectDialog`, `InfrastructureDialog`).
7. Split `useRackDrag.ts` (100 lines, five refs) and remove the ref write during render.
8. Type the page keys in `app/pageComponents.tsx` from `PAGES`; document the gate order (`PageGate` / `ShellGate` / `RequireAuth`).
9. Small clean-ups: `createContextWithRequiredProvider` helper, move `useDebounced` and `useSubmit`-style hooks out of feature folders, rename `*.api.ts` to `*.queries.ts`, add a comment on provider order.
10. Choose one styling system (see decisions) and stage the move.

**B. Contracts (`packages/contracts`)**
1. Collapse duplicated request types between `sims-api/*` and `dto/*`.
2. Replace raw kind strings with `ObjectKind.*`; type `ApiError.code` as a union; split validation hints from server error messages.
3. Turn on `noUncheckedIndexedAccess` and `noImplicitReturns`; remove the `!` in `rack-space.widget.ts:66`.
4. Make `uPosition: number | null` explicit in geometry rules (no `?? 0`).
5. Make the contracts easy to copy into the owner's backend: self-contained, and a short list of which objects the backend side needs (see "Later answers"). Build setup unchanged.

**C. Reference API (`apps/api`) — for the human implementer**
1. Write the implementer guide (see D) and keep it in step with `docs/api-routes.md`.
2. Fix the issues a re-implementation would repeat:
   - Run place, move and rack-space writes in one transaction that locks the rack row (MSSQL `UPDLOCK`).
   - Re-validate racked items on model changes (decision above).
   - Allow racking of connected devices (decision above).
   - One shared SIMS HTTP helper that always forwards the Bearer token, has timeouts, and maps failures to 502/504 (`SIMS_UNAVAILABLE`/`SIMS_TIMEOUT`); stop passing raw SIMS messages through.
   - Make the auth guard validate the token against SIMS `me`.
   - Add CHECK constraints (`startU >= 1`, `height >= 1`, `uHeight > 0`) and map foreign-key errors to 409.
   - Default `SIMS_API` to `real` and reject unknown values.
   - Expose `/api/test/reset` only behind an explicit flag.
   - Make `ApiException.fromSims` actually used.
3. Low-priority tidy-ups: `never` casts, dead defensive code, duplicated `trim() || null`, `core/` vs `common/` boundary comments.

**D. Documentation**
1. `docs/architecture.md`: request flow (drag an item → web → API → rules → SIMS), glossary (`Viewable<T>`, restricted items, object-kind registry, rule pipeline, SIMS port vs fake), where-do-I-add-X, naming conventions.
2. `docs/implementing-the-api.md` for the human who builds the missing backend: what SimBox owns (five tables), what SIMS owns, route list, rules in order, which `SIMS_API_CALL()` placeholders to wire.
3. A separate instruction file for another Claude agent (same content, written as steps and checks).
4. Update this plan: the "Phase 0 — Design (active)" header and "User reviews the artifact" are stale; "your API" means SIMS.
5. README: build contracts before `pnpm dev:api`, PowerShell-friendly commands, current status link.
6. Add short header comments saying which package owns the rack geometry logic.

**E. Deployment (frontend only)**
1. Dockerfile for `apps/web` (static build served by nginx).
2. Three values files (`prod`, `dev`, `mini`) for the owner's existing Helm chart. No new chart.

**F. Tests (kept small)**
1. Add the missing rule tests only where the web or reference API changes (placement validation route, connected-device racking, model re-validation).
2. No CI, no coverage target, no MSSQL tests (owner decision).

### Findings kept as reference for the implementer

- Race conditions on place, move and rack-space writes (found by three agents). Highest-risk correctness issue in any re-implementation.
- Stored `RackElevation.uHeight` drifts from the hardware model; depth is read live.
- Floating tray offers devices that racking refuses (resolved by the "connected devices are rackable" decision).
- Hard foreign keys to SIMS site and project tables are skipped silently when `SIMS_SITE_TABLE` / `SIMS_PROJECT_TABLE` are unset.
- `SIMS_API=fake` accepts any password and mounts a public reset endpoint — never reach a deployed environment in that mode.
- Seed reset runs an unfiltered `DELETE` on all five tables.
- Auth guard checks token presence only; room, rack and hardware-model reads never reach SIMS.
- JWT is stored in `localStorage` (no XSS sinks found today).
- No timeouts or retries on SIMS calls (clients are placeholders).

### Later answers (2026-10-17)

- **Accuracy over fewer requests.** The UI must be as accurate as possible. The owner's system also has a CLI, so data can change outside the UI and the UI has to notice. This reverses today's defaults (`refetchOnWindowFocus: false`, no polling, drawer cache dropped on open only to force a load). Work item A11 below.
- **`prototype/`** stays as it is.
- **`@simbox/contracts` is not used by the owner's backend.** The person who migrates the code will copy some of its objects into the backend. So the contracts must be easy to copy: self-contained, no dependency on the web or API packages, and a short list of which objects belong to the backend side. The src-vs-dist question only affects local dev, so the API's build setup stays as it is.
- **Compiler settings** (including `useDefineForClassFields`) are not to be touched.
- **Helm:** the owner already has a Helm chart that includes the API route. The deployment work (item E) must fit that chart, not replace it.

**A11. Keep the UI in sync with outside changes (CLI).**
1. Refetch when the tab regains focus.
2. Poll every 30 s on the views where drift matters (rack view, item drawer, floating devices). Polling pauses while the tab is in the background. Everything else refetches on focus only. No push updates. (Owner delegated this to convention.)
3. Show fresh data when the drawer opens, without the "Loading…" flash (show cached data, refresh in the background).
4. Keep the version check on rack-elevation writes. A conflict refreshes the view and says what changed.

### Answers of 2026-10-18

- **SimBox calls SIMS over HTTP.** The owner's CLI goes through the owner's backend, so every write passes the same rules.
- **Helm API path:** the owner fills it in.
- **nginx user / read-only filesystem, form libraries on first load:** not a concern, no work.
- **Failed refresh** (done): keep the old data, show a notice inside the component, retry at an interval. Refetch on reconnect is on.
- **Naming:** names must be explicit and self-explanatory (done for today's work; the long-standing `PlacementRule.check` is not renamed yet).
- **Hardware models:** no property of a model may ever affect a device once it exists (edit or delete). This supersedes the earlier "re-validate racked items when a model changes". Mechanism not chosen yet (see "Still open").
- **Reserved rack space (supersedes the earlier "conflict" question):** a reservation is only a hold for someone. No device sits inside reserved space. When the owning project puts a device there, the reservation is removed, shrunk or split to match the device.
- **Concurrent writes:** last writer wins. Rules still apply at write time (a move into an occupied slot is refused). No "who changed it" in messages.
- **Styling:** migrate to MUI, accepting the risk that the browser tests are not run. Less code is better when it works as well.
- **Commits:** the owner commits; nothing is committed by agents.

### View only (2026-10-29)

Owner's decision: SimBox is for visibility, not functionality. SIMS is the backend; all creation happens in SIMS, all reads go to the SIMS API.

- **Web:** every form, dialog, edit/move/delete button, drag and drop, carry tray, connect/unplug, bulk edit and tag picker removed. Pages: dashboard, sites and racks, search, floating devices, office switches, hardware models, permissions (read), admin (read: rack space, rooms, racks). Clicking an item opens the drawer.
- **API:** write modules deleted (rack elevations and the rule pipeline, connections, infrastructure, tags, creation rules and policies, item edits, bulk edit). Controllers are GET only. Two read checks remain (`access/read-access.ts`): rack space for SysAdmins, a project's permissions for its Admins.
- **Contracts:** request types (except `LoginRequest`), `RuleMessages`, placement geometry, `version`, `canEdit` / `canMove` / `canUse*` and the write-only error codes removed. `CapabilitiesDto` is `{ accessProjectIds, labSetup }`.
- **SIMS ports:** write methods removed; 16 `SIMS_API_CALL()` placeholders left.
- **Docs and e2e:** routes, implementer guides, architecture and backend needs rewritten; write scenarios removed from `e2e/features`.
- **Not changed:** `prototype/` (still shows the old editing), compiler settings, the `RackElevation.version` column (kept so the table matches its migrations).

The "Still open" items below about the version check, locks, dragging and placement rules are obsolete.

### Still open

- **Models:** versioned models (an edit makes a new version, devices point at a version, delete = archive) or copy all model properties onto the device when it is created.
- **Reserved space:** when a device leaves, does the reserved space come back? Which projects may put a device in reserved space (only the owner)?
- **Version check:** remove `version` from rack-elevation writes and undo (last writer wins), or keep it?
- **Drag across several U to create a device:** which face, depth, name and fields.
- **Lock granularity:** lock the rack row during place/move (recommended), or a slot table with a unique key.
- **Detecting outside changes** (no global counter): ETag / If-None-Match, a stream of change events (SSE), per-rack revision, or only focus/reconnect plus validation at drop.
- Whether to rename `PlacementRule.check` (for example `findViolation`).

### Progress (2026-10-17)

Checked against the working tree (uncommitted changes included), not only against commit messages. Nothing is committed yet.

**Done**

- **A1** Placement hints removed from the web (`placementHints.ts` deleted); the drag asks `POST /api/rack-elevations/validate-placement` (`features/racks/usePlacementValidation.ts`, `placementValidationResult.ts`). `rackGeometry.ts` keeps display maths only.
- **A2** Error boundary (`ui/ErrorBoundary.tsx`, used in `app/layout/AppShell.tsx`) and lazy pages (`app/pageComponents.tsx`).
- **A3** `ui/Loading.tsx` and skeletons used by `PageQuery`, `DialogQuery`, `Drawer`, `MoveDialog`, `SitesPage`; `SearchPage` loads through `PageQuery`.
- **A4** Every toast, red ones included, dismisses by itself (`ui/toasts/Toaster.tsx`).
- **A5** `SearchPage` uses `PageQuery`; the URL is the source of truth (`features/search/useSearchFiltersInUrl.ts`).
- **A6** `ConnectDialog` and `InfrastructureDialog` no longer sync state in `useEffect`.
- **A7** `useRackDrag.ts` split (`useDragPointerTracking.ts`); refs are written in handlers or after render (`ui/useLatestRef.ts`).
- **A8** Page keys typed from `PAGES` (`app/pageComponents.tsx`); gate order documented in `app/PageGate.tsx`.
- **A9** `createContextWithRequiredProvider`, shared hooks moved to `ui/`, `*.api.ts` renamed to `*.queries.ts`, provider order commented in `app/providers.tsx`.
- **A10** Styling convention chosen and written down (`docs/architecture.md`, section 9: MUI, staged). The move off `global.css` itself has not started.
- **A11** Refetch on focus, 30 s polling on rack view, drawer and floating devices (`api/visibleTabPolling.ts`), cached data when the drawer opens, version check kept.
- **B4** (partly) `fits-rack.rule.ts` handles a null U explicitly. Left: `slot-free.rule.ts` uses `!`, `rack-contents.loader.ts` sorts with `?? 0`.
- **B5** `packages/contracts/README.md` lists what to copy; files import only siblings.
- **C1** Implementer guide written (`docs/implementing-the-api.md`) and kept in step with `docs/api-routes.md`.
- **C2 (first bullet only)** The placement validation route exists in the reference API (`POST /api/rack-elevations/validate-placement`) with a spec.
- **D** All six items: `docs/architecture.md`, `docs/implementing-the-api.md`, `docs/AGENT-IMPLEMENT-API.md`, this plan updated, README updated, header comments on both geometry files.
- **E** `deploy/Dockerfile`, `deploy/nginx/`, and `deploy/helm/values.{prod,dev,mini}.yaml`. The base path of the owner's chart is still open.
- **F1 (partly)** A spec for the validation route exists (`rack-elevations.validate-placement.e2e.spec.ts`).

**Not done**

- **B1** Duplicated request types between `sims-api/*` and `dto/*`: only partly (for example `UpdateItemRequest` reuses `UpdateDevice`); not fully checked.
- **B2** `ApiError.code` is still `string` (`packages/contracts/src/api-error.ts`); raw kind strings are not all replaced.
- **B3** `noUncheckedIndexedAccess` / `noImplicitReturns` not turned on, by the owner's decision (compiler settings are not touched). The `!` in `rack-space.widget.ts` is still there.
- **C2 (everything but the validation route)**, all of it is for the real backend and is listed in `docs/implementing-the-api.md`:
  - transaction + rack-row lock on place / move / rack-space;
  - re-validate racked items when a model's height or depth changes;
  - allow racking of connected devices (`connected-stays.rule.ts` still blocks entry; its spec asserts that);
  - rack-space change blocked when it conflicts with the rack's state;
  - one SIMS HTTP helper with token forwarding, timeouts, 502/504 (clients are still `SIMS_API_CALL()` placeholders);
  - auth guard still checks token presence only;
  - CHECK constraints and FK errors mapped to 409;
  - `SIMS_API` still defaults to `fake` and unknown values fall back to `fake` (`config/app.config.ts`);
  - `/api/test/reset` exists whenever `SIMS_API=fake`, not behind its own flag;
  - `ApiException.fromSims` is still unused.
- **C3** Low-priority tidy-ups.
- **F1 (rest)** Tests for connected-device racking and model re-validation: they need those behaviours first.
- **Phase 4 / Phase 5 items** that depend on the owner (SIMS migration, endpoint mapping, persona walkthrough, CI for `behave`).

### Smaller (2026-11-04)

Owner's decisions, done on `feature/shmargol` (the final product):

- **No rack reservations, no Permissions page, no Admin page.** Removed from the web, the reference API and the contracts: `RackSlotOwnership` (the table, its migration and FK), `/rack-space`, `/capabilities`, `/projects/:id/permissions`, the rack-space dashboard widget, the hatched bands and brackets in the rack drawing, `ProjectAccessApi` and `AccessObjectType`. SimBox now reads **four** tables. The "Reserved space" and "Rack space ownership" decisions above no longer apply.
- **Writes go through the SIMS SDK.** SimBox does not use the SDK and needs no code for it.
- **Fewer dependencies:** `@dnd-kit/core`, `react-hook-form`, `@hookform/resolvers`, `zod` removed; the sign-in form is plain MUI. Unused CSS removed (drag ghost, carry tray). Keep only custom code that no library provides (the rack drawing and the shell grid).
- **Layout:** racks and the legend are centered, and page content stops growing at 1400px.
- **Reference API:** `SIMS_API` defaults to `real` and rejects unknown values; `POST /api/test/reset` needs `ENABLE_TEST_RESET=true` as well as `SIMS_API=fake`.
- **Still to do:** strip `prototype/` and the prototype branches of `e2e/` (the e2e features already match the view-only app); run `behave` against the real app.
- **No storage rooms, no room types (2026-11-04).** A device kept in storage is simply a floating device. `Room.roomType`, the `RoomType` enum, the room badge and the "remove office rooms" migration are gone; the demo's "Storage B" room and "Shelf S1" rack are gone too.
- **The open item is in the address, and QR codes use it (2026-11-04).** Clicking an item adds `?item=<kind>:<id>` to the current page (`features/drawer/itemParam.ts`, `DrawerProvider.tsx`); closing removes it; another page's menu link drops it; a page that rewrites its own parameters (site, room, face, search filters) keeps it with `keepOpenItem`. Opening such a link shows the page with the item in the side panel. The drawer's "QR code" button (Download SVG, Print label; library `qrcode.react`) encodes the same address, built from where the item is now: racked items open their site, room and rack face (`/sites?site=…&room=…&face=…&item=…`), floating devices `/floating`, office gear `/office-switches` (`drawer/itemShareUrl.ts`). A printed code keeps opening the item after it is moved, but the page behind it then shows the old room. The item in the panel is marked wherever it shows (rack, side strip, links, switch ports) with four corner brackets that slowly breathe in and out inside a faint outline (`.is-selected` in `theme/global.css`).
- **Custom fields on items (2026-11-04).** Items carry `customFields: { name, value }[]` from SIMS and the details panel lists them dynamically (`customFieldRows` in `features/items/metaRows.tsx`), for devices, all switch kinds and PDUs. Not searchable yet. See `docs/backend-needs.md` section 7.
- **Port layout flag (2026-11-04).** `PortLayout` on hardware models and, as an override, on devices; switch, PDU and device panels are built from it (`features/switches/portLayout.ts`, `Faceplate.tsx`). See `docs/backend-needs.md` section 8.
