# SimBox API routes

Base path `/api`. Every route needs the SIMS JWT (`Authorization: Bearer <token>`, or the cookie named in `SIMS_JWT_COOKIE`) unless marked **public**.
Types are from `@simbox/contracts`. Errors are always `ApiError` (`status, code, message, requestId, fields?`) with an `X-Request-Id` header.

"Who" is checked by SimBox only for its own tables and the creation config; SIMS checks everything else again.
A creation rule that says no answers 403 "You can't do that here." (never names a role).

## Session

| Method | Path            | Body → Response                  | Who / notes                                                     |
| ------ | --------------- | -------------------------------- | --------------------------------------------------------------- |
| POST   | `/auth/login`   | `LoginRequest` → `LoginResponse` | **public**. 401 `BAD_CREDENTIALS` "Wrong username or password." |
| POST   | `/auth/logout`  | – → 204                          |                                                                 |
| GET    | `/me`           | → `MeDto`                        | name only, never roles                                          |
| GET    | `/capabilities` | → `CapabilitiesDto`              | what the UI may render                                          |
| GET    | `/reference`    | → `ReferenceDto`                 | sites, projects, centers, networks, tags                        |

## Sites, rooms, racks

| Method | Path                   | Body → Response                 | Who / notes                                                                       |
| ------ | ---------------------- | ------------------------------- | --------------------------------------------------------------------------------- |
| GET    | `/sites`               | → `Site[]`                      | anyone                                                                            |
| POST   | `/sites`               | `{ name }` → `Site`             | `creationRules.site`                                                              |
| GET    | `/sites/:siteId/rooms` | → `RoomDto[]`                   | anyone                                                                            |
| GET    | `/rooms`               | → `RoomDto[]`                   | anyone                                                                            |
| GET    | `/rooms/:id/view`      | → `RoomViewDto`                 | anyone. Racks (as `RackViewDto`) + office switches with what's plugged in         |
| POST   | `/rooms`               | `CreateRoomRequest` → `RoomDto` | `creationRules.room[roomType]`                                                    |
| PATCH  | `/rooms/:id`           | `UpdateRoomRequest` → `RoomDto` | same as create for its type                                                       |
| DELETE | `/rooms/:id`           | → 204                           | same; 409 `NOT_EMPTY` unless no racks and no office switches                      |
| GET    | `/rooms/:roomId/racks` | → `RackDto[]`                   | anyone                                                                            |
| GET    | `/racks`               | → `RackDto[]`                   | anyone                                                                            |
| GET    | `/racks/:id/view`      | → `RackViewDto`                 | anyone                                                                            |
| POST   | `/racks`               | `CreateRackRequest` → `RackDto` | `creationRules.rack`; room type dc / storage, else 422 `RULE_BLOCKED`             |
| PATCH  | `/racks/:id`           | `UpdateRackRequest` → `RackDto` | `creationRules.rack`; shrinking below an item → 422 "The rack needs at least NU." |
| DELETE | `/racks/:id`           | → 204                           | `creationRules.rack`; 409 `NOT_EMPTY` unless empty                                |

## Rack positions and rack space

| Method | Path                                  | Body → Response                                       | Who / notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------ | ------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/rack-elevations/validate-placement` | `ValidatePlacementRequest` → `PlacementValidationDto` | **read-only**, same access as place. "Could this item go to rack R, face F, U?" Same fields as `PlaceItemRequest`; works for a racked item too (a move). Runs the placement rules in order and answers 200 `{ ok: true }` or `{ ok: false, same, reason }`: `reason` is the `RuleMessages` text, `same` is true for "Current spot" (already there). A malformed spot (no U, wrong face for the height) is also a verdict. 404 unknown item / rack, 400 bad body. A restricted item is never `same`, only "can't see". The UI asks this instead of holding rules |
| POST   | `/rack-elevations`                    | `PlaceItemRequest` → `RackElevationDto`               | runs the placement rules (a cabled item can't come in from outside); 422 `RULE_BLOCKED` with the rule's message                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| PATCH  | `/rack-elevations/:id`                | `MoveItemRequest` → `RackElevationDto`                | rules + `version`; stale → 409 `VERSION_CONFLICT`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| DELETE | `/rack-elevations/:id?version=N`      | → 204                                                 | take out of rack; rules (connected-stays, rack space, rights) + `version`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| GET    | `/rack-space`                         | → `RackSpaceDto[]`                                    | `creationRules.rackSpace`. The only responses with `projectId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| POST   | `/rack-space`                         | `CreateRackSpaceRequest` → `RackSpaceDto`             | same; 409 `SPACE_OVERLAPS` when it overlaps owned space; past the rack top → 400 on `height`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| PATCH  | `/rack-space/:id`                     | `UpdateRackSpaceRequest` → `RackSpaceDto`             | same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| DELETE | `/rack-space/:id`                     | → 204                                                 | same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

## Hardware models

| Method | Path                   | Body → Response                                   | Who / notes                      |
| ------ | ---------------------- | ------------------------------------------------- | -------------------------------- |
| GET    | `/hardware-models`     | → `HardwareModelDto[]`                            | anyone; `inUse` from SIMS        |
| POST   | `/hardware-models`     | `CreateHardwareModelRequest` → `HardwareModelDto` | `creationRules.hardwareModel`    |
| PATCH  | `/hardware-models/:id` | `UpdateHardwareModelRequest` → `HardwareModelDto` | same                             |
| DELETE | `/hardware-models/:id` | → 204                                             | same; 409 `IN_USE` unless unused |

## Items (devices, switches, PDUs)

`:kind` is an `ObjectKind` value.

| Method | Path                                  | Body → Response                                 | Who / notes                                                                       |
| ------ | ------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------- |
| GET    | `/items/:kind/:id`                    | → `ItemDetailDto`                               | anyone who can see it; restricted → 403 `ITEM_RESTRICTED`; missing → 404          |
| PATCH  | `/items/:kind/:id`                    | `UpdateItemRequest` → `ItemDetailDto`           | edit rights per kind (SimBox pre-check, SIMS decides)                             |
| GET    | `/devices/floating`                   | → `FloatingDeviceDto[]`                         | anyone; SIMS's devices not on an office switch, minus racked ones                 |
| POST   | `/devices`                            | `CreateDeviceRequest` → `ItemDetailDto`         | `creationRules.device` on that project                                            |
| PATCH  | `/devices/bulk`                       | `BulkEditRequest` → `BulkResult`                | edit rights on each device                                                        |
| GET    | `/devices/:id/connect-options?port=N` | → `ConnectOptionsDto`                           | can edit the device                                                               |
| POST   | `/connections`                        | `PortLink` → 204                                | can edit the device; must be one of the connect options, else 422                 |
| DELETE | `/connections`                        | `PortLink` → 204                                | can edit the device                                                               |
| POST   | `/office-switches`                    | `CreateOfficeSwitchRequest` → `ItemDetailDto`   | `creationRules.officeSwitch`; room type office / storage, else 422 `RULE_BLOCKED` |
| POST   | `/office-switches/:id/move`           | `MoveOfficeSwitchRequest` → 204                 | can edit it; target room office / storage                                         |
| POST   | `/office-switches/:id/disconnect-all` | – → 204                                         | can edit it                                                                       |
| POST   | `/infrastructure/:kind`               | `CreateInfrastructureRequest` → `ItemDetailDto` | `creationRules[dcSwitch                                                           | serialSwitch | pdu]`; optional placement runs the rules |

## Search, floating, dashboard, tags, permissions

| Method | Path                                                                            | Body → Response                                | Who / notes                                                      |
| ------ | ------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------- |
| GET    | `/search?q&site&room&project&center&tag&network&kind&model&placement&connected` | → `SearchResultDto`                            | anyone; never restricted items; reads at most 500 rows from SIMS |
| GET    | `/dashboard`                                                                    | → `DashboardDto`                               | your projects only                                               |
| POST   | `/tags`                                                                         | `{ name }` → `Tag`                             | passed to SIMS                                                   |
| GET    | `/projects/:projectId/permissions`                                              | → `ProjectAccessEntry[]`                       | `creationRules.projectAccess` on that project; passed to SIMS    |
| POST   | `/projects/:projectId/permissions`                                              | `NewProjectAccessEntry` → `ProjectAccessEntry` | same                                                             |
| DELETE | `/projects/:projectId/permissions/:id`                                          | → 204                                          | same; you can't remove your own entry (SIMS decides)             |

## Test only

| Method | Path          | Body → Response | Who / notes                                                                                                                       |
| ------ | ------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/test/reset` | – → 204         | **public**, exists only when `SIMS_API=fake`. Restores the demo lab (fake SIMS + SimBox tables). Used by `e2e/` between scenarios |

## Status → what the user reads (web)

| Status    | Text                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| 400 / 422 | The field's own message (or the API message)                                    |
| 401       | Sign-in page: "Your session ended. Sign in again." then back to the same page   |
| 403       | The API message as is                                                           |
| 404       | "That item no longer exists."                                                   |
| 409       | "Someone changed this a moment ago. Refresh to get the latest, then try again." |
| 5xx       | "Something went wrong on our side. Nothing was saved."                          |
| 0         | "Can't reach SimBox."                                                           |
