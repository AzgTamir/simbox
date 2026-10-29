"""Sites & racks: the rack elevations of the chosen room."""
from __future__ import annotations

from playwright.sync_api import Page

from support.pages.rack_view import RackView


class RacksPage:
    def __init__(self, page: Page):
        self.page = page

    def rack(self, name: str) -> RackView:
        return RackView(self.page, name)
