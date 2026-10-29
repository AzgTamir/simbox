/**
 * Shared contracts. Self-contained: nothing here imports another package.
 * The owner's backend does not import this; a human copies objects out of it (see ../README.md).
 *
 * Folders:
 *  - items/    SIMS-side shapes of the things SimBox shows (devices, switches, PDUs). Do not copy; SIMS owns them.
 *  - sims-api/ What SimBox needs from SIMS: one interface per area plus its input types. SIMS-side; do not copy.
 *  - dto/      SimBox-owned response bodies (and the login request), one file per area, matching docs/api-routes.md. Copy these.
 *  - rules/    Words users read when SimBox refuses something, and rack labels. Copy these.
 *
 * Top-level files (enums, refs, viewable, api-error) are SimBox-owned too and are copied with the DTOs.
 */
export * from './enums';
export * from './refs';
export * from './viewable';
export * from './api-error';
export * from './items';
export * from './sims-api';
export * from './dto';
export * from './rules';
