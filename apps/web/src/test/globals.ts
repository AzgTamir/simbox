const originals = new Map<string, unknown>();
const globals = globalThis as unknown as Record<string, unknown>;

/** Replaces a global for one test; setup.ts puts it back afterwards. */
export function stubGlobal(name: string, value: unknown): void {
  if (!originals.has(name)) originals.set(name, globals[name]);
  globals[name] = value;
}

export function restoreGlobals(): void {
  originals.forEach((value, name) => {
    if (value === undefined) delete globals[name];
    else globals[name] = value;
  });
  originals.clear();
}
