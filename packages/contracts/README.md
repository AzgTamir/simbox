# @simbox/contracts

Types, enums and constants shared by the SimBox web and the reference API (`apps/api`). No runtime dependencies, no imports from other packages. Every file only imports siblings inside `src/`, so any file or object can be copied out on its own.

The owner's backend does not import this package. A human copies objects out of it. This is the list.

## Copy these into the backend (SimBox-owned)

| What                                                                 | Where                                                                |
| -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Request / response DTOs of every SimBox route                        | `src/dto/*.ts` (see `docs/api-routes.md` for which route uses which) |
| `ApiError`, `ApiFieldError`, `ApiErrorCode`                          | `src/api-error.ts`                                                   |
| `Viewable<T>` (full vs restricted item)                              | `src/viewable.ts`                                                    |
| Rule messages (`RuleMessages`, `SimBoxMessages`)                     | `src/rules/messages.ts`                                              |
| Rack geometry (`overlaps`, `fitsRack`, `facesClash`, `unitsOf`, ...) | `src/rules/geometry.ts`                                              |
| Enums (`ObjectKind`, `RackFace`, `RoomType`, `Role`, ...)            | `src/enums.ts`                                                       |
| Shared ids and refs                                                  | `src/refs.ts`                                                        |

The placement DTOs for the validate-placement route are `ValidatePlacementRequest` and `PlacementValidationDto` in `src/dto/rack-elevation.dto.ts`.

## SIMS-side shapes (do not copy; the backend already has its own)

| What                                                                        | Where               |
| --------------------------------------------------------------------------- | ------------------- |
| SIMS items: `DeviceItem`, switches, `PduItem`, ports, outlets               | `src/items/*.ts`    |
| What SimBox expects from SIMS (the `*Api` interfaces and their input types) | `src/sims-api/*.ts` |

Some `dto/` types reuse a SIMS input type (for example `UpdateItemRequest` is `UpdateDevice`). Copy the SIMS type along with it, or inline it.

## Folders

See the header comment in `src/index.ts`.

## Build

`pnpm --filter @simbox/contracts build` writes `dist/`. The API's tests map `@simbox/contracts` to `src/`.
