# SimBox API routes

SimBox only shows the lab. Every create, edit, move and delete happens in SIMS, so the API has GET routes only,
plus sign-in, sign-out and (with the fake SIMS) a test reset.

Base path `/api`. Every route needs the SIMS JWT (`Authorization: Bearer <token>`, or the cookie named in `SIMS_JWT_COOKIE`) unless marked **public**.
Types are from `@simbox/contracts`. Errors are always `ApiError` (`status, code, message, requestId, fields?`) with an `X-Request-Id` header.

SIMS decides what each user may see. SimBox adds two checks of its own, both on reads (`apps/api/src/access/read-access.ts`):
the rack space list (which project owns which U) is for SysAdmins, and a project's permission list is for that project's Admins.
A refusal answers 403 "You can't do that here." and never names a role.

Any other method on these paths answers 404.

## Session

| Method | Path            | Body → Response                  | Who / notes                                                      |
| ------ | --------------- | -------------------------------- | ---------------------------------------------------------------- |
| POST   | `/auth/login`   | `LoginRequest` → `LoginResponse` | **public**. 401 `BAD_CREDENTIALS` "Wrong username or password."  |
| POST   | `/auth/logout`  | – → 204                          |                                                                  |
| GET    | `/me`           | → `MeDto`                        | name only, never roles                                           |
| GET    | `/capabilities` | → `CapabilitiesDto`              | `{ accessProjectIds, labSetup }`: which extra pages the UI shows |
| GET    | `/reference`    | → `ReferenceDto`                 | sites, projects, centers, networks, tags                         |

## Sites, rooms, racks

| Method | Path                   | Response        | Who / notes                                                               |
| ------ | ---------------------- | --------------- | ------------------------------------------------------------------------- |
| GET    | `/sites`               | → `Site[]`      | anyone                                                                    |
| GET    | `/sites/:siteId/rooms` | → `RoomDto[]`   | anyone                                                                    |
| GET    | `/rooms`               | → `RoomDto[]`   | anyone                                                                    |
| GET    | `/rooms/:id/view`      | → `RoomViewDto` | anyone. The room's racks (as `RackViewDto`). Office switches have no room |
| GET    | `/rooms/:roomId/racks` | → `RackDto[]`   | anyone                                                                    |
| GET    | `/racks`               | → `RackDto[]`   | anyone                                                                    |
| GET    | `/racks/:id/view`      | → `RackViewDto` | anyone. Hidden items show as restricted; space says only `mine` or not    |

## Rack space and hardware models

| Method | Path               | Response               | Who / notes                                                         |
| ------ | ------------------ | ---------------------- | ------------------------------------------------------------------- |
| GET    | `/rack-space`      | → `RackSpaceDto[]`     | SysAdmin (`labSetup`). The only response with a space's `projectId` |
| GET    | `/hardware-models` | → `HardwareModelDto[]` | anyone; `inUse` from SIMS                                           |

## Items (devices, switches, PDUs)

`:kind` is an `ObjectKind` value.

| Method | Path                | Response                  | Who / notes                                                                                                |
| ------ | ------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| GET    | `/items/:kind/:id`  | → `ItemDetailDto`         | anyone who can see it. DC switches, serial switches and PDUs: everyone. Restricted → 403 `ITEM_RESTRICTED` |
| GET    | `/devices/floating` | → `FloatingDeviceDto[]`   | anyone; SIMS's devices not on an office switch, minus racked ones                                          |
| GET    | `/office-switches`  | → `OfficeSwitchCardDto[]` | anyone. The Office switches page: every office switch with what's plugged in                               |

## Search, dashboard, permissions

| Method | Path                                                                            | Response                 | Who / notes                                                      |
| ------ | ------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| GET    | `/search?q&site&room&project&center&tag&network&kind&model&placement&connected` | → `SearchResultDto`      | anyone; never restricted items; reads at most 500 rows from SIMS |
| GET    | `/dashboard`                                                                    | → `DashboardDto`         | your projects only                                               |
| GET    | `/projects/:projectId/permissions`                                              | → `ProjectAccessEntry[]` | Admin (or higher) on that project; read from SIMS                |

## Test only

| Method | Path          | Response | Who / notes                                                                                                     |
| ------ | ------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| POST   | `/test/reset` | – → 204  | **public**, exists only when `SIMS_API=fake`. Restores the demo lab (fake SIMS + SimBox tables). Used by `e2e/` |

## Status → what the user reads (web)

| Status | Text                                                                          |
| ------ | ----------------------------------------------------------------------------- |
| 400    | The field's own message (or the API message)                                  |
| 401    | Sign-in page: "Your session ended. Sign in again." then back to the same page |
| 403    | The API message as is                                                         |
| 404    | "That item no longer exists."                                                 |
| 5xx    | "Something went wrong on our side."                                           |
| 0      | "Can't reach SimBox."                                                         |
