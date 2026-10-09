from __future__ import annotations

from playwright.sync_api import Page


class SearchPage:
    def __init__(self, page: Page):
        self.box = page.get_by_role("searchbox", name="Search")
        self.results = page.locator("#results")

    def open_item(self, name: str) -> None:
        self.box.fill(name)
        self.results.get_by_role("button", name=name, exact=True).click()
