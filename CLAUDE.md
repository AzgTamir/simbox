# SimBox

A read-only view of the lab (racks, devices, switches, PDUs, port maps) on top of SIMS.

- **SimBox never changes anything.** Everything is created and edited in SIMS. Do not add forms, edit buttons, drag and drop or write calls. The only POSTs are sign-in and sign-out (plus `/test/reset` for tests).
- **The product is `apps/web`.** `apps/api` is a reference implementation that is never deployed; the real backend is built elsewhere from `packages/contracts` and `docs/`. A change to a DTO or route is therefore a change to someone else's contract: update `docs/api-routes.md` with it.
- `prototype/` still shows the old editing UI. Do not copy behaviour from it.

## Who owns what

```
browser ── /api ──> SimBox API ──> SIMS API        (items, ports, links, users, who may see what)
                        └──────> four tables       (Room, Rack, RackElevation, HardwareModel)
```

- SIMS decides what each user may see. SimBox adds no access checks of its own and shows what SIMS returns.
- The API forwards the user's SIMS JWT on every SIMS call. A single Bearer token is the only auth.
- The four tables are written by SIMS or its tools, not by SimBox. The database is the same MSSQL as SIMS (SQLite locally).
- Roles (`Role` in contracts) never appear in the UI or in any message.

## Where to read more

| File                                                         | For                                                              |
| ------------------------------------------------------------ | ---------------------------------------------------------------- |
| `docs/architecture.md`                                       | repo map, request flow, glossary, "where do I add X"             |
| `docs/api-routes.md`                                         | every route, and what the user reads per error status            |
| `docs/backend-needs.md`                                      | what the web needs from the real backend                         |
| `docs/implementing-the-api.md`, `docs/AGENT-IMPLEMENT-API.md` | porting the read API into the owner's backend (human, agent)     |
| `packages/contracts/README.md`                               | which contract objects get copied into the backend               |
| `deploy/README.md`                                           | web image, nginx, Helm values, runtime config                    |
| `e2e/README.md`                                              | browser tests                                                    |
| `plans/01-design/simbox-plan.md`                             | status and known gaps                                            |

If a doc disagrees with the code, the code wins; fix the doc.

## Commands

Node 22+, pnpm (version pinned by `packageManager` in `package.json`). Run from the repo root.

```
pnpm install
cp .env.example apps/api/.env               # once; sets SIMS_API=fake
pnpm --filter @simbox/contracts build       # needed before dev:api, and after changing contracts
SIMS_API=fake pnpm dev:api                  # demo backend on :3000
pnpm dev:web                                # http://localhost:5173, proxies /api to localhost:3000
pnpm typecheck && pnpm lint && pnpm test    # run all three before calling work done
pnpm --filter @simbox/web test Drawer       # one web test file, by name
pnpm format                                 # Prettier, 120 columns
```

- The web reads `packages/contracts/src` directly; the API reads the built `dist/`. After a contracts change the API is stale until you rebuild.
- Web tests do not type-check (`diagnostics: false`). A green `pnpm test` can still fail `pnpm typecheck`.
- `SIMBOX_API_ORIGIN` points the dev proxy at another backend.
- Browser tests are separate (Python, behave + Playwright): see `e2e/README.md`. They are not part of `pnpm test`.

Demo users (fake SIMS, any password). Use more than one when a change touches what a user can see:

| User      | Sees                 |
| --------- | -------------------- |
| `noa.s`   | Atlas and Borealis (the usual demo user) |
| `itzik.b` | SysAdmin |
| `dana.r`  | Atlas only |
| `guest.v` | no projects |

## packages/contracts

- No runtime dependencies, and files import only siblings inside `src/`. People copy single files out of it.
- `dto/`, `rules/` and the top-level files are SimBox's own. `items/` and `sims-api/` describe SIMS: do not reshape them to suit the web.
- Response types end in `Dto`, SIMS interfaces end in `Api` (`sims-api/*.api.ts`), file names are kebab-case.
- Words the user reads when SimBox refuses something are in `rules/messages.ts`: plain sentences, never a role name.
- A new search filter goes in both `SearchFilters` and `SEARCH_FILTER_KEYS`. The compiler does not notice a missing key; the filter is just dropped from the address.

## apps/web

React 19, Vite, MUI 7, TanStack Query 5, React Router 7, Jest + Testing Library.

| Folder                 | Holds                                                                            |
| ---------------------- | -------------------------------------------------------------------------------- |
| `src/api/`             | `http.ts` (the only `fetch`), `keys.ts` (every query key), `<area>.queries.ts`   |
| `src/app/`             | providers, router, `pages.ts` (menu and routes), `pageComponents.tsx`, `layout/` |
| `src/auth/`            | sign-in page, token storage, the ended-session flow                              |
| `src/lab/`             | `LabContext`: the lookup lists every page needs                                  |
| `src/features/<area>/` | one folder per screen area, with its tests                                       |
| `src/object-kinds/`    | label and drawer content per `ObjectKind`                                        |
| `src/ui/`              | shared building blocks with no feature knowledge                                 |
| `src/theme/`           | `palette.ts`, MUI theme, CSS variables, the plain CSS files                      |

### How a page is put together

- Gates, outside in: `RequireAuth` → `SignedIn` (drawer) → `AppShell` (layout, error boundary, Suspense) → `ShellGate` (lookups) → the page.
- Inside a page, `useLab().ref` has sites, projects, centers, networks and tags; they are already loaded. Outside the pages (the drawer), use `useLabMaybe()`, which is null until they arrive.
- Each page is a lazy chunk. Use a named export and register it in `PAGE_COMPONENTS`.

### Data

- Components use hooks from `api/*.queries.ts`; they never call `http` or `fetch` themselves.
- Encode ids in paths with `encodeURIComponent`. Some come from the address bar.
- The lab changes outside SimBox, so accuracy beats fewer requests. Views that can drift spread `...pollWhileVisible` (every 30 s, not in a background tab). Refocus and reconnect refetch everything.
- No retries: a failed first load shows its error at once. A failed refresh keeps the old data and retries every 30 s. That default is `refetchInterval` in `app/queryClient.ts`, so a query that sets its own interval replaces it.
- Use `PageQuery` for a page's loading and errors. Anywhere else, handle three states: loading, first load failed (`InlineError` or `ErrorPanel`), and refresh failed with old data on screen (`RefreshFailedNotice`).
- A menu click resets the page's `roots`. A new query root goes in `ROOT` (`api/keys.ts`) and in the `roots` of each page that reads it.

### Errors and the session

- Every failure is an `ApiRequestError` (`api/api-error.ts`); `toApiError` turns anything thrown into one.
- The API's `message` is shown as is, except for no response and for 5xx other than 501, which get fixed wording.
- Any 401 ends the session, except on calls made with `session: false`. Ending it clears the token and the query cache, and returns to the same page after sign-in.
- A 403 or 404 on the open item wins over the cached copy, and offers no retry.

### The address is the state

- Site, room, rack face, search filters and the open drawer item (`?item=kind:id`) live in the URL, so views can be shared and QR codes work.
- Code that rewrites search params must go through `keepOpenItem`, or it closes the drawer.
- Treat every value read from the address as untrusted: it may be unknown, deleted or malformed.
- Search typing is debounced into the address with `replace: true` (`features/search/useSearchFiltersInUrl.ts`). Keep the address the single source of truth; do not copy filters into separate state.

### Restricted items and unknown values

- Items arrive as `Viewable<T>`: check `access` (or `isFull`) before reading `data`. A restricted item has only `id`, `kind`, `owner`, `centers` and `tags`. Show it as restricted, and never guess or search its name.
- DC switches, serial switches and PDUs are `PUBLIC_KINDS`: everyone sees them in full.
- The backend can be newer than this build. Look up API values with `ownEntry(...)` plus a fallback (`kindLabel`, `UnknownDetail`), not by indexing a record.

### Styling

- MUI components and `sx`. Colors are set only in `theme/palette.ts`; elsewhere use theme tokens or CSS variables (`--ink`, `--accent`, ...). Check both light and dark.
- The plain CSS files are for the page shell, rack drawing and faceplates only.
- Use the wrappers: `Button` (`primary`, `danger`, `small`), `Panel`, `Callout`, `Tools`, `Table`, `Seg`, `chips`.
- Check `ui/` before writing a shared piece: `ListSearch`, `WorkHead`, `AppDialog`, `Meta`, `useCopyToClipboard`, `useDebouncedCallback`, `safeStorage` (instead of `localStorage`), `textMatch`, `format`.
- `e2e/features/support/pages/` finds elements by id, class, role and label (`#work`, `#drawer`, `figure.rack`, `.item`, `#results`). Before renaming one, search there.

### Adding things

- **Page:** an entry in `PAGE_LIST` (`app/pages.ts`) and one in `PAGE_COMPONENTS`. `roots` lists the query roots a menu click reloads. `Shell.test.tsx` lists the menu.
- **Query:** a key in `api/keys.ts` and a hook in `api/<area>.queries.ts`.
- **ObjectKind:** the enum, `KIND_LABELS` (`object-kinds/kinds.ts`), `DETAILS` (`object-kinds/registry.tsx`), a `.k-<kind>` color in `rackElevation.css`, and `RackLegend` if it can be racked. The API has its own handler per kind (`apps/api/src/object-kinds/`).
- **Port layout:** the enum, and `portGrid` and `LAYOUT_LABELS` in `features/faceplate/portLayout.ts`.
- **Route:** see below.

### Tests

- Next to the file, as `<name>.test.ts(x)`. Assert what the user sees, by role and text.
- `test/renderWithLab.tsx` renders inside the providers with lookups loaded; `route` sets the address and `seed` pre-fills the cache. `test/fetchStubs.ts` fakes the API (`stubApi` by path, `stubFetch` in order). `test/fixtures.ts` has sample data. Use `test/fakeTimers.ts` rather than `jest.useFakeTimers()`.

## apps/api (reference only)

NestJS 11 + TypeORM 0.3. It exists to show the backend builder what to build, and to run the demo and tests.

- One module per area under `src/<area>/` (controller, service), listed in `FEATURES` in `app.module.ts`. Controllers are GET only, apart from sign-in, sign-out and test reset.
- SIMS is reached through interfaces in `contracts/src/sims-api/`, injected by token. `sims-api/clients/` are placeholders that answer 501 (`SIMS_API_CALL()`), with a comment saying what to send and expect. `sims-api/fake/` implements the same interfaces in memory (`SIMS_API=fake`).
- Refuse through `Errors.*` (`common/errors.ts`), so every error leaves as one `ApiError`.
- Never edit an applied migration; add a new one and register it in `migrations/index.ts`. Use the `Table` API so it runs on SQLite and MSSQL.
- Tests are `*.spec.ts` next to the file; whole-app ones are `*.e2e.spec.ts` and start from `testing/test-app.ts`. `restricted-leak.e2e.spec.ts` guards that restricted items leak nothing; extend it when a new response carries items.
- Imports of Nest-injected classes must stay value imports, not `type` imports.

### Adding a route

1. The `*Dto` in `contracts/src/dto/`, exported from `dto/index.ts`, and listed in `packages/contracts/README.md` if it is a new kind of object.
2. The API module, controller and service. If it needs SIMS: the interface method, the placeholder client with its comment, and the fake.
3. `docs/api-routes.md`.
4. The web hook and query key.
5. An e2e spec in the API and a test in the web.

## Code style

Follow the code that is here, even where personal or general TypeScript preferences differ:

- Fixed sets of values are `enum`s in contracts, and "no value" from the API is `null`.
- Type imports are inline (`import { type X }`, enforced by ESLint). Relative imports have no extension.
- Named exports only. One main component per file.
- `useEffect` callbacks need a block body (ESLint enforces it).
- Comments are short and say why, or state a contract the types can't.
