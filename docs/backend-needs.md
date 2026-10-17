# What the web needs from the backend

The UI is the product; `apps/api` here is a reference. This file lists what the web app relies on, or would like, from the owner's real backend. One section per item: what the UI does today, what would be better, who must do it.

"Owner's backend team" means the person who builds the SimBox tables and rules into the existing backend. "SIMS" means the existing SIMS API owners.

## 1. Placement validation route (required)

- **Today:** while an item is dragged, the UI asks `POST /api/rack-elevations/validate-placement` (body `ValidatePlacementRequest`, answer `PlacementValidationDto`) for the spot under the pointer. It holds no placement rules of its own. The UI waits 120 ms on a spot before asking, asks once per spot per drag, and cancels the request when the pointer moves on, so the route sees a few requests per second at most per user.
- **Needed:** the route exactly as in `docs/api-routes.md`: read-only, 200 for every validation result, `reason` is the rule's message as is, `same: true` only for "Current spot", 404 unknown item or rack, 400 bad body, 401 no token. It must run the same rules, in the same order, as the place/move routes, so a green ghost is never refused on drop.
- **Also decide:** a U below 1 is a 400 (`uPosition` must be at least 1). The UI shows the API's field message for it in the ghost. If you prefer a 200 validation result with a reason, say so and the UI needs no change (it reads both).
- **Who:** owner's backend team.

## 2. Cheaper polling: ETag or "changed since"

- **Today:** the open rack view (`GET /rooms/:id/view`), the open item drawer (`GET /items/:kind/:id`) and the floating list (`GET /devices/floating`) reload every 30 s while the tab is visible, and every view reloads when the window regains focus or the connection comes back. If a reload fails the old data stays with a "Couldn't refresh this" notice, and the UI retries every 30 s until it works. Reason: the owner's CLI changes data outside the UI. Every reload downloads the full answer, changed or not.
- **Better:** a strong `ETag` on those three routes and `304 Not Modified` for `If-None-Match`. The browser sends the header by itself, so the UI needs no change. A room view's ETag has to cover everything it shows (racks, items, space, office switches), including changes made in SIMS.
- **Alternative:** one `GET /changes?since=<token>` that answers which rooms, racks or items changed. The UI would poll that and refetch only what it names. This needs a UI change.
- **Who:** owner's backend team for SimBox data. SIMS for the parts of a view that come from SIMS (a device renamed in SIMS must change the room view's ETag).

## 3. Push (server-sent events): a possible later step

- **Today:** no push; polling and refetch on focus only (owner's decision: no push for now).
- **Better, later:** an SSE stream (`GET /events`) that sends "room X changed" or "item Y changed". The UI would invalidate those queries and could stop polling. Only worth it if 30 s feels slow in daily use or the request volume becomes a problem.
- **Who:** owner's backend team. Nothing to do now.

## 4. Version check on rack-elevation writes (already there, keep it)

- **Today:** move and take-out send the elevation's `version`. On `409 VERSION_CONFLICT` the UI reloads the views, fetches the item again and tells the user what is true now ("sim-atlas-03 is now at ... U40. Nothing was moved.").
- **Needed:** keep the 409 with the code `VERSION_CONFLICT`, and keep `GET /items/:kind/:id` returning the current `placement.elevation` and `placement.where`.
- **Who:** owner's backend team.

## 5. Remove a tag in bulk edit

- **Today:** bulk edit can only add tags, because `BulkEditRequest` has no way to remove one (the dialog only offers "Add tag").
- **Better:** a `removeTagIds` field (or `tagIds: { add, remove }`) on `BulkEditRequest`. The web then offers "Remove tag".
- **Who:** contracts change by whoever owns `packages/contracts`, then the owner's backend team. The UI follows.

## 6. Office-switch count on `RoomDto`

- **Today:** `RoomDto` has `rackCount` only. The room Delete button is enabled when there are no racks, and the API answers 409 `NOT_EMPTY` if an office switch is still there. The user sees the refusal after clicking.
- **Better:** `officeSwitchCount` on `RoomDto`, so Delete can be disabled up front with the reason.
- **Who:** contracts, then the owner's backend team.

## 7. Full-depth flag on `FloatingDeviceDto`

- **Today:** the floating list does not say if a device is full depth, so the UI looks up its hardware model (a second request). A device without a model is treated as half depth.
- **Better:** `isFullDepth` on `FloatingDeviceDto`. The validate-placement route (item 1) then gets the right answer from the server anyway; this only removes the second request and the guess in the "Put in a rack" tray.
- **Who:** contracts, then the owner's backend team.

## 8. Height for a device made without a model

- **Today:** a device created without a hardware model cannot set its height; it defaults to 1U, full depth.
- **Better:** `uHeight` and `isFullDepth` on `CreateDeviceRequest` when no model is given, and the form shows the two fields.
- **Who:** contracts, then the owner's backend team.

## 9. Port names on the switch port map

- **Today:** switch port map rows show "port N" or "console, baud". `SwitchPortLink` carries no device port name or network.
- **Better:** add the device port name and `networkId` to `SwitchPortLink`, so the row reads "sim-atlas-01 eth0 on lab-net".
- **Who:** contracts and SIMS (the data comes from SIMS), then the owner's backend team.

## 10. Runtime config for the API base URL

- **Today:** the web reads `window.__SIMBOX_CONFIG__.apiBaseUrl` from `/config.js` and falls back to `/api`. `index.html` has the script tag. In dev, `apps/web/public/config.js` is a stub with `/api`. In the deployed image, nginx answers `/config.js` itself from `SIMBOX_API_BASE_URL` (the nginx rule wins over the stub file).
- **Needed:** the existing Helm chart must pass the API URL its API route exposes into `SIMBOX_API_BASE_URL`. If the API is on another origin, CORS and cookies must allow it. The base path the chart exposes is still unknown (see the plan, "Still open").
- **Who:** the owner (Helm values).

## 11. Auth: token validation and 401

- **Today:** the UI sends the Bearer token on every call. Any 401 ends the session, shows the sign-in page, and returns to the same page after sign-in. It never inspects the token.
- **Needed:** the real backend must answer 401 for an expired or invalid token, on every route including the validate-placement route. Polling means an expired token is noticed within 30 s of the tab being visible.
- **Who:** owner's backend team.
