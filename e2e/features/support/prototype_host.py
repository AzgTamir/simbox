"""Serves the prototype folder at http://simbox.test/ from inside the browser. No web server runs.

The artifact host wraps the page in <!doctype html>; this does the same so layout matches."""
from __future__ import annotations

import mimetypes
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, Route

HOST = "simbox.test"
OFFLINE_HOSTS = ("fonts.googleapis.com", "fonts.gstatic.com")  # fonts aren't needed for tests
DOC_WRAPPER = b'<!doctype html>\n<meta charset="utf-8">\n'


class PrototypeHost:
    def __init__(self, root: Path):
        self.root = root.resolve()
        if not (self.root / "simbox.html").is_file():
            raise FileNotFoundError(f"No simbox.html in {self.root}. Set SIMBOX_PROTOTYPE_DIR.")

    def attach(self, page: Page) -> None:
        page.route(f"http://{HOST}/**", self._serve)
        for host in OFFLINE_HOSTS:
            page.route(f"https://{host}/**", lambda route: route.abort())

    def _serve(self, route: Route) -> None:
        name = urlparse(route.request.url).path.lstrip("/") or "simbox.html"
        file = (self.root / name).resolve()
        if self.root not in file.parents or not file.is_file():
            route.fulfill(status=404, body="Not found")
            return
        body = file.read_bytes()
        if file.suffix == ".html":
            body = DOC_WRAPPER + body
        content_type = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        route.fulfill(status=200, body=body, content_type=content_type)
