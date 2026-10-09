"""Evidence for failed steps."""
from __future__ import annotations

import re
from pathlib import Path

from playwright.sync_api import Page


def save_failure_screenshot(page: Page, report_dir: Path, scenario_name: str) -> Path:
    report_dir.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", scenario_name.lower()).strip("-")[:80]
    path = report_dir / f"{slug}.png"
    page.screenshot(path=str(path), full_page=True)
    return path
