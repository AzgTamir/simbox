# SimBox

A read-only view of the lab (racks, devices, switches, PDUs, port maps) on top of SIMS.

- **SimBox never changes anything.** Everything is created and edited in SIMS. Do not add forms, edit buttons, drag and drop or write calls. The only POSTs are sign-in and sign-out.
- **The product is `apps/web`.** `apps/api` is a reference implementation that is never deployed; the real backend is built elsewhere from `packages/contracts` and `docs/`. A change to a DTO or route is therefore a change to someone else's contract: update `docs/api-routes.md` with it.
- `prototype/` still shows the old editing UI. Do not copy behaviour from it.

`docs/architecture.md` has the full map, glossary and "where do I add X". If it disagrees with the code, the code wins; fix the doc.

## Commands

Node 22+, pnpm (version pinned by `packageManager` in `package.json`). Run from the repo root.

```
pnpm install
pnpm dev:web                                # http://localhost:5173, proxies /api to localhost:3000
SIMS_API=fake pnpm dev:api                  # demo backend; sign in as noa.s with any password
pnpm typecheck && pnpm lint && pnpm test    # run all three before calling work done
pnpm --filter @simbox/web test Drawer       # one web test file, by name
pnpm --filter @simbox/contracts build       # needed before dev:api, and after changing contracts
pnpm format                                 # Prettier, 120 columns
```

- The web reads `packages/contracts/src` directly; the API reads the built `dist/`. After a contracts change the API is stale until you rebuild.
- Web tests do not type-check (`diagnostics: false`). A green `pnpm test` can still fail `pnpm typecheck`.
- `SIMBOX_API_ORIGIN` points the dev proxy at another backend.
- Browser tests are separate (Python, behave + Playwright): see `e2e/README.md`.

## packages/contracts

- No runtime dependencies, and files import only siblings inside `src/`. People copy single files out of it.
- `dto/`, `rules/` and the top-level files are SimBox's own. `items/` and `sims-api/` describe SIMS: do not reshape them to suit the web.
- Words the user reads when SimBox refuses something are in `rules/messages.ts`: plain sentences, never a role name.
- A new search filter goes in both `SearchFilters` and `SEARCH_FILTER_KEYS`. The compiler does not notice a missing key; the filter is just dropped from the address.

## apps/web

React 19, Vite, MUI 7, TanStack Query 5, React Router 7, Jest + Testing Library.

| Folder                 | Holds                                                                            |
| ---------------------- | -------------------------------------------------------------------------------- |
| `src/api/`             | `http.ts` (the only `fetch`), `keys.ts` (every query key), `<area>.queries.ts`   |
| `src/app/`             | providers, router, `pages.ts` (menu and routes), `pageComponents.tsx`, `layout/` |
| `src/features/<area>/` | one folder per screen area, with its tests                                       |
| `src/object-kinds/`    | label and drawer content per `ObjectKind`                                        |
| `src/ui/`              | shared building blocks with no feature knowledge                                 |
| `src/theme/`           | `palette.ts`, MUI theme, CSS variables, the plain CSS files                      |

### Data

- Components use hooks from `api/*.queries.ts`; they never call `http` or `fetch` themselves.
- Encode ids in paths with `encodeURIComponent`. Some come from the address bar.
- The lab changes outside SimBox, so accuracy beats fewer requests. Views that can drift spread `...pollWhileVisible`. No retries: a failed first load shows its error at once.
- Use `PageQuery` for a page's loading and errors. Anywhere else, handle three states: loading, first load failed (`InlineError` or `ErrorPanel`), and refresh failed with old data on screen (`RefreshFailedNotice`).
- Any 401 ends the session, except on calls made with `session: false`.

### The address is the state

- Site, room, rack face, search filters and the open drawer item (`?item=kind:id`) live in the URL, so views can be shared and QR codes work.
- Code that rewrites search params must go through `keepOpenItem`, or it closes the drawer.
- Treat every value read from the address as untrusted: it may be unknown, deleted or malformed.

### Restricted items and unknown values

- Items arrive as `Viewable<T>`: check `access` before reading `data`. A restricted item has only `id`, `kind`, `owner`, `centers` and `tags`. Show it as restricted, and never guess or search its name.
- The backend can be newer than this build. Look up API values with `ownEntry(...)` plus a fallback (`kindLabel`, `UnknownDetail`), not by indexing a record.

### Styling

- MUI components and `sx`. Colors are set only in `theme/palette.ts`; elsewhere use theme tokens or CSS variables (`--ink`, `--accent`, ...). Check both light and dark.
- The plain CSS files are for the page shell, rack drawing and faceplates only.
- Use the wrappers: `Button` (`primary`, `small`), `Panel`, `Tools`, `Table`, `Seg`, `chips`.
- `e2e/features/support/pages/` finds elements by id, class, role and label (`#work`, `#drawer`, `figure.rack`, `.item`, `#results`). Before renaming one, search there.

### Adding things

- **Page:** an entry in `PAGE_LIST` (`app/pages.ts`) and one in `PAGE_COMPONENTS`. `roots` lists the query roots a menu click reloads. `Shell.test.tsx` lists the menu.
- **ObjectKind:** the enum, `KIND_LABELS` (`object-kinds/kinds.ts`), `DETAILS` (`object-kinds/registry.tsx`), a `.k-<kind>` color in `rackElevation.css`, and `RackLegend` if it can be racked.
- **Port layout:** the enum, and `portGrid` and `LAYOUT_LABELS` in `features/faceplate/portLayout.ts`.

### Tests

- Next to the file, as `<name>.test.ts(x)`. Assert what the user sees, by role and text.
- `test/renderWithLab.tsx` renders inside the providers with lookups loaded. `test/fetchStubs.ts` fakes the API (`stubApi` by path, `stubFetch` in order). `test/fixtures.ts` has sample data. Use `test/fakeTimers.ts` rather than `jest.useFakeTimers()`.

## Code style

Follow the code that is here, even where personal or general TypeScript preferences differ:

- Fixed sets of values are `enum`s in contracts, and "no value" from the API is `null`.
- Type imports are inline (`import { type X }`, enforced by ESLint). Relative imports have no extension.
- Named exports only. One main component per file.
- `useEffect` callbacks need a block body (ESLint enforces it).
- Comments are short and say why, or state a contract the types can't.
