// React remembers a failed `lazy()` import for good, so "Try again" would replay the same error. A lazy page whose
// import failed registers a reset here; the error boundary runs them before it retries.

const resetsOfFailedPages = new Set<() => void>();

export function registerFailedPageReset(reset: () => void): void {
  resetsOfFailedPages.add(reset);
}

export function resetFailedPages(): void {
  const resets = [...resetsOfFailedPages];
  resetsOfFailedPages.clear();
  resets.forEach((reset) => reset());
}
