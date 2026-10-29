from __future__ import annotations

from playwright.sync_api import Page, expect


class FloatingPage:
    def __init__(self, page: Page):
        self.table = page.locator("#work table")

    def device_names(self) -> list[str]:
        cells = self.table.locator("tbody tr td:first-child")
        expect(cells.first).to_be_visible()  # the real app loads the list first
        return [t.strip() for t in cells.all_inner_texts()]
