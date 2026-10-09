"""Shown in place of a page that couldn't load."""
from __future__ import annotations

from playwright.sync_api import Page


class ErrorPanel:
    def __init__(self, page: Page):
        self.root = page.locator("#work").get_by_role("alert")
        self.title = self.root.locator("h1")

    def try_again(self) -> None:
        self.root.get_by_role("button", name="Try again").click()
