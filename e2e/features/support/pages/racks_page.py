"""Sites & racks: rack elevations, drag and drop, and the "Putting a device in a rack" tray."""
from __future__ import annotations

import re

from playwright.sync_api import Locator, Page

from support.pages.rack_view import RackView

GRAB_Y = 3  # grab items near their top edge
ACTIVATE_PX = 12  # a small first move, so pointer-based drag libraries start the drag


class RacksPage:
    def __init__(self, page: Page):
        self.page = page
        self.tray = page.get_by_role("region", name="Putting a device in a rack")
        self.tray_item = self.tray.locator(".carry-item")

    def rack(self, name: str) -> RackView:
        return RackView(self.page, name)

    def item_anywhere(self, name: str) -> Locator:
        return self.page.locator(".rack-body .item").filter(has_text=re.compile(rf"^\s*{re.escape(name)}\s*$"))

    def drag_item(self, name: str, rack_name: str, low_u: int) -> None:
        item = self.item_anywhere(name)
        target = self.rack(rack_name)
        height_u = round((item.bounding_box()["height"] + 2) / target.u_px())
        self._drag(item, target, low_u, height_u)

    def drag_tray_item(self, rack_name: str, low_u: int) -> None:
        height_u = int(re.search(r"(\d+)U", self.tray_item.inner_text()).group(1))
        self._drag(self.tray_item, self.rack(rack_name), low_u, height_u)

    def _drag(self, source: Locator, rack: RackView, low_u: int, height_u: int) -> None:
        """Pointer down near the source's top edge, move to the target U, release. Works for HTML5 and pointer drags."""
        source.scroll_into_view_if_needed()
        box = source.bounding_box()
        start_x, start_y = box["x"] + min(12, box["width"] / 2), box["y"] + GRAB_Y
        mouse = self.page.mouse
        mouse.move(start_x, start_y)
        mouse.down()
        mouse.move(start_x, start_y + ACTIVATE_PX, steps=3)
        end_x, end_y = rack.page_point_at(low_u, height_u)
        mouse.move(end_x - box["width"] / 2 + min(12, box["width"] / 2), end_y, steps=12)
        mouse.up()
