/**
 * Shared contracts. Self-contained: nothing here imports another package, so any file can be copied out alone.
 *  - items/, sims-api/  SIMS-side shapes and what SimBox needs from SIMS. SIMS owns these; do not copy.
 *  - dto/, rules/ and the top-level files  SimBox-owned; copy these into the backend (see ../README.md).
 */
export * from './enums';
export * from './refs';
export * from './viewable';
export * from './api-error';
export * from './items';
export * from './sims-api';
export * from './dto';
export * from './rules';
