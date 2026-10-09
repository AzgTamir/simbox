"""One rack elevation. U1 is at the bottom. The U size is read from the page, so any layout works."""
from __future__ import annotations

import re

from playwright.sync_api import Locator, Page, expect


def exact(text: str) -> re.Pattern:
    return re.compile(rf"^\s*{re.escape(text)}\s*$")


class RackView:
    def __init__(self, page: Page, name: str):
        self.name = name
        self.root = page.locator("figure.rack").filter(has=page.locator(".rack-head b", has_text=exact(name)))
        self.body = self.root.locator("[data-drop-rack]")

    def height_u(self) -> int:
        caption = self.root.locator(".rack-head span").inner_text()
        return int(re.match(r"\s*(\d+)U", caption).group(1))

    def u_px(self) -> float:
        return self.body.bounding_box()["height"] / self.height_u()

    def item(self, name: str) -> Locator:
        return self.body.locator(".item").filter(has_text=exact(name))

    def item_texts(self) -> list[str]:
        items = self.body.locator(".item:not(.restricted)")
        expect(items.first).to_be_visible()  # the real app loads the rack first
        return [t.strip() for t in items.all_inner_texts()]

    def page_point_at(self, low_u: int, height_u: int) -> tuple[float, float]:
        """Where the pointer goes so an item of height_u, grabbed near its top edge, lands with its bottom at low_u."""
        box = self.body.bounding_box()
        u_px = box["height"] / self.height_u()
        top_u = low_u + height_u - 1
        return box["x"] + box["width"] / 2, box["y"] + (self.height_u() - top_u) * u_px + u_px / 2
