# What the web needs from the backend

The UI is the product; `apps/api` here is a reference. SimBox only shows the lab (decided 2026-10-29): everything is created and changed in SIMS, and SimBox only reads. This file lists what the web app relies on, or would like, from the owner's real backend. One section per item: what the UI does today, what would be better, who must do it.

"Owner's backend team" means the person who builds the SimBox read routes into the existing backend. "SIMS" means the existing SIMS API owners.

## 1. Cheaper polling: ETag or "changed since"

- **Today:** the open rack view (`GET /rooms/:id/view`), the open item drawer (`GET /items/:kind/:id`) and the floating list (`GET /devices/floating`) reload every 30 s while the tab is visible, and every view reloads when the window regains focus or the connection comes back. If a reload fails the old data stays with a "Couldn't refresh this" notice, and the UI retries every 30 s until it works. Reason: everything changes in SIMS, outside SimBox. Every reload downloads the full answer, changed or not.
- **Better:** a strong `ETag` on those routes (and `GET /office-switches`) and `304 Not Modified` for `If-None-Match`. The browser sends the header by itself, so the UI needs no change. A room view's ETag has to cover everything it shows (racks, items, space), including changes made in SIMS.
- **Alternative:** one `GET /changes?since=<token>` that answers which rooms, racks or items changed. The UI would poll that and refetch only what it names. This needs a UI change.
- **Who:** owner's backend team for SimBox data. SIMS for the parts of a view that come from SIMS (a device renamed in SIMS must change the room view's ETag).

## 2. Push (server-sent events): a possible later step

- **Today:** no push; polling and refetch on focus only (owner's decision: no push for now).
- **Better, later:** an SSE stream (`GET /events`) that sends "room X changed" or "item Y changed". The UI would invalidate those queries and could stop polling. Only worth it if 30 s feels slow in daily use or the request volume becomes a problem.
- **Who:** owner's backend team. Nothing to do now.

## 3. Port names on the switch port map

- **Today:** switch port map rows show "port N" or "console, baud". `SwitchPortLink` carries no device port name or network.
- **Better:** add the device port name and `networkId` to `SwitchPortLink`, so the row reads "sim-atlas-01 eth0 on lab-net".
- **Who:** contracts and SIMS (the data comes from SIMS), then the owner's backend team.

## 4. Runtime config for the API base URL

- **Today:** the web reads `window.__SIMBOX_CONFIG__.apiBaseUrl` from `/config.js` and falls back to `/api`. `index.html` has the script tag. In dev, `apps/web/public/config.js` is a stub with `/api`. In the deployed image, nginx answers `/config.js` itself from `SIMBOX_API_BASE_URL` (the nginx rule wins over the stub file).
- **Needed:** the existing Helm chart must pass the API URL its API route exposes into `SIMBOX_API_BASE_URL`. If the API is on another origin, CORS and cookies must allow it. The base path the chart exposes is still unknown (see the plan, "Still open").
- **Who:** the owner (Helm values).

## 5. Public infrastructure (required)

- **Today:** everyone sees DC switches, serial switches and PDUs in full: name, IP, ports, outlets, where they are. SimBox reads them with `ItemsApi.getPublicByIds`, never with the permission-checked `getByIds`.
- **Needed:** a SIMS call that returns those items by id with **no** permission or zone filter (only a valid token). Devices plugged into them must still come back restricted where the caller can't see them.
- **Who:** SIMS / the owner's backend team.

## 6. Auth: token validation and 401

- **Today:** the UI sends the Bearer token on every call. Any 401 ends the session, shows the sign-in page, and returns to the same page after sign-in. It never inspects the token.
- **Needed:** the real backend must answer 401 for an expired or invalid token, on every route. Polling means an expired token is noticed within 30 s of the tab being visible.
- **Who:** owner's backend team.

## 7. Custom fields on items

- **Today:** `DeviceItem`, every switch kind and `PduItem` carry `customFields: { name, value }[]` (`CustomField` in `packages/contracts/src/items/item.ts`, value is text, a number, yes/no or empty). The details panel lists whatever comes, in the order given, after the standard facts: the name is the label, yes/no shows as Yes/No, an empty value as "—", and long text takes a full row. No field is known to the UI by name, so a field someone adds in SIMS shows without a UI change.
- **Needed:** SIMS returns each instance's own extra fields in `customFields` (an empty list when there are none). Restricted items never include them. They are shown, not searched: the search page does not look inside them.
- **Who:** SIMS / the owner's backend team. Say if SIMS has a different shape (typed fields, dates, lists), and the formatting follows.

## 8. Port layout

- **Today:** `PortLayout` (`oddEvenRows`, `rows`, `row`, `column`; `packages/contracts/src/enums.ts`) says how a panel of ports or outlets is drawn. Each hardware model has one (`HardwareModelDto.portLayout`, a column on `HardwareModel`). A device can override it (`DeviceItem.portLayout`, null = use its model's). Switches and PDUs always use their model's. The web builds the panel from the flag (`apps/web/src/features/faceplate/portLayout.ts`), so a new layout is one new case there plus one enum value. Devices now show a port panel above their Ports table.
- **Needed:** SIMS returns `portLayout` on each device (null when it has no override); the SimBox `HardwareModel` table has the new column. Models without a known layout should be sent as `oddEvenRows`.
- **Who:** SIMS / the owner's backend team.
