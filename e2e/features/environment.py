"""Behave hooks: one browser for the run, a fresh browser context (cookies, storage, demo data) per scenario."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # lets hooks and steps import `support`

from playwright.sync_api import sync_playwright  # noqa: E402

from support.app import SimBoxApp  # noqa: E402
from support.config import Settings  # noqa: E402
from support.demo_reset import reset_demo_data  # noqa: E402
from support.prototype_host import PrototypeHost  # noqa: E402
from support.reports import save_failure_screenshot  # noqa: E402


def before_all(context):
    context.settings = Settings.from_env()
    context.playwright = sync_playwright().start()
    context.browser = context.playwright.chromium.launch(**context.settings.launch_options())


def before_scenario(context, scenario):
    settings = context.settings
    context.browser_context = context.browser.new_context(viewport={"width": 1440, "height": 1000})
    page = context.browser_context.new_page()
    page.set_default_timeout(settings.timeout_ms)
    if settings.uses_prototype:
        PrototypeHost(settings.prototype_dir).attach(page)
    else:
        reset_demo_data(settings)
    context.app = SimBoxApp(page, settings)


def after_step(context, step):
    if step.status == "failed":
        save_failure_screenshot(context.app.page, context.settings.report_dir, context.scenario.name)


def after_scenario(context, scenario):
    context.browser_context.close()


def after_all(context):
    context.browser.close()
    context.playwright.stop()
