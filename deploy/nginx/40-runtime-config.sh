#!/bin/sh
# Writes the runtime config file that nginx serves at /config.js.
#
# Runs from /docker-entrypoint.d/ in the official nginx image, before nginx starts.
# The script must be executable (the Dockerfile sets 0755).
#
# SIMBOX_API_BASE_URL is JSON-encoded (backslash and double quote are escaped), so it cannot
# break out of the JavaScript string. Control characters are rejected and the container
# fails to start, rather than serving broken JavaScript. Unset or empty means "/api".
#
# The file is written to /tmp/simbox, not to the web root, so the rootfs can be read-only
# with an emptyDir at /tmp/simbox. See deploy/README.md.
set -eu

OUT_DIR=/tmp/simbox
OUT="$OUT_DIR/config.js"

value="${SIMBOX_API_BASE_URL:-}"
if [ -z "$value" ]; then
    value="/api"
fi

if [ "$(printf '%s' "$value" | tr -d '[:cntrl:]')" != "$value" ]; then
    echo "simbox: SIMBOX_API_BASE_URL contains control characters; refusing to write $OUT" >&2
    exit 1
fi

escaped=$(printf '%s' "$value" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')

mkdir -p "$OUT_DIR"
tmp="$OUT.tmp.$$"
printf 'window.__SIMBOX_CONFIG__ = {"apiBaseUrl":"%s"};\n' "$escaped" > "$tmp"
mv -f "$tmp" "$OUT"
echo "simbox: wrote $OUT"
