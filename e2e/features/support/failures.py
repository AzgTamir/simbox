"""Makes the next API call fail, so error screens can be tested.

Prototype: picks the failure in the Blueprint bar's "Next API call" menu.
Real app: answers the next SimBox API request with an ApiError through page.route (or drops it for
"no response"). Calls the shell makes on its own (who am I, capabilities, lookups, the menu's floating
count) are let through, so the failure hits the call the step is about. The features don't change."""
from __future__ import annotations

import re
from typing import Protocol
from urllib.parse import urlparse

from playwright.sync_api import Page, Route

from support.config import Settings

FAILURES = ("401", "403", "409", "500", "no response")

# Failure names used in the features → value in the prototype's menu
PROTOTYPE_OPTIONS = {"401": "401", "403": "403", "409": "409", "500": "500", "no response": "0"}

# Failure name → (status, code, message) as SimBox API's exception filter would answer. None = no response.
API_ERRORS = {
    "401": (401, "UNAUTHORIZED", "Your session ended. Sign in again."),
    "403": (403, "FORBIDDEN", "You can't do that here."),
    "409": (409, "VERSION_CONFLICT", "Someone changed this a moment ago. Refresh to get the latest, then try again."),
    "500": (500, "INTERNAL", "Something went wrong on our side. Nothing was saved."),
    "no response": None,
}

SHELL_CALLS = re.compile(r"^/api/(me|capabilities|reference|devices/floating)/?$")


class FailureInjector(Protocol):
    def fail_next_call(self, failure: str) -> None: ...


def _check(failure: str) -> None:
    if failure not in FAILURES:
        raise ValueError(f"Unknown failure {failure!r}. Use one of: {', '.join(FAILURES)}")


class BlueprintBarInjector:
    def __init__(self, page: Page):
        self._menu = page.get_by_label("Next API call")

    def fail_next_call(self, failure: str) -> None:
        _check(failure)
        self._menu.select_option(value=PROTOTYPE_OPTIONS[failure])


def _is_api_call(url: str) -> bool:
    return urlparse(url).path.startswith("/api/")


class RouteInjector:
    QUIET_MS = 300  # no API call in flight for this long = the screen has finished loading
    WAIT_MS = 5000

    def __init__(self, page: Page):
        self._page = page
        self._armed: str | None = None
        self._in_flight = 0
        page.on("request", lambda r: self._count(r, +1))
        page.on("requestfinished", lambda r: self._count(r, -1))
        page.on("requestfailed", lambda r: self._count(r, -1))
        page.route(_is_api_call, self._handle)

    def fail_next_call(self, failure: str) -> None:
        _check(failure)
        self._wait_until_quiet()  # so a call the screen is still making doesn't take the failure
        self._armed = failure

    def _count(self, request, delta: int) -> None:
        if _is_api_call(request.url):
            self._in_flight = max(0, self._in_flight + delta)

    def _wait_until_quiet(self) -> None:
        quiet = waited = 0
        while quiet < self.QUIET_MS and waited < self.WAIT_MS:
            self._page.wait_for_timeout(50)
            waited += 50
            quiet = quiet + 50 if self._in_flight == 0 else 0

    def _handle(self, route: Route) -> None:
        if self._armed is None or SHELL_CALLS.match(urlparse(route.request.url).path):
            route.continue_()
            return
        failure, self._armed = self._armed, None
        error = API_ERRORS[failure]
        if error is None:
            route.abort("connectionrefused")
            return
        status, code, message = error
        route.fulfill(
            status=status,
            headers={"X-Request-Id": "req_e2e_injected"},
            json={"status": status, "code": code, "message": message, "requestId": "req_e2e_injected"},
        )


def failure_injector(page: Page, settings: Settings) -> FailureInjector:
    return BlueprintBarInjector(page) if settings.uses_prototype else RouteInjector(page)
