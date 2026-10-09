"""Settings for a test run, read from environment variables.

The same features run against the prototype and the real SimBox web:
only SIMBOX_BASE_URL (and the sign-in details) change."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlparse

E2E_ROOT = Path(__file__).resolve().parents[2]
REPO_ROOT = E2E_ROOT.parent
PROTOTYPE_URL = "http://simbox.test/simbox.html"


def _origin(url: str) -> str:
    parts = urlparse(url)
    return f"{parts.scheme}://{parts.netloc}"


def _flag(name: str, default: bool) -> bool:
    value = os.environ.get(name)
    return default if value is None else value.strip().lower() in ("1", "true", "yes")


@dataclass(frozen=True)
class Settings:
    base_url: str
    prototype_dir: Path
    username: str
    password: str
    headless: bool
    browser_channel: str | None
    slow_mo_ms: int
    timeout_ms: int
    report_dir: Path

    api_url: str

    @property
    def uses_prototype(self) -> bool:
        return self.base_url == PROTOTYPE_URL

    @property
    def reset_url(self) -> str:
        return f"{self.api_url.rstrip('/')}/api/test/reset"

    @classmethod
    def from_env(cls) -> Settings:
        base_url = os.environ.get("SIMBOX_BASE_URL", PROTOTYPE_URL)
        return cls(
            base_url=base_url,
            api_url=os.environ.get("SIMBOX_API_URL", _origin(base_url)),
            prototype_dir=Path(os.environ.get("SIMBOX_PROTOTYPE_DIR", REPO_ROOT / "prototype")),
            username=os.environ.get("SIMBOX_USER", "noa.s"),
            password=os.environ.get("SIMBOX_PASSWORD", "prototype-accepts-any"),
            headless=_flag("SIMBOX_HEADLESS", True),
            browser_channel=os.environ.get("SIMBOX_BROWSER_CHANNEL") or None,
            slow_mo_ms=int(os.environ.get("SIMBOX_SLOW_MO_MS", "0")),
            timeout_ms=int(os.environ.get("SIMBOX_TIMEOUT_MS", "5000")),
            report_dir=E2E_ROOT / "reports",
        )

    def launch_options(self) -> dict:
        options = {"headless": self.headless, "slow_mo": self.slow_mo_ms}
        if self.browser_channel:
            options["channel"] = self.browser_channel  # e.g. "chrome" to use the installed Google Chrome
        return options
