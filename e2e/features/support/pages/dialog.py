"""Any open form dialog (edit, move, create)."""
from __future__ import annotations

from playwright.sync_api import Locator, Page


class Dialog:
    def __init__(self, page: Page):
        self.root = page.get_by_role("dialog")
        self.error = self.root.get_by_role("alert")

    def add_new_tag(self, name: str) -> None:
        self.root.get_by_label("New tag name").fill(name)
        self.root.get_by_role("button", name="Add tag").click()

    def tag_checkbox(self, name: str) -> Locator:
        return self.root.get_by_role("checkbox", name=name)

    def choose(self, label: str, option: str) -> None:
        self.root.get_by_role("combobox", name=label, exact=True).select_option(label=option)

    def submit(self, button: str) -> None:
        self.root.get_by_role("button", name=button, exact=True).click()

    def open_error_details(self) -> None:
        self.error.get_by_text("Details for support").click()
