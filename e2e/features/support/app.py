"""One object per scenario that hands steps the page objects they need."""
from __future__ import annotations

from functools import cached_property

from playwright.sync_api import Page

from support.config import Settings
from support.failures import FailureInjector, failure_injector
from support.pages.dialog import Dialog
from support.pages.drawer import Drawer
from support.pages.error_panel import ErrorPanel
from support.pages.floating_page import FloatingPage
from support.pages.login_page import LoginPage
from support.pages.racks_page import RacksPage
from support.pages.search_page import SearchPage
from support.pages.shell import Shell
from support.pages.toasts import Toasts


class SimBoxApp:
    def __init__(self, page: Page, settings: Settings):
        self.page = page
        self.settings = settings

    def open(self) -> None:
        self.page.goto(self.settings.base_url)

    def sign_in(self) -> None:
        self.open()
        self.login.sign_in(self.settings.username, self.settings.password)
        self.shell.wait_until_ready()

    @cached_property
    def login(self) -> LoginPage: return LoginPage(self.page)

    @cached_property
    def shell(self) -> Shell: return Shell(self.page)

    @cached_property
    def racks(self) -> RacksPage: return RacksPage(self.page)

    @cached_property
    def floating(self) -> FloatingPage: return FloatingPage(self.page)

    @cached_property
    def search(self) -> SearchPage: return SearchPage(self.page)

    @cached_property
    def drawer(self) -> Drawer: return Drawer(self.page)

    @cached_property
    def dialog(self) -> Dialog: return Dialog(self.page)

    @cached_property
    def toasts(self) -> Toasts: return Toasts(self.page)

    @cached_property
    def error_panel(self) -> ErrorPanel: return ErrorPanel(self.page)

    @cached_property
    def failures(self) -> FailureInjector: return failure_injector(self.page, self.settings)
