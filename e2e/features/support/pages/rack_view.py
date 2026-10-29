"""One rack elevation. U1 is at the bottom."""
from __future__ import annotations

import re

from playwright.sync_api import Locator, Page, expect


def exact(text: str) -> re.Pattern:
    return re.compile(rf"^\s*{re.escape(text)}\s*$")


class RackView:
    def __init__(self, page: Page, name: str):
        self.name = name
        self.root = page.locator("figure.rack").filter(has=page.locator(".rack-head b", has_text=exact(name)))
        self.body = self.root.locator(".rack-body")

    def item(self, name: str) -> Locator:
        return self.body.locator(".item").filter(has_text=exact(name))

    def item_texts(self) -> list[str]:
        items = self.body.locator(".item:not(.restricted)")
        expect(items.first).to_be_visible()  # the real app loads the rack first
        return [t.strip() for t in items.all_inner_texts()]
