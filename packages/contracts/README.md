# @simbox/contracts

Types, enums and constants shared by the SimBox web and the reference API (`apps/api`). No runtime dependencies, no imports from other packages. Every file only imports siblings inside `src/`, so any file or object can be copied out on its own.

The owner's backend does not import this package. A human copies objects out of it. This is the list.

## Copy these into the backend (SimBox-owned)

| What                                                      | Where                                                                |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| Response DTOs of every SimBox route, plus `LoginRequest`  | `src/dto/*.ts` (see `docs/api-routes.md` for which route uses which) |
| `ApiError`, `ApiFieldError`, `ApiErrorCode`               | `src/api-error.ts`                                                   |
| `Viewable<T>` (full vs restricted item)                   | `src/viewable.ts`                                                    |
| Messages (`SimBoxMessages`)                               | `src/rules/messages.ts`                                              |
| Rack labels (`rangeLabel`, `unitsOf`)                     | `src/rules/geometry.ts`                                              |
| Enums (`ObjectKind`, `RackFace`, `RoomType`, `Role`, ...) | `src/enums.ts`                                                       |
| Shared ids and refs                                       | `src/refs.ts`                                                        |

SimBox only reads, so there are no request DTOs besides sign-in.

## SIMS-side shapes (do not copy; the backend already has its own)

| What                                                                        | Where               |
| --------------------------------------------------------------------------- | ------------------- |
| SIMS items: `DeviceItem`, switches, `PduItem`, ports, outlets               | `src/items/*.ts`    |
| What SimBox expects from SIMS (the `*Api` interfaces and their input types) | `src/sims-api/*.ts` |

## Folders

See the header comment in `src/index.ts`.

## Build

`pnpm --filter @simbox/contracts build` writes `dist/`. The API's tests map `@simbox/contracts` to `src/`.
