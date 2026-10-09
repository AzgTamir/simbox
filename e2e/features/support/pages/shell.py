"""Top bar, side menu and the workspace around every page."""
from __future__ import annotations

import re

from playwright.sync_api import Locator, Page, expect

ROLE_NAMES = re.compile(r"\b(Viewer|Developer|Admin|SysAdmin)\b")


class Shell:
    def __init__(self, page: Page):
        self.page = page
        self.app = page.locator("#app")
        self.top_bar = page.locator("header.topbar")
        self.menu = page.get_by_role("navigation", name="SimBox")
        self.menu_toggle = page.get_by_role("button", name=re.compile(r"^(Collapse|Expand) menu$"))
        self.workspace = page.locator("#work")
        self.heading = self.workspace.locator("h1").first

    def wait_until_ready(self) -> None:
        expect(self.menu).to_be_visible()

    def go_to(self, name: str) -> None:
        self.menu_item(name).click()

    def menu_item(self, name: str) -> Locator:
        # Buttons in the prototype, links in the real app.
        return self.menu.get_by_role("link", name=name).or_(self.menu.get_by_role("button", name=name))

    @property
    def menu_labels(self) -> Locator:
        return self.menu.locator(".nav-label")

    def is_menu_collapsed(self) -> bool:
        return self.menu_toggle.get_attribute("aria-expanded") == "false"

    def scroll_workspace_to_bottom(self) -> None:
        # The real app loads the page first; wait until there is something to scroll.
        self.page.wait_for_function("(w => w && w.scrollHeight > w.clientHeight)(document.querySelector('#work'))")
        box = self.workspace.bounding_box()
        self.page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        self.page.mouse.wheel(0, 20000)
        self.page.wait_for_function("document.querySelector('#work').scrollTop > 0")

    def sign_out(self) -> None:
        self.top_bar.get_by_role("button", name="Sign out").click()

    def roles_in_top_bar(self) -> list[str]:
        return ROLE_NAMES.findall(self.top_bar.inner_text())

    def visible_text(self) -> str:
        return self.app.inner_text()
