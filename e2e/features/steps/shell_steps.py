from behave import step, then, when
from playwright.sync_api import expect

from support.pages.shell import ROLE_NAMES


@step('I go to "{page}"')
def go_to(context, page):
    context.app.shell.go_to(page)


@then('I see the page "{title}"')
def sees_page(context, title):
    expect(context.app.shell.heading).to_have_text(title)


@when("I collapse the side menu")
def collapse_menu(context):
    if not context.app.shell.is_menu_collapsed():
        context.app.shell.menu_toggle.click()


@when("I expand the side menu")
def expand_menu(context):
    if context.app.shell.is_menu_collapsed():
        context.app.shell.menu_toggle.click()


@then("the side menu shows icons only")
def menu_icons_only(context):
    shell = context.app.shell
    assert shell.is_menu_collapsed(), "the menu says it is expanded"
    expect(shell.menu_labels.first).to_be_hidden()


@then("the side menu shows labels")
def menu_labels(context):
    expect(context.app.shell.menu_labels.first).to_be_visible()


@when("I scroll the page to the bottom")
def scroll_to_bottom(context):
    context.app.shell.scroll_workspace_to_bottom()


@then("the side menu is still in view")
def menu_in_view(context):
    expect(context.app.shell.menu_item("Dashboard")).to_be_in_viewport()


@then("the top bar shows my name")
def top_bar_name(context):
    expect(context.app.shell.top_bar).to_contain_text(context.app.settings.username)


@then("the top bar shows no roles")
def top_bar_no_roles(context):
    found = context.app.shell.roles_in_top_bar()
    assert not found, f"top bar shows roles: {found}"


@then("the screen names no roles")
def screen_no_roles(context):
    shell = context.app.shell
    expect(shell.heading).to_be_visible()
    found = sorted(set(ROLE_NAMES.findall(shell.visible_text())))
    assert not found, f"role names on screen: {found}"
