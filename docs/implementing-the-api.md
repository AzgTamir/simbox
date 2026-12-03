# Implementing the SimBox API in the owner's backend

For the human who builds the missing backend parts. The Claude-agent version of this file, written as ordered steps, is `docs/AGENT-IMPLEMENT-API.md`.

**SimBox only shows the lab (decided 2026-10-29).** Every create, edit, move, connect and delete happens in SIMS. SimBox has GET routes only, plus sign-in and sign-out, and every read goes to SIMS's API.

`apps/api` in this repo is a **reference implementation that is never deployed**. The owner's backend already covers SIMS. It does not yet have the SimBox read routes. You build those there. Read `docs/architecture.md` first for the layout and the vocabulary.

If this file and the code disagree, the code wins.

## 1. What to build

| Part          | What                                                                                      | Reference code                                                |
| ------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Four tables   | `Room`, `Rack`, `RackElevation`, `HardwareModel` (section 3). Read by SimBox only         | `apps/api/src/database/entities/`, `apps/api/src/migrations/` |
| The routes    | Every route in `docs/api-routes.md` (section 2). All GET except sign-in and sign-out      | `apps/api/src/*/…controller.ts`                               |
| Calls to SIMS | 16 `SIMS_API_CALL()` placeholders in 10 client files (section 4). They map onto your SIMS | `apps/api/src/sims-api/clients/`                              |
| Hardening     | Section 5. The reference deliberately did not do these                                    | -                                                             |

The web app is the product and is already built against `docs/api-routes.md`. **That file is the contract.** If you must change a route, change that file in the same change and tell the owner.

There are no placement rules, no creation rules, no transactions and no optimistic locking in SimBox any more. Whoever writes the four tables (through the SIMS SDK) owns those checks.

## Facts that hold everywhere

- SIMS ids are unique across all object kinds.
- Role order is fixed by SIMS: Viewer=0, Developer=1, Admin=2, SysAdmin=3. SimBox never decides who may see what; SIMS does.
- Errors are always the `ApiError` shape (`status, code, message, requestId, fields?`) plus an `X-Request-Id` header. Messages are fit to show users and never name a role.
- Rooms, racks and hardware models are readable by every signed-in caller: no project or site scoping. There is **no audit log**.
- **DC switches, serial switches and PDUs are public** (`PUBLIC_KINDS` in `packages/contracts/src/viewable.ts`): every signed-in caller sees them in full. `ItemLoader` reads them through `getPublicByIds` (no permission filter). Devices plugged into them keep their own visibility. Tested in `apps/api/src/public-infrastructure.e2e.spec.ts`.
- A restricted item (SIMS hides it from the caller) is `{ access: 'restricted', data: { id, kind, owner, centers, tags } }`. It never leaks name, ports, IPs or project, but it still shows as taking its U. See `apps/api/src/restricted-leak.e2e.spec.ts`.

## 2. Routes

The full table is `docs/api-routes.md`. Build order that keeps the web working at each step:

| Step | Area                | Routes                                                                        | Needs SimBox tables         | Needs SIMS (placeholder client)             |
| ---- | ------------------- | ----------------------------------------------------------------------------- | --------------------------- | ------------------------------------------- |
| 1    | Session             | `/auth/login`, `/auth/logout`, `/me`, `/reference`                            | none                        | Auth, Identity, Reference                   |
| 2    | Sites, rooms, racks | `/sites`, `/rooms…`, `/racks…`, `/rooms/:id/view`, `/racks/:id/view`          | Room, Rack, RackElevation   | Sites, Items                                |
| 3    | Hardware models     | `/hardware-models`                                                            | HardwareModel               | HardwareModelUsage, Identity                |
| 4    | Items               | `/items/:kind/:id`, `/devices/floating`, `/office-switches`, `/usb-switches…` | RackElevation (for "where") | Items, Devices, OfficeSwitches, UsbSwitches |
| 5    | Search, dashboard   | `/search`, `/dashboard`                                                       | RackElevation, Rack, Room   | Search, Reference                           |

`/test/reset` and the fake SIMS exist only for the reference's demo and e2e. Do **not** build them.

Behaviour to keep:

| Route family            | Behaviour                                                                                                   | Code                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /hardware-models`  | Each row has `inUse`, a count from SIMS.                                                                    | `apps/api/src/core/hardware-model.catalog.ts`                             |
| `GET /devices/floating` | SIMS devices with no office-switch port, minus devices that have a `RackElevation` row.                     | `apps/api/src/devices/floating-devices.service.ts`                        |
| `GET /items/:kind/:id`  | Includes `placement` (racked / office / floating / unplaced), the current `elevation` and the "where" text. | `apps/api/src/core/placement.resolver.ts`, `items/item-detail.service.ts` |
| Rack/room views         | Hidden items appear as "something is here" with no details.                                                 | `apps/api/src/racks/rack-view.composer.ts`, `rooms/room-view.composer.ts` |

Status codes the web reads: the bottom of `docs/api-routes.md`. Codes: `packages/contracts/src/api-error.ts` (`ApiErrorCode`).

## 3. The four tables

Source of truth: `apps/api/src/database/entities/*.entity.ts` and `apps/api/src/migrations/1759300000000-create-simbox-tables.ts`. The reference runs on SQLite and MSSQL; in MSSQL, ids are `uniqueidentifier`, text is `nvarchar(n)`, booleans are `bit`, enums are `nvarchar(32)`. Use your backend's own conventions (naming, id type, migrations) as long as the shapes below hold.

### Room

| Column   | Type          | Null | Notes                                                                                     |
| -------- | ------------- | ---- | ----------------------------------------------------------------------------------------- |
| `id`     | uuid          | no   | PK                                                                                        |
| `name`   | nvarchar(100) | no   |                                                                                           |
| `siteId` | uuid          | no   | SIMS `Site.id`. Index `IX_Room_siteId`. FK to the SIMS site table is optional (see below) |

### Rack

| Column        | Type           | Null | Notes                                                    |
| ------------- | -------------- | ---- | -------------------------------------------------------- |
| `id`          | uuid           | no   | PK                                                       |
| `name`        | nvarchar(100)  | no   |                                                          |
| `roomId`      | uuid           | no   | FK `FK_Rack_Room` -> `Room.id`; index `IX_Rack_roomId`   |
| `uHeight`     | int            | no   | U1 is the bottom. Needs CHECK `uHeight >= 1` (hardening) |
| `description` | nvarchar(1000) | yes  |                                                          |

### RackElevation (one SIMS item in a rack; no row = not racked)

| Column       | Type     | Null | Notes                                                                                                        |
| ------------ | -------- | ---- | ------------------------------------------------------------------------------------------------------------ |
| `id`         | uuid     | no   | PK                                                                                                           |
| `rackId`     | uuid     | no   | FK `FK_RackElevation_Rack` -> `Rack.id`; index `IX_RackElevation_rackId`                                     |
| `objectKind` | enum(32) | no   | `device` / `officeSwitch` / `dcSwitch` / `serialSwitch` / `pdu` (office switches are never racked)           |
| `objectId`   | uuid     | no   | SIMS item id. **Unique with `objectKind`** (`UQ_RackElevation_object`): an item has at most one row          |
| `uPosition`  | int      | yes  | Lowest U covered. **Null only for side mounts** (`face = side`). Needs CHECK `uPosition >= 1` when not null  |
| `uHeight`    | int      | no   | Copied from the hardware model when racked (0 = side mount). Needs CHECK `uHeight >= 0`; for non-side `>= 1` |
| `face`       | enum(32) | no   | `front` / `rear` / `side`                                                                                    |

### HardwareModel (one catalog for devices, switches, PDUs)

| Column         | Type           | Null | Notes                                                    |
| -------------- | -------------- | ---- | -------------------------------------------------------- |
| `id`           | uuid           | no   | PK. SIMS items point here with `hardwareModelId`         |
| `manufacturer` | nvarchar(100)  | no   |                                                          |
| `model`        | nvarchar(100)  | no   |                                                          |
| `kind`         | enum(32)       | no   | `ObjectKind`. A model only applies to items of its kind  |
| `uHeight`      | int            | no   | 0 = 0U side mount. Needs CHECK `uHeight >= 0`            |
| `isFullDepth`  | bool           | no   | Full depth blocks the same U on both faces               |
| `description`  | nvarchar(1000) | yes  |                                                          |
| `portCount`    | int            | yes  | Ports an item of this model has                          |
| `portLayout`   | enum(32)       | no   | `PortLayout`: how a panel of this model's ports is drawn |
| `outletCount`  | int            | yes  | Outlets a PDU of this model has                          |

Optional FK to a SIMS table: `Room.siteId` -> SIMS Site (`apps/api/src/migrations/1759300000001-sims-foreign-keys.ts`). In your backend, add it (you know the real table name). The reference adds it only when `SIMS_SITE_TABLE` is set and **skips it silently otherwise**; do not copy that.

SIMS-side columns the plan expects the owner to add (Phase 4 in `plans/01-design/simbox-plan.md`): `portNumber` on the three switch-port tables, `hardwareModelId` on Device / OfficeSwitch / DeviceSwitch / SerialSwitch / PDU.

The four tables are filled through the SIMS SDK, not by SimBox. The column `RackElevation.version` from the migrations is no longer read.

## 4. SIMS calls to wire (`SIMS_API_CALL()`)

Every call goes to SIMS with the caller's JWT forwarded. **The comment above each placeholder is the spec** (what is sent, what comes back, which errors pass through). One line each here:

| Client file (`apps/api/src/sims-api/clients/`) | Method -> what SIMS must do                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth.client.ts`                               | `login(userName, password)` -> `{ token, expiresAt }`; wrong -> 401 `BAD_CREDENTIALS`. `logout()` -> end the session (no-op if SIMS has none).                                                                                                                                                                                                                                                                                                                                                |
| `identity.client.ts`                           | `me()` -> `SimsUser { userName, displayName, isSysAdmin, projectRoles[] }` for the JWT. Bad/expired JWT -> 401.                                                                                                                                                                                                                                                                                                                                                                               |
| `items.client.ts`                              | `getByIds(kind, ids)` -> `Viewable<Item>[]` (full or restricted), missing ids left out. `getPublicByIds(kind, ids)` -> `Item[]` for DC switches, serial switches and PDUs with **no** permission filter.                                                                                                                                                                                                                                                                                      |
| `search.client.ts`                             | `search(query)` -> one page of items the caller may see, never restricted ones, with `total`.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `devices.client.ts`                            | `listNotOnOfficeSwitch()` -> devices the caller may see that are not plugged into an office switch.                                                                                                                                                                                                                                                                                                                                                                                           |
| `office-switches.client.ts`                    | `list()` -> every office switch the caller may see, with its ports. Office switches have no room.                                                                                                                                                                                                                                                                                                                                                                                             |
| `usb-switches.client.ts`                       | `list()` -> SIMS `GET /switches/usb`: `{ id, name, ip, type, creator }` per USB switch. `ports(id)` -> SIMS `GET /switches/usb/{id}/ports`, passed on as is; a port has `attachments` only when something is plugged in: every USB device on it, each `{ manufacture, product, serialNumber, usb }`. SimBox reads the port's own name from `name`, `portName`, `portNumber`, `number`, `port`, `label` or `id`, else numbers it by its place in the list (`usb-switches/usb-port.mapper.ts`). |
| `hardware-model-usage.client.ts`               | `countByModel(modelIds)` -> how many devices, switches and PDUs use each `hardwareModelId`.                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sites.client.ts`                              | `list()`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `reference.client.ts`                          | `projects()`, `centers()`, `networks()`, `tags()`.                                                                                                                                                                                                                                                                                                                                                                                                                                            |

Rules for this layer:

- **Do not invent SIMS endpoints or fields.** If SIMS has no equivalent for a call, stop and ask the owner.
- If the SimBox code lives inside the same process as SIMS, these "calls" can be direct service calls with the same semantics. Ask the owner which it is.
- Shapes (`Item`, `SimsUser`, ...) are in `packages/contracts/src/items/` and `packages/contracts/src/sims-api/`. They are **SIMS-side shapes: do not copy them**, map from your own models. Same for the `*Api` interfaces.
- Error mapping: SIMS 4xx pass their status and a user-fit message; SIMS unavailable -> 502 `SIMS_UNAVAILABLE`; timeout -> 504 `SIMS_TIMEOUT` (section 5).

## 5. Hardening checklist (findings the reference left in on purpose)

| #   | Finding in the reference                                                                                                                                        | Do this instead                                                                                                                                           | Reference location                              |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | No timeouts or retries on SIMS calls; the clients are placeholders.                                                                                             | One shared SIMS HTTP helper: forwards the Bearer token, sets a timeout, maps network failure to 502 `SIMS_UNAVAILABLE` and timeout to 504 `SIMS_TIMEOUT`. | `sims-api/sims-api-call.ts`                     |
| 2   | `ApiException.fromSims` exists but nothing calls it.                                                                                                            | Use it (or its equivalent) in the SIMS helper for every non-2xx.                                                                                          | `common/api-exception.ts`                       |
| 3   | The auth guard checks that a token **exists**, not that it is valid; room, rack and model reads never reach SIMS.                                               | Validate the token against SIMS `me` (cache per request only) and answer 401 on every route. The web ends the session on any 401.                         | `auth/jwt-forward.guard.ts`                     |
| 4   | The hard FK to the SIMS Site table is skipped silently when env vars are unset.                                                                                 | Create them unconditionally in your migration.                                                                                                            | `migrations/1759300000001-sims-foreign-keys.ts` |
| 5   | `SIMS_API` defaults to **real** and rejects unknown values (done). The public `POST /api/test/reset` needs `SIMS_API=fake` and `ENABLE_TEST_RESET=true` (done). | Do not build the fake or the reset route. In any shared environment real SIMS auth is the only path.                                                      | `config/app.config.ts`, `test-reset/`           |
| 6   | The demo seed's reset runs an unfiltered `DELETE` on all four tables.                                                                                           | Never port the seed or reset. Your tables hold real data.                                                                                                 | `demo/seed-demo.ts`                             |
| 7   | JWT kept in `localStorage` by the web.                                                                                                                          | Nothing to do in the backend; accept `Authorization: Bearer`. If you later move to cookies, update the web and CORS together.                             | `apps/web/src/auth/token.ts`                    |

## 6. Which contract objects to copy

The backend does not import `@simbox/contracts`. Copy objects out; the authoritative list is `packages/contracts/README.md`.

| Copy (SimBox-owned)                                                                              | Do not copy (SIMS-side)                                     |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `src/dto/*.ts`: every response of the SimBox routes, plus `LoginRequest`                         | `src/items/*.ts` (devices, switches, PDUs, ports, outlets)  |
| `src/api-error.ts` (`ApiError`, `ApiErrorCode`)                                                  | `src/sims-api/*.ts` (the `*Api` interfaces and input types) |
| `src/viewable.ts` (`Viewable<T>`, `RestrictedItem`, `PUBLIC_KINDS`)                              |                                                             |
| `src/rules/messages.ts` (`SimBoxMessages`): **keep the words exactly**; the web shows them as is |                                                             |
| `src/rules/geometry.ts` (`rangeLabel`, `unitsOf`)                                                |                                                             |
| `src/enums.ts`, `src/refs.ts`                                                                    |                                                             |

## 7. Test checklist: what the reference's specs prove (port them)

The reference tests are the executable spec. Jest, run with `pnpm test`.

| Spec (under `apps/api/src/`)                                       | Proves                                                                                                              | Port? |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ----- |
| `app.e2e.spec.ts`                                                  | Sign-in; 401 without token; 400 with field; `/me` has names only; rack and item views; no write routes (404).       | adapt |
| `app.lab.e2e.spec.ts`                                              | Model `inUse`; office switch cards; floating list.                                                                  | adapt |
| `restricted-leak.e2e.spec.ts`                                      | Hidden items never leak name, ports, project in lists, views, search, details, port maps.                           | yes   |
| `public-infrastructure.e2e.spec.ts`                                | A user in no project sees DC switches, serial switches and PDUs in full; devices plugged into them stay restricted. | yes   |
| `racks/rack-view.composer.spec.ts`                                 | One load for many racks; hidden items without details.                                                              | yes   |
| `object-kinds/object-kind.registry.spec.ts`                        | Every kind has a handler; port/outlet/serial counting.                                                              | yes   |
| `core/item-loader.service.spec.ts`                                 | Public kinds read without a permission filter; others through SIMS's check.                                         | yes   |
| `sims-api/clients/sims-clients.spec.ts`, `sims-api/fake/*.spec.ts` | Reference-only plumbing (fake SIMS).                                                                                | no    |

New tests you must add: an invalid token is 401 on every route.

The owner decided: no MSSQL test coverage required and the browser (e2e) tests are not run as part of this work.
