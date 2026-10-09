"""The details panel that opens on the right when you click an item."""
from __future__ import annotations

from playwright.sync_api import Locator, Page


class Drawer:
    def __init__(self, page: Page):
        self.page = page
        self.root = page.locator("#drawer")
        self.title = self.root.locator("h2")

    def field(self, label: str) -> Locator:
        row = self.root.locator(".meta > div").filter(has=self.page.locator("dt", has_text=label))
        return row.locator("dd")

    def click(self, action: str) -> None:
        self.root.get_by_role("button", name=action, exact=True).click()
