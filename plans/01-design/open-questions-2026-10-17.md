# SimBox: open questions and what was done (2026-10-17)

Nothing here is committed. The browser (e2e) tests were not run. Last test runs were green: 188 API tests, 117 web tests, typecheck and eslint clean.

## Open questions (answer by number)

1. **Rack-space conflicts.** An admin assigns a range of slots in a rack to a project (for example "U10-U20 belongs to project X"). Then they shrink, move, reassign or delete that range while devices are racked in it. You said only a SysAdmin can do this and that a conflicting change must be blocked. What counts as a conflict? `docs/implementing-the-api.md` holds one proposal, marked undecided. Do you want to define it, or review the proposal?
2. **Model changes.** When a hardware model's height or depth changes, you said to re-validate the racked items. How does the backend find the racked items that use the model? Hidden (restricted) items don't expose their model, and there is no SIMS call for this today, only a count. Is a change between 0U and non-0U always blocked?
3. **Where SimBox runs.** Does the SimBox backend code run inside the SIMS process, or call SIMS over HTTP?
4. **Helm API path.** What base path does your Helm chart expose for the API? The values files have one setting (`config.apiBaseUrl`, default `/api`) for you to fill in.
5. **Failed refreshes.** When a background refresh fails (a poll or a tab-focus refetch), the page keeps showing the old data and says nothing. Should it show a small "may be out of date" notice, or stay silent?
6. **nginx user.** The image runs nginx as root. Does your cluster require non-root containers or a read-only filesystem? If yes, switch to the non-root nginx image. If you keep root with a read-only filesystem, your chart must mount an `emptyDir` for `/tmp/simbox`, `/etc/nginx/conf.d`, `/var/cache/nginx` and `/run` (see `deploy/README.md`).
7. **First-load bundle.** The form libraries (zod, react-hook-form) still load on first paint because some dialogs are imported eagerly (`MoveDialog` via `CarryTray`, and the login page). Making them lazy shrinks the first load but adds loading states. Do you want it?
8. **Styling.** Is this the staged approach you meant? "Use MUI by convention. Migrate a component when someone touches it and delete its matching CSS in the same change. Do not mass-migrate `global.css`."
9. **Smaller items.**
   - Is 3 seconds the right expiry for a cached "no" or "current spot" answer during a drag? It is one constant.
   - After a page fails to download, the app reloads once, then shows the normal error panel with "Try again". Is that wording acceptable?
   - Should the app also refetch when the network reconnects? It is off now; turning it on is a one-word change.
   - Should I commit all of this to the `simon-playground` branch, split into a few commits (API and contracts, web, deploy, docs)?

## What was done

**Web (`apps/web`)**
- The UI no longer holds placement rules. It asks `POST /api/rack-elevations/validate-placement`. A pending or unavailable validation never blocks a drop; the server stays authoritative.
- Freshness: refetch on tab focus; 30-second polling on the rack view, item drawer and floating devices (only while the tab is visible); the drawer shows cached data with no "Loading..." flash; a 409 conflict re-reads the item and says what changed.
- Error boundary; lazy pages (one automatic reload if a page chunk fails to download); skeleton loading; error toasts auto-dismiss, pause on hover or focus, and have a Dismiss button.
- Search page: the URL is the single source of truth, and the text box stays when results fail.
- Forms no longer sync derived state in effects. The drag hook is split into smaller hooks.
- The API base URL comes from `window.__SIMBOX_CONFIG__?.apiBaseUrl`, falling back to `/api`.
- Review fixes: a failed refetch no longer wipes an open form; cached refusals expire after 3 seconds; a late-answer test that could never fail now can; the conflict message always reads fresh data.
- `*.api.ts` files were renamed to `*.queries.ts` (about 40 files had import changes).
- Unrequested: `manualChunks` in `apps/web/vite.config.ts` (largest chunk is now 348 kB, no size warning).

**API and contracts (reference implementation only)**
- New read-only route `POST /api/rack-elevations/validate-placement`, using the same rules and order as place and move, documented in `docs/api-routes.md`, with 12 e2e cases.
- A hidden item now gets "not visible" before any height, face or kind check, in validate-placement, place, move and remove (closes a leak that revealed whether a hidden item is 0U).
- Contracts: new DTOs, a header comment, and `packages/contracts/README.md` listing what a backend implementer copies. No compiler options changed.

**Deploy (frontend only, nothing built or run)**
- `deploy/Dockerfile` (nginx on port 8080, `/healthz`), `deploy/nginx/default.conf.template`, `deploy/nginx/40-runtime-config.sh` (escapes the API URL safely), `deploy/helm/values.prod.yaml`, `values.dev.yaml`, `values.mini.yaml` (3, 2 and 1 replicas), `deploy/README.md`, `.dockerignore`, and `.gitattributes` (keeps the shell script LF).
- You must set `image.repository`, the prod image tag and `config.apiBaseUrl`, and map the values onto your existing chart (env `SIMBOX_API_BASE_URL` and `SIMBOX_LOG_LEVEL`, port 8080, probe path `/healthz`).

**Docs**
- `docs/architecture.md`, `docs/implementing-the-api.md` (for the person building your backend), `docs/AGENT-IMPLEMENT-API.md` (for another Claude agent), `docs/backend-needs.md`.
- `README.md` has a Documentation table, a Setup that builds contracts first, and PowerShell commands.
- `plans/01-design/simbox-plan.md` has a review section, decisions, a work list and a progress list.

**Not done (recorded in the plan; backend work for the person porting the code)**
- Transactions and a lock on the rack row for place, move and rack-space writes.
- Allowing connected devices to be racked.
- Re-validating racked items when a model changes.
- The stricter auth guard that validates the token with SIMS.
- CHECK constraints.
- The safer `SIMS_API` default (it still defaults to `fake`).
- Compiler flags (left alone by your decision).
