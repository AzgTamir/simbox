# SimBox end-to-end tests

behave (Gherkin features) + Playwright (a real Chromium browser).
The same features run against the prototype in `../prototype` (default) or the real SimBox web.

## Run

```
cd e2e
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium
behave
```

No web server is needed for the prototype: the tests serve `prototype/` inside the browser at `http://simbox.test`.

Useful variants:

```
behave features/racks.feature                 # one feature
behave -n "Moving a device"                   # scenarios whose name matches
SIMBOX_HEADLESS=0 SIMBOX_SLOW_MO_MS=300 behave   # watch it in a window
SIMBOX_BROWSER_CHANNEL=chrome behave          # use your installed Chrome instead of `playwright install`
```

A failed step saves a screenshot in `reports/`.

## Settings (environment variables)

| Variable                          | Default                     | Use                                        |
| --------------------------------- | --------------------------- | ------------------------------------------ |
| `SIMBOX_BASE_URL`                 | the prototype               | The real app, e.g. `http://localhost:5173` |
| `SIMBOX_API_URL`                  | same origin as the base URL | Where `POST /api/test/reset` goes          |
| `SIMBOX_USER` / `SIMBOX_PASSWORD` | `noa.s` / any               | Test account for the real app              |
| `SIMBOX_HEADLESS`                 | `1`                         | `0` opens a browser window                 |
| `SIMBOX_BROWSER_CHANNEL`          | bundled Chromium            | `chrome` uses Google Chrome                |
| `SIMBOX_SLOW_MO_MS`               | `0`                         | Slows each action down                     |
| `SIMBOX_TIMEOUT_MS`               | `5000`                      | How long a step waits for the screen       |

## Layout

```
features/*.feature          what SimBox must do, in plain English
features/steps/             one file per area; steps only call page objects
features/support/pages/     page objects: the only code that knows the markup
features/support/failures.py  "make the next API call fail" (prototype menu or page.route)
features/support/demo_reset.py  resets the real app's demo lab before each scenario
features/support/prototype_host.py  serves ../prototype without a server
features/environment.py     browser per run, fresh context per scenario
```

## Run against the real app

Start the API with the fake SIMS (in-memory demo lab, local SQLite), then the web. Use two terminals:

```
cd ..
SIMS_API=fake ENABLE_TEST_RESET=true DB_TYPE=sqlite pnpm dev:api
```

```
cd ..
pnpm dev:web
```

Then run the tests:

```
SIMBOX_BASE_URL=http://localhost:5173 behave
```

- Before each scenario the tests call `POST /api/test/reset`. That resets the demo lab, so scenarios don't affect each other. The route exists only with `SIMS_API=fake` and `ENABLE_TEST_RESET=true`.
- Failures ("the next API call fails with …") are made in the browser with `page.route`. No server change is needed.
- Sign-in: `noa.s` with any password, as in the fake SIMS.
- If the markup changes, fix the page object. Features and steps stay the same.
