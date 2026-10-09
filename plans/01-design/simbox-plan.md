# SimBox — plan

A NetBox-style UI for the existing lab system: racks, devices, switches, PDUs, port maps.
Approved in the design interview on 2026-10-01. Artifact (plan + clickable prototype): https://claude.ai/artifact/Htk8TWb5d9gsJSzZcoPrpQ

## Phase 0 — Design (active)

- [x] Design interview: 5 rounds, approved
- [x] Plan file (this)
- [x] Artifact: spec + mockups + clickable prototype (fake data)
- [x] Review round 3 changes (2026-10-01): rack items name-only, Floating devices page, new tags, API error display, no role names in UI, login page, fixed + collapsible menu, bigger centered rack name, DeviceType → HardwareModel
- [x] Top bar shows the user's name only, never their roles
- [x] E2E tests with behave + Playwright in `e2e/`, running against the prototype (copy in `prototype/`): 7 features, 25 scenarios, all pass
- [x] Fix found by the e2e tests: first click on a search result didn't open the item (blur redraw)
- [ ] User reviews the artifact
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

- [ ] Migration on your tables: `OfficeSwitch.roomId` (nullable → assign → required), `portNumber` on 3 switch-port tables, `hardwareModelId` on Device / OfficeSwitch / DeviceSwitch / SerialSwitch / PDU; tags on switches if missing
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

- Site → Room (office / dc / storage, all in a site) → Rack. Zone untouched, unrelated.
- Sites, rooms, racks, rack space: public. Everything else: whatever your API returns.
- Rack space owned only by a project; the project name is never shown (only in the SysAdmin edit form).
- Device placement: racked, office (via office switch), or floating.
- Any item with any connection can't leave its rack. Office switch moves with its devices, or disconnect all first.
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
