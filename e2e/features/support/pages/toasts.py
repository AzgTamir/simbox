"""Short messages at the bottom of the screen. Red ones are errors."""
from __future__ import annotations

from playwright.sync_api import Locator, Page


class Toasts:
    def __init__(self, page: Page):
        self.root = page.locator("#toasts")
        self.messages = self.root.locator(".toast")
        self.errors = self.root.locator(".toast.bad")

    def latest(self) -> Locator:
        return self.messages.last

    def click_on_latest(self, button: str) -> None:
        self.latest().get_by_role("button", name=button).click()
