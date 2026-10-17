# Implementing the SimBox API in the owner's backend

For the human who builds the missing backend parts. The Claude-agent version of this file, written as ordered steps, is `docs/AGENT-IMPLEMENT-API.md`.

`apps/api` in this repo is a **reference implementation that is never deployed**. The owner's backend already covers SIMS. It does not yet have the SimBox tables, the placement rules or the SimBox routes. You build those there. Read `docs/architecture.md` first for the layout and the vocabulary.

Written 2026-10-17 against the working tree. If this file and the code disagree, the code wins for what the reference does today; the "Owner decisions" section wins for what must change.

## 1. What to build

| Part                                                 | What                                                                                                                | Reference code                                                |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Five tables                                          | `Room`, `Rack`, `RackElevation`, `RackSlotOwnership`, `HardwareModel` (section 4)                                   | `apps/api/src/database/entities/`, `apps/api/src/migrations/` |
| Placement rules                                      | Six rules, in order, run by validate-placement / place / move / take-out (section 5)                                | `apps/api/src/rack-elevations/rules/`                         |
| The routes                                           | Every route in `docs/api-routes.md` (section 3)                                                                     | `apps/api/src/*/…controller.ts`                               |
| Creation rules                                       | Who may create or change what in SimBox's own tables (section 6)                                                    | `apps/api/src/config/creation-rules.config.ts`, `access/`     |
| Calls to SIMS                                        | 31 `SIMS_API_CALL()` placeholders in 13 client files (section 7). Your backend already has SIMS; these map onto it. | `apps/api/src/sims-api/clients/`                              |
| Owner decisions the reference does **not** implement | Section 8. You must.                                                                                                | -                                                             |
| Hardening                                            | Section 9. The reference deliberately did not do these.                                                             | -                                                             |

The web app is the product and is already built against `docs/api-routes.md`. **That file is the contract.** If you must change a route, change that file in the same change and tell the owner.

## 2. Facts that hold everywhere

- SIMS ids are unique across all object kinds. SIMS never writes placement directly; only SimBox writes `RackElevation`.
- Role order is fixed by SIMS: Viewer=0, Developer=1, Admin=2, SysAdmin=3. SimBox pre-checks roles for its own tables; SIMS decides for SIMS data.
- The web holds **no** placement rules. It calls `POST /api/rack-elevations/validate-placement` while dragging and the place/move routes on drop. The validation and the writes must run the same rules in the same order, so a green ghost is never refused on drop.
- Errors are always the `ApiError` shape (`status, code, message, requestId, fields?`) plus an `X-Request-Id` header. Messages are fit to show users and never name a role.
- Rooms, racks and hardware models are readable by everyone: no project or site scoping. There is **no audit log**.
- A restricted item (SIMS hides it from the caller) is `{ access: 'restricted', data: { id, kind, owner, centers, tags } }`. It never leaks name, ports, IPs or project, but it still occupies its U. See `apps/api/src/restricted-leak.e2e.spec.ts`.

## 3. Routes

The full table (method, path, body, response, who may call) is `docs/api-routes.md`. Build order that keeps the web working at each step:

| Step | Area                                 | Routes                                                                                        | Needs SimBox tables                                   | Needs SIMS (placeholder client)                             |
| ---- | ------------------------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| 1    | Session, capabilities                | `/auth/login`, `/auth/logout`, `/me`, `/capabilities`, `/reference`                           | none                                                  | Auth, Identity, Reference                                   |
| 2    | Sites, rooms, racks                  | `/sites`, `/rooms…`, `/racks…`, `/rooms/:id/view`, `/racks/:id/view`                          | Room, Rack, RackElevation, RackSlotOwnership          | Sites, Items, OfficeSwitches                                |
| 3    | Hardware models                      | `/hardware-models…`                                                                           | HardwareModel                                         | HardwareModelUsage                                          |
| 4    | Placement                            | `POST /rack-elevations/validate-placement`, `POST/PATCH/DELETE /rack-elevations…`             | RackElevation, Rack, RackSlotOwnership, HardwareModel | Items, Identity                                             |
| 5    | Rack space                           | `/rack-space…`                                                                                | RackSlotOwnership, Rack, RackElevation                | Identity                                                    |
| 6    | Items                                | `/items/:kind/:id`, `/devices…`, `/connections`, `/office-switches…`, `/infrastructure/:kind` | RackElevation (for "where")                           | Items, Devices, Connections, OfficeSwitches, Infrastructure |
| 7    | Search, dashboard, tags, permissions | `/search`, `/dashboard`, `/tags`, `/projects/:id/permissions…`                                | RackElevation, Rack, Room                             | Search, Reference, Tags, ProjectAccess                      |

Pass-throughs (no SimBox table, SIMS decides): `/auth/*`, `/me`, `/reference`, `/sites` (GET/POST), `/tags`, `/projects/:id/permissions…`, `/connections`, item edits.

`/test/reset` and the fake SIMS exist only for the reference's demo and e2e. Do **not** build them.

Mapping notes (the reference's exact behaviour):

| Route family                  | Behaviour to keep                                                                                                                                              | Code                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `POST /racks`                 | Room must be `dc` or `storage`, else 422 `RULE_BLOCKED`. Default rack height is a constant.                                                                    | `apps/api/src/racks/racks.service.ts`                                     |
| `PATCH /racks/:id`            | Shrinking below the highest used U (items **and** rack space) is 422 "The rack needs at least NU."                                                             | `racks.service.ts` (`assertFits`)                                         |
| `DELETE /racks/:id`           | 409 `NOT_EMPTY` if any item is racked. Its rack space rows are deleted with it (in a transaction).                                                             | `racks.service.ts` (`remove`)                                             |
| `DELETE /rooms/:id`           | 409 `NOT_EMPTY` if it has racks or office switches (office switches come from SIMS).                                                                           | `apps/api/src/rooms/rooms.service.ts`                                     |
| `DELETE /hardware-models/:id` | 409 `IN_USE` if SIMS reports any item using it.                                                                                                                | `apps/api/src/hardware-models/hardware-models.service.ts`                 |
| `GET /hardware-models`        | Each row has `inUse`, a count from SIMS.                                                                                                                       | `apps/api/src/core/hardware-model.catalog.ts`                             |
| `GET /devices/floating`       | SIMS devices with no office-switch port, minus devices that have a `RackElevation` row.                                                                        | `apps/api/src/devices/floating-devices.service.ts`                        |
| `GET /items/:kind/:id`        | Includes `placement` (racked / office / floating / room / unplaced), the current `elevation` and the "where" text. The web needs both after a 409.             | `apps/api/src/core/placement.resolver.ts`, `items/item-detail.service.ts` |
| `/rack-space` (all)           | The only responses that carry `projectId`. SysAdmin only (`creationRules.rackSpace`). Overlap -> 409 `SPACE_OVERLAPS`; beyond the rack top -> 400 on `height`. | `apps/api/src/rack-space/rack-space.service.ts`                           |
| Rack/room views               | Hidden items appear as "something is here" with no details; rack space in views never includes the project.                                                    | `apps/api/src/racks/rack-view.composer.ts`, `rooms/room-view.composer.ts` |

Status codes the web reads: see the bottom of `docs/api-routes.md` ("Status -> what the user reads"). Codes: `packages/contracts/src/api-error.ts` (`ApiErrorCode`).

## 4. The five tables

Source of truth: `apps/api/src/database/entities/*.entity.ts` and `apps/api/src/migrations/1759300000000-create-simbox-tables.ts`. The reference runs on SQLite and MSSQL; in MSSQL, ids are `uniqueidentifier`, text is `nvarchar(n)`, booleans are `bit`, enums are `nvarchar(32)`. Use your backend's own conventions (naming, id type, migrations) as long as the shapes below hold.

### Room

| Column     | Type          | Null | Notes                                                                                     |
| ---------- | ------------- | ---- | ----------------------------------------------------------------------------------------- |
| `id`       | uuid          | no   | PK                                                                                        |
| `name`     | nvarchar(100) | no   |                                                                                           |
| `siteId`   | uuid          | no   | SIMS `Site.id`. Index `IX_Room_siteId`. FK to the SIMS site table is optional (see below) |
| `roomType` | enum(32)      | no   | `office` / `dc` / `storage` (`RoomType`)                                                  |

### Rack

| Column        | Type           | Null | Notes                                                    |
| ------------- | -------------- | ---- | -------------------------------------------------------- |
| `id`          | uuid           | no   | PK                                                       |
| `name`        | nvarchar(100)  | no   |                                                          |
| `roomId`      | uuid           | no   | FK `FK_Rack_Room` -> `Room.id`; index `IX_Rack_roomId`   |
| `uHeight`     | int            | no   | U1 is the bottom. Needs CHECK `uHeight >= 1` (hardening) |
| `description` | nvarchar(1000) | yes  |                                                          |

### RackElevation (one SIMS item in a rack; no row = not racked)

| Column       | Type     | Null | Notes                                                                                                          |
| ------------ | -------- | ---- | -------------------------------------------------------------------------------------------------------------- |
| `id`         | uuid     | no   | PK                                                                                                             |
| `rackId`     | uuid     | no   | FK `FK_RackElevation_Rack` -> `Rack.id`; index `IX_RackElevation_rackId`                                       |
| `objectKind` | enum(32) | no   | `device` / `officeSwitch` / `dcSwitch` / `serialSwitch` / `pdu` (office switches are never racked)             |
| `objectId`   | uuid     | no   | SIMS item id. **Unique with `objectKind`** (`UQ_RackElevation_object`): an item has at most one row            |
| `uPosition`  | int      | yes  | Lowest U covered. **Null only for side mounts** (`face = side`). Needs CHECK `uPosition >= 1` when not null    |
| `uHeight`    | int      | no   | Copied from the hardware model at place time (0 = side mount). Needs CHECK `uHeight >= 0`; for non-side `>= 1` |
| `face`       | enum(32) | no   | `front` / `rear` / `side`                                                                                      |
| `version`    | int      | no   | Default 1. Optimistic lock: +1 on every move; move and take-out must send the version they saw                 |

Note: stored `uHeight` can drift from the model when the model changes; the model's depth is read live. Owner decision 1 (section 8) closes this.

### RackSlotOwnership (rack space: a U range owned by one project)

| Column      | Type          | Null | Notes                                                                                            |
| ----------- | ------------- | ---- | ------------------------------------------------------------------------------------------------ |
| `id`        | uuid          | no   | PK                                                                                               |
| `rackId`    | uuid          | no   | FK `FK_RackSlotOwnership_Rack` -> `Rack.id` **ON DELETE CASCADE**; index                         |
| `startU`    | int           | no   | Needs CHECK `startU >= 1`                                                                        |
| `height`    | int           | no   | Needs CHECK `height >= 1`                                                                        |
| `projectId` | uuid          | no   | SIMS `Project.id`. Index `IX_RackSlotOwnership_projectId`. FK to the SIMS project table optional |
| `note`      | nvarchar(500) | yes  |                                                                                                  |

Ranges in one rack must not overlap, and `startU + height - 1 <= rack.uHeight`; the service checks both (the DB cannot express overlap simply).

### HardwareModel (one catalog for devices, switches, PDUs)

| Column         | Type           | Null | Notes                                                   |
| -------------- | -------------- | ---- | ------------------------------------------------------- |
| `id`           | uuid           | no   | PK. SIMS items point here with `hardwareModelId`        |
| `manufacturer` | nvarchar(100)  | no   |                                                         |
| `model`        | nvarchar(100)  | no   |                                                         |
| `kind`         | enum(32)       | no   | `ObjectKind`. A model only applies to items of its kind |
| `uHeight`      | int            | no   | 0 = 0U side mount. Needs CHECK `uHeight >= 0`           |
| `isFullDepth`  | bool           | no   | Full depth blocks the same U on both faces              |
| `description`  | nvarchar(1000) | yes  |                                                         |
| `portCount`    | int            | yes  | Ports a new item gets                                   |
| `outletCount`  | int            | yes  | Outlets a new PDU gets                                  |

Optional FKs to SIMS tables: `Room.siteId` -> SIMS Site, `RackSlotOwnership.projectId` -> SIMS Project (`apps/api/src/migrations/1759300000001-sims-foreign-keys.ts`). In your backend, add them (you know the real table names). The reference adds them only when `SIMS_SITE_TABLE` / `SIMS_PROJECT_TABLE` are set and **skips them silently otherwise**; do not copy that.

SIMS-side columns the plan expects the owner to add (Phase 4 in `plans/01-design/simbox-plan.md`): `OfficeSwitch.roomId`, `portNumber` on the three switch-port tables, `hardwareModelId` on Device / OfficeSwitch / DeviceSwitch / SerialSwitch / PDU.

## 5. Placement rules, in order

Entry points: `validatePlacement` (read-only), `place` (new row), `move` (update, with `version`), `remove` (take out, with `version`). All four build one `PlacementContext` and run the same pipeline. Source: `apps/api/src/rack-elevations/rack-elevations.service.ts`, `placement-context.builder.ts`, `rules/index.ts`.

Before the rules:

- The item must be of a rackable kind (office switches are not): else 422 "You can't do that here."
- Spot sanity (`placement-spot.ts`): `face = side` ignores `uPosition`; any other face needs a U ("Pick a U."); height 0 only on `side`, height > 0 never on `side` (400 on `face`).
- Height: when moving, the stored `RackElevation.uHeight`; when placing, the hardware model's height; with no model, the request's `uHeight` or the kind's default (`defaultHeight` in `object-kinds/kinds/*.kind.ts`).
- Depth: model `isFullDepth`; **no model or a hidden item counts as full depth**.

The pipeline (first refusal wins; message from `packages/contracts/src/rules/messages.ts`):

| #   | Rule id           | Refuses when                                                                                                                                                                                                                                 | Message (`RuleMessages`)                                                             |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | `item-visible`    | The item is restricted for the caller.                                                                                                                                                                                                       | `notVisible`                                                                         |
| 2   | `edit-rights`     | The caller can't edit the item (kind handler `canEdit`; SIMS decides for real). Device vs other kinds get different words.                                                                                                                   | `cantChangeDevice` / `cantMoveItem`                                                  |
| 3   | `connected-stays` | The item has connections and is **leaving** its rack (see owner decision 2 for entry).                                                                                                                                                       | `connected(count)`                                                                   |
| 4   | `fits-rack`       | Not a side mount and the range `uPosition .. uPosition+height-1` is not inside `1..rack.uHeight` (or no U).                                                                                                                                  | `doesntFit(height, rackName, rackHeight)`                                            |
| 5   | `slot-free`       | Another item overlaps the U range and the faces clash (either is full depth, or they share a face). Side mounts never clash. The item itself is ignored.                                                                                     | `taken(u, name)` (name `null` -> "a restricted item")                                |
| 6   | `rack-space`      | Any U **left** or **entered** is space the caller can't use: owned space needs at least Developer on the owning project; unowned U needs the `unownedRackSpace` role (SysAdmin). Leaving uses the "leaving" wording. Side mounts are exempt. | `spaceOtherProject`, `spaceNotAssigned`, `leavingOtherProject`, `leavingNotAssigned` |

Rule order is asserted by `rules/rules-order.spec.ts`. Geometry helpers (`overlaps`, `fitsRack`, `facesClash`, `unitsOf`, `topU`, `rangeLabel`): `packages/contracts/src/rules/geometry.ts`.

Route-specific behaviour:

| Route                                      | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /rack-elevations/validate-placement` | Always 200 for a validation result: `{ ok: true }` or `{ ok: false, same, reason }`. `same: true` with `reason: "Current spot"` when the item already sits exactly there (same rack, face and U; side ignores U). **Never `same` for a restricted item** (it would reveal where a hidden item is). A malformed spot (no U, wrong face for the height) is a validation result (`reason` = the 400 message), not an error. Unknown item or rack -> 404; bad body -> 400. Writes nothing. |
| `POST /rack-elevations`                    | Already racked -> 409 `VERSION_CONFLICT`. Rules fail -> 422 `RULE_BLOCKED` with the rule message. Insert with `version = 1`. A unique-index violation on (objectKind, objectId) is also 409.                                                                                                                                                                                                                                                                                           |
| `PATCH /rack-elevations/:id`               | Wrong `version` -> 409. Rules (with `from` = the current row). Update `rackId, uPosition, face, version+1` where `id` and `version` match; zero rows affected -> 409. Height does **not** change on move.                                                                                                                                                                                                                                                                              |
| `DELETE /rack-elevations/:id?version=N`    | Wrong `version` -> 409. Rules with `to = null` (so `connected-stays`, `rack-space`, rights apply). If SIMS no longer has the item (404), the stale row is just deleted.                                                                                                                                                                                                                                                                                                                |

## 6. Creation rules (who may create what)

`apps/api/src/config/creation-rules.config.ts` is one file with the lowest role per action; `CreationPolicy` (`access/creation.policy.ts`) applies it against the roles from SIMS `me`. Current values:

| Action                                    | Lowest role                              | Other conditions                                           |
| ----------------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| site                                      | SysAdmin                                 |                                                            |
| room                                      | office: Developer; dc, storage: SysAdmin | per room type                                              |
| rack                                      | SysAdmin                                 | room type dc or storage                                    |
| office switch                             | Developer                                | room type office or storage                                |
| DC switch, serial switch, PDU             | SysAdmin                                 |                                                            |
| device                                    | Developer **on that project**            | per project                                                |
| hardware model                            | Developer                                |                                                            |
| rack space (list, create, change, delete) | SysAdmin                                 | owner decision: only SysAdmin changes rack space ownership |
| placing in unowned U                      | SysAdmin                                 |                                                            |
| project permissions (Permissions page)    | Admin on that project                    | SIMS makes the real check                                  |

A "no" answers 403 "You can't do that here." Never name the role. Using rack space: at least Developer on the owning project (`access/rack-space.policy.ts`).

`GET /capabilities` returns booleans and project ids derived from these (`access/capabilities.service.ts`, `CapabilitiesDto`). No role ever leaves the server.

## 7. SIMS calls to wire (`SIMS_API_CALL()`)

Every call goes to SIMS with the caller's JWT forwarded. The reference has 31 placeholders; **the comment above each one in the file is the spec** (what is sent, what comes back, which errors pass through). One line each here:

| Client file (`apps/api/src/sims-api/clients/`) | Method -> what SIMS must do                                                                                                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `auth.client.ts`                               | `login(userName, password)` -> check credentials, return `{ token, expiresAt }`; wrong -> 401 `BAD_CREDENTIALS`. `logout()` -> end the session (no-op if SIMS has none).                                                 |
| `identity.client.ts`                           | `me()` -> `SimsUser { userName, displayName, isSysAdmin, projectRoles[] }` for the JWT. Bad/expired JWT -> 401.                                                                                                          |
| `items.client.ts`                              | `getByIds(kind, ids)` -> `Viewable<Item>[]` (full or restricted), same order, missing ids left out.                                                                                                                      |
| `search.client.ts`                             | `search(query)` -> one page of items the caller may see, never restricted ones, with `total`.                                                                                                                            |
| `devices.client.ts`                            | `create`, `update`, `bulkUpdate`, `listNotOnOfficeSwitch`. Create makes ports 1..N and records the caller as Creator; private-device rule (403 `PRIVATE_DEVICE`) passes through; bulk returns `{ updated[], failed[] }`. |
| `connections.client.ts`                        | `connect(link)` / `disconnect(link)` -> plug / unplug a device port and a switch port on **both** ends; port taken -> SIMS's 409.                                                                                        |
| `office-switches.client.ts`                    | `listByRoom`, `create`, `update`, `moveToRoom(id, roomId, mode)`, `disconnectAll`. `mode` is `withDevices` or `disconnectFirst`.                                                                                         |
| `infrastructure.client.ts`                     | `createDcSwitch`, `createSerialSwitch`, `createPdu` (ports/outlets 1..N) and `update(kind, id, patch)`.                                                                                                                  |
| `hardware-model-usage.client.ts`               | `countByModel(modelIds)` -> how many devices, switches and PDUs use each `hardwareModelId`.                                                                                                                              |
| `sites.client.ts`                              | `list()`, `create(name)`.                                                                                                                                                                                                |
| `reference.client.ts`                          | `projects()`, `centers()`, `networks()`, `tags()`.                                                                                                                                                                       |
| `tags.client.ts`                               | `create(name)` -> the tag; when the name exists, return the existing tag (not an error).                                                                                                                                 |
| `project-access.client.ts`                     | `list(projectId)`, `add(projectId, entry)`, `remove(projectId, entryId)` over SIMS Permission rows; removing your own entry is SIMS's 403.                                                                               |

Rules for this layer:

- **Do not invent SIMS endpoints or fields.** If SIMS has no equivalent for a call, stop and ask the owner. The comment in each placeholder says what is expected; some allow a fallback (for example `bulkUpdate` may loop `update`).
- If the SimBox code lives inside the same process as SIMS, these "calls" can be direct service calls with the same semantics. Ask the owner which it is before choosing.
- Shapes (`Item`, `SimsUser`, `PortLink`, ...) are in `packages/contracts/src/items/` and `packages/contracts/src/sims-api/`. They are **SIMS-side shapes: do not copy them**, map from your own models. Same for the `*Api` interfaces.
- Error mapping: SIMS 4xx pass their status and a user-fit message; SIMS unavailable -> 502 `SIMS_UNAVAILABLE`; timeout -> 504 `SIMS_TIMEOUT` (hardening, section 9).

## 8. Owner decisions the reference does not implement (you must)

| #   | Decision                                                                                                                                                                  | What the reference does today                                                                                                                                                               | What you do                                                                                                                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Model height/depth change re-validates racked items.** If an item still fits, update it. If it would conflict with another device, block the change with a clear error. | `HardwareModelsService.update` just saves (`hardware-models.service.ts`). `RackElevation.uHeight` keeps the old height; depth is read live. Nothing is checked.                             | In `PATCH /hardware-models/:id`, when `uHeight` or `isFullDepth` changes: in one transaction, find every racked item using the model, re-run `fits-rack` and `slot-free` against the new numbers (all items together, not one by one), then update each `RackElevation.uHeight` or reject the whole change with 422 `RULE_BLOCKED` and a message naming what conflicts. |
| 2   | **A device with connections can be racked.** "Can't leave its rack" stays.                                                                                                | `connected-stays.rule.ts` treats "no `from`" as leaving (`const leaving = !from \|\| !to \|\| …`), so it also blocks entering. Its spec says "does not rack items that are already cabled". | `connected-stays` refuses only when `from` exists and (`to` is null or `to.rackId !== from.rackId`). Moving within the same rack stays allowed. Update the rule's spec and the matrix row. This also removes the "floating tray offers devices that racking refuses" mismatch.                                                                                          |
| 3   | **Only SysAdmin changes rack space ownership.** A change that conflicts with the rack's state is blocked.                                                                 | SysAdmin only is already enforced (`creationRules.rackSpace`). Conflict check is only overlap and rack bounds (`assertPlaceable`); it never looks at racked items.                          | Keep SysAdmin only. Add the conflict check against racked items to create/update/delete in `/rack-space`. **What exactly counts as a conflict is not defined: see the open question below.**                                                                                                                                                                            |
| 4   | **Rooms, racks, hardware models readable by everyone.** No project/site scoping.                                                                                          | Reads do not check a role.                                                                                                                                                                  | Keep reads open to any authenticated caller. Do not add scoping.                                                                                                                                                                                                                                                                                                        |
| 5   | **No audit log.**                                                                                                                                                         | None.                                                                                                                                                                                       | Do not add one.                                                                                                                                                                                                                                                                                                                                                         |

Open questions for the owner (do not guess; see also `docs/AGENT-IMPLEMENT-API.md`):

1. Rack-space conflict: when a range is shrunk, moved, reassigned to another project, or deleted while items sit in it, is that blocked? Proposed (not decided): block if any racked item overlaps a U that would no longer be usable by the item's project users. Needs the owner's wording.
2. Model change: finding "every racked item using the model" needs each item's `hardwareModelId` from SIMS. A restricted item hides it. Should the check use the DB-side view of SIMS (all items) rather than the caller's view? And if the height changes between 0 and non-zero (side strip vs U), is that always blocked?
3. Are the SIMS calls HTTP, or in-process in the owner's backend?

## 9. Hardening checklist (findings the reference left in on purpose)

From the plan, "Findings kept as reference for the implementer". Avoid each in the real backend.

| #   | Finding in the reference                                                                                                                                                                | Do this instead                                                                                                                                                                                                                                 | Reference location                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | **Race conditions** on place, move and rack-space writes: rules are checked, then the row is written, with no lock. Two users can both pass `slot-free` for the same U. (Highest risk.) | One transaction per write that **locks the rack row** (MSSQL: `SELECT … WITH (UPDLOCK, HOLDLOCK)` on `Rack` by id), re-reads occupants and spaces inside it, runs the rules, then writes. Rack-space writes lock the same rack row.             | `rack-elevations.service.ts` (`place`, `move`, `remove`), `rack-space.service.ts` |
| 2   | No timeouts or retries on SIMS calls; the clients are placeholders.                                                                                                                     | One shared SIMS HTTP helper: always forwards the Bearer token, sets a timeout, maps network failure to 502 `SIMS_UNAVAILABLE` and timeout to 504 `SIMS_TIMEOUT`. Do not pass raw SIMS failure text to users; pass SIMS's user-fit 4xx messages. | `sims-api/sims-api-call.ts`, `common/api-exception.ts`                            |
| 3   | `ApiException.fromSims` exists but nothing calls it.                                                                                                                                    | Use it (or its equivalent) in the SIMS helper for every non-2xx.                                                                                                                                                                                | `common/api-exception.ts`                                                         |
| 4   | The auth guard checks that a token **exists**, not that it is valid; room, rack and hardware-model reads never reach SIMS.                                                              | Validate the token against SIMS `me` (cache per request only; the plan says no caching across requests) and answer 401 on every route, including `validate-placement`. The web ends the session on any 401.                                     | `auth/jwt-forward.guard.ts`                                                       |
| 5   | No CHECK constraints; bad numbers only stopped by DTO validation.                                                                                                                       | `Rack.uHeight >= 1`, `RackElevation.uPosition >= 1` (when not null), `RackElevation.uHeight >= 0`, `RackSlotOwnership.startU >= 1`, `RackSlotOwnership.height >= 1`, `HardwareModel.uHeight >= 0`.                                              | `database/entities/`, migration                                                   |
| 6   | Foreign-key violations are not mapped: the error filter turns any non-HTTP error into a generic 500 (`common/api-error.filter.ts`).                                                     | Map FK violations (deleting a rack/room that is referenced, inserting with a missing parent) to 409.                                                                                                                                            | services                                                                          |
| 7   | Stored `RackElevation.uHeight` drifts from the model; depth is read live.                                                                                                               | Fixed by owner decision 1 (re-validate and update on model change).                                                                                                                                                                             | `rack-elevations.service.ts`                                                      |
| 8   | Hard FKs to the SIMS Site and Project tables are skipped silently when env vars are unset.                                                                                              | Create them unconditionally in your migration.                                                                                                                                                                                                  | `migrations/1759300000001-sims-foreign-keys.ts`                                   |
| 9   | `SIMS_API` defaults to **fake** (any password accepted) and unknown values fall back to fake. A public `POST /api/test/reset` exists in that mode.                                      | Do not build the fake or the reset route. In any shared environment real SIMS auth is the only path. (The plan's work item "default to `real`, reject unknown values" is not done in the reference: `config/app.config.ts` defaults to `fake`.) | `config/app.config.ts`, `test-reset/`                                             |
| 10  | The demo seed's reset runs an unfiltered `DELETE` on all five tables.                                                                                                                   | Never port the seed or reset. Your tables hold real data.                                                                                                                                                                                       | `demo/seed-demo.ts`                                                               |
| 11  | JWT kept in `localStorage` by the web (no XSS sinks found today).                                                                                                                       | Nothing to do in the backend; accept `Authorization: Bearer`. If you later move to cookies, update the web and CORS together.                                                                                                                   | `apps/web/src/auth/token.ts`                                                      |
| 12  | `place` checks "already racked" before the insert, then relies on the unique index.                                                                                                     | Keep the unique index on (`objectKind`, `objectId`) and map its violation to 409 `VERSION_CONFLICT` (the reference does).                                                                                                                       | `rack-elevations.service.ts`                                                      |

The plan's work item C also lists low-priority tidy-ups (`never` casts, duplicated `trim() || null`); they matter only if you copy code.

## 10. Which contract objects to copy

The backend does not import `@simbox/contracts`. Copy objects out; the authoritative list is `packages/contracts/README.md`. In short:

| Copy (SimBox-owned)                                                                                                                                                                                                            | Do not copy (SIMS-side)                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `src/dto/*.ts`: every request/response of the SimBox routes. For placement: `ValidatePlacementRequest`, `PlacementValidationDto`, `PlaceItemRequest`, `MoveItemRequest`, `RackElevationDto` in `src/dto/rack-elevation.dto.ts` | `src/items/*.ts` (devices, switches, PDUs, ports, outlets)  |
| `src/api-error.ts` (`ApiError`, `ApiErrorCode`)                                                                                                                                                                                | `src/sims-api/*.ts` (the `*Api` interfaces and input types) |
| `src/viewable.ts` (`Viewable<T>`, `RestrictedItem`)                                                                                                                                                                            |                                                             |
| `src/rules/messages.ts` (`RuleMessages`, `SimBoxMessages`): **keep the words exactly**; the web shows them as is                                                                                                               |                                                             |
| `src/rules/geometry.ts` (`overlaps`, `fitsRack`, `facesClash`, `unitsOf`, `topU`, `rangeLabel`)                                                                                                                                |                                                             |
| `src/enums.ts` (`ObjectKind`, `RackFace`, `RoomType`, `Role`, `AccessObjectType`, `Placement`, ...)                                                                                                                            |                                                             |
| `src/refs.ts` (shared ids and refs)                                                                                                                                                                                            |                                                             |

Some DTOs reuse a SIMS input type (for example `UpdateItemRequest` is `UpdateDevice`); copy that type with it or inline it.

## 11. Test checklist: what the reference's specs prove (port them)

The reference tests are the executable spec. Jest, run with `pnpm test`. Port the rule specs first; they are pure functions.

| Spec (under `apps/api/src/`)                                         | Proves                                                                                                                                                                                                                                                                                                                  | Port?                                |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `rack-elevations/rules/item-visible.rule.spec.ts`                    | Visible passes; hidden refused.                                                                                                                                                                                                                                                                                         | yes                                  |
| `rules/edit-rights.rule.spec.ts`                                     | Editable passes; device vs other-kind wording.                                                                                                                                                                                                                                                                          | yes                                  |
| `rules/connected-stays.rule.spec.ts`                                 | Unconnected goes anywhere; connected moves within its rack; connected can't change rack or be taken out. **Its last case ("does not rack items that are already cabled") must be reversed** per decision 2.                                                                                                             | yes, then change                     |
| `rules/fits-rack.rule.spec.ts`                                       | U1..U42 fits; top past the rack refused; missing U refused; U0 refused; side mounts ignored; nothing to say on take-out.                                                                                                                                                                                                | yes                                  |
| `rules/slot-free.rule.spec.ts`                                       | Free U passes; taken U names the occupant; hidden occupant not named; half-depth items share a U on opposite faces; the item itself and side mounts ignored.                                                                                                                                                            | yes                                  |
| `rules/rack-space.rule.spec.ts`                                      | Own project's space ok; other project's refused; unowned refused unless allowed; leaving mirrors entering; Developer minimum; side mounts ignored.                                                                                                                                                                      | yes                                  |
| `rules/rules-order.spec.ts`                                          | Documented order; only the first refusal is reported.                                                                                                                                                                                                                                                                   | yes                                  |
| `rules/rules-matrix.spec.ts`                                         | 33 table rows through the whole chain, built on rack R01 (42U) with owned ranges for two projects. The best regression net for a re-implementation.                                                                                                                                                                     | yes (adjust the connected-entry row) |
| `rack-elevations/rack-elevations.validate-placement.e2e.spec.ts`     | Validate placement: ok without changing anything; "Current spot"; rule messages for taken/too high/rack space; connected item leaving; restricted item refused and never `same`; malformed spot is a verdict; same access as place (viewer refused, 404 unknown, 401 no token); **validate-placement and place agree**. | yes                                  |
| `app.e2e.spec.ts`                                                    | Sign-in; 401 without token; 400 with field; `/me` has names only; move then stale version -> 409; space not assigned; connected stays; restricted can't be moved; item shows where.                                                                                                                                     | adapt                                |
| `app.lab.e2e.spec.ts`                                                | Lab setup creates room/rack/space; others refused without naming a role; only empty rooms and unused models deleted; model `inUse`; PDU straight onto the side strip; bulk edit only what you may change.                                                                                                               | adapt                                |
| `restricted-leak.e2e.spec.ts`                                        | Hidden items never leak name, ports, project in lists, views, search, details, port maps.                                                                                                                                                                                                                               | yes                                  |
| `access/creation.policy.spec.ts`, `access/rack-space.policy.spec.ts` | Role thresholds; per-project device rule; rack-space usage per U.                                                                                                                                                                                                                                                       | yes                                  |
| `racks/rack-view.composer.spec.ts`                                   | One load for many racks; hidden items without details; no `projectId` in views; only editable items are draggable.                                                                                                                                                                                                      | yes                                  |
| `object-kinds/object-kind.registry.spec.ts`                          | Every kind has a handler; office switches never rackable; edit rule by project role; port/outlet/serial counting.                                                                                                                                                                                                       | yes                                  |
| `sims-api/clients/sims-clients.spec.ts`, `sims-api/fake/*.spec.ts`   | Reference-only plumbing (fake SIMS).                                                                                                                                                                                                                                                                                    | no                                   |

New tests you must add (not in the reference):

- Race: two concurrent `place`/`move` calls into the same U: exactly one succeeds, the other gets 422 or 409.
- Model change: height/depth increase that fits -> items updated; one that collides -> 422 and **nothing** changed.
- Connected device: can be placed into a rack; can't leave the rack; can move within it.
- Rack space: SysAdmin only; the conflict cases the owner defines.
- Token: an invalid token is 401 on every route, including `validate-placement`.

The owner decided: no MSSQL test coverage required and the browser (e2e) tests are not run as part of this work.
