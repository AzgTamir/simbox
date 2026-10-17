/**
 * React remembers a failed `lazy()` import for good, so "Try again" would replay the same error. Lazy pages register
 * here when their import fails; the error boundary calls `resetFailedPages()` when the user retries (or the route
 * changes), and each registered page then builds a fresh `lazy()` for its next render.
 */
const resetsOfFailedPages = new Set<() => void>();

export function registerFailedPageReset(reset: () => void): void {
  resetsOfFailedPages.add(reset);
}

export function resetFailedPages(): void {
  const resets = [...resetsOfFailedPages];
  resetsOfFailedPages.clear();
  resets.forEach((reset) => reset());
}
