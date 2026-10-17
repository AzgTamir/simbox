# Deploy: frontend (apps/web)

This folder holds the web image and the Helm values for the owner's existing chart. The chart itself (API route, nginx gateway, TLS, MSSQL) is owned outside this repo. There is no new chart here, and `apps/api` is not containerised.

## Files

- `Dockerfile`: builds `apps/web` with Node 22 and pnpm, then serves it with nginx on port 8080 (SPA fallback).
- `nginx/default.conf.template`: nginx server config, rendered at container start.
- `nginx/40-runtime-config.sh`: runs at container start (from `/docker-entrypoint.d/`). Writes `/tmp/simbox/config.js` from `SIMBOX_API_BASE_URL`.
- `../.dockerignore`: keeps the build context small. It must sit in the repo root.
- `helm/values.prod.yaml`, `helm/values.dev.yaml`, `helm/values.mini.yaml`: values for the existing chart.

## Build the image

Build from the repo root. The pnpm workspace needs the root lockfile and `packages/contracts`.

```
docker build -f deploy/Dockerfile -t simbox-web:local .
```

Run it locally to check (the API will not answer on `/api` unless something serves it):

```
docker run --rm -p 8080:8080 -e SIMBOX_API_BASE_URL=/api simbox-web:local
```

Then open http://localhost:8080. `http://localhost:8080/config.js` should show:

```
window.__SIMBOX_CONFIG__ = {"apiBaseUrl":"/api"};
```

Push it to the owner's registry under the tags the values files use.

## Which values file

| File                 | Use                  | Replicas | Image tag / pull        | nginx log level |
| -------------------- | -------------------- | -------- | ----------------------- | --------------- |
| `values.prod.yaml`   | production           | 3        | release tag, IfNotPresent | warn          |
| `values.dev.yaml`    | dev environment      | 2        | `dev`, Always           | info            |
| `values.mini.yaml`   | small single instance | 1       | `dev`, IfNotPresent     | info            |

Resources scale down the same way (prod has the most CPU and memory).

## What the owner must fill in

Every values file has a `TODO(owner)` comment:

1. `image.repository`: the registry and image name. Currently `TODO-registry/simbox-web`.
2. `image.tag` in `values.prod.yaml`: the release tag to promote (`0.1.0` is a placeholder).
3. `config.apiBaseUrl`: the URL the browser uses for the API. It is `/api` in all three files, which is same origin and what the code uses today. If the API is on another origin, put the full URL here. Then CORS and cookies must allow that origin.
4. Map the keys to the chart if they differ. The chart needs to:
   - set `SIMBOX_API_BASE_URL` from `config.apiBaseUrl`,
   - set `SIMBOX_LOG_LEVEL` from `config.logLevel`,
   - use `containerPort` (8080) for the Service and the probes, with `/healthz` as the liveness and readiness path.

## Runtime config

The API base is not baked into the JavaScript. At start, `40-runtime-config.sh` reads `SIMBOX_API_BASE_URL` and writes `/tmp/simbox/config.js`. nginx serves that file at `/config.js` with `Cache-Control: no-cache`. `index.html` already loads `/config.js` in its `<head>`, so nothing is injected into the HTML.

- The value is JSON-encoded. A `"` or a `\` in the URL is escaped, so the file stays valid JavaScript.
- Unset or empty means `/api`.
- A value with control characters (newline, tab, and similar) makes the script exit 1 with an error in the start-up log, and no config file is written. Fix the value. Whether the container then stops depends on the base image entrypoint (`set -e`); this was not checked by running Docker, so confirm it in the start-up log.
- The web app reads the global in `apps/web/src/api/http.ts`: `window.__SIMBOX_CONFIG__?.apiBaseUrl ?? '/api'`. `apps/web/public/config.js` is only a dev stub. The image removes the stub from `dist/`.

A cross-origin API therefore needs only the value change above. The web code already reads it. CORS and cookies on the API side must still allow that origin.

## Read-only root filesystem and non-root (owner decision, not done here)

The image runs nginx as root: the master process starts as root, and workers run as the `nginx` user. It will not run under `runAsNonRoot` or with a read-only root filesystem as built. This section lists every path nginx or its entrypoint writes, so you can choose between the two options below.

| Path | Written by | What for | If the rootfs is read-only |
| ---- | ---------- | -------- | -------------------------- |
| `/tmp/simbox/config.js` | `40-runtime-config.sh`, at start | the file served at `/config.js` | emptyDir at `/tmp/simbox` |
| `/etc/nginx/conf.d/` | `20-envsubst-on-templates.sh` renders `default.conf` here. `10-listen-on-ipv6-by-default.sh` edits it in place | the server block nginx loads | emptyDir at `/etc/nginx/conf.d` (the rendering scripts then fill it at start) |
| `/var/cache/nginx/` | nginx master, at start | client body, proxy and fastcgi temp directories | emptyDir at `/var/cache/nginx` |
| pid file: `/var/run/nginx.pid` (`/run/nginx.pid` on alpine) | nginx master | pid file, set by `pid` in the stock `/etc/nginx/nginx.conf` | emptyDir at `/run` (the target of `/var/run` on alpine) |
| `/var/log/nginx/*.log` | nginx | error and access logs | none needed: the official image symlinks these to stderr and stdout |
| `/etc/nginx/nginx.conf` | `30-tune-worker-processes.sh`, only if `NGINX_ENTRYPOINT_WORKER_PROCESSES_AUTOTUNE` is set | worker count | keep that variable unset, or mount the file read-only |

`/usr/share/nginx/html` is read only, not written, by this image. An emptyDir is not needed there.

Verify the pid and `/var/run` paths against the pinned base image before you rely on them. The base image is `nginx:1.27-alpine` by default:

```
docker run --rm --entrypoint sh nginx:1.27-alpine -c 'ls -l /var/run; grep -n "pid\|user" /etc/nginx/nginx.conf'
```

Two options for the owner:

1. Keep this image as is, and mount the emptyDirs above. nginx stays root in the master process, so the chart must allow root in the pod. Read-only rootfs is still possible.
2. Use `nginxinc/nginx-unprivileged` as the base image instead. It listens on 8080 and runs as a non-root UID, and it keeps its pid and temp files under `/tmp`. The base image is not switched in this repo. Check its README for the current writable paths and entrypoint behaviour before switching. `40-runtime-config.sh` only writes under `/tmp`, so it should work there too. The `conf.d` rendering path must be checked separately.

## Line endings

`40-runtime-config.sh` must have LF line endings. A CRLF copy fails in the image with `/bin/sh^M: not found`. This repo has `core.autocrlf=true`, so check out with LF for `deploy/nginx/*.sh`, or add an `eol=lf` rule in `.gitattributes`.
