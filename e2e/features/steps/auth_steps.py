from behave import given, step, then, when
from playwright.sync_api import expect


@given("I am signed in")
def signed_in(context):
    context.app.sign_in()


@when("I open SimBox")
def open_simbox(context):
    context.app.open()


@when('I sign in as "{username}" with password "{password}"')
def sign_in_as(context, username, password):
    context.app.login.sign_in(username, password)


@step("I sign in")
def sign_in(context):
    app = context.app
    app.login.sign_in(app.settings.username, app.settings.password)
    app.shell.wait_until_ready()


@when("I sign out")
def sign_out(context):
    context.app.shell.sign_out()


@when("I reload SimBox")
def reload(context):
    """The prototype forgets the session on reload; the real app won't. Sign in again only if asked."""
    app = context.app
    app.page.reload()
    expect(app.login.submit.or_(app.shell.menu)).to_be_visible()
    if app.login.submit.is_visible():
        sign_in(context)


@then("I see the sign-in page")
def sees_sign_in(context):
    expect(context.app.login.submit).to_be_visible()


@then("I don't see the side menu")
def no_side_menu(context):
    expect(context.app.shell.menu).to_be_hidden()


@then('the sign-in page says "{text}"')
def sign_in_page_says(context, text):
    expect(context.app.login.root).to_contain_text(text)


@then('signing in fails with "{text}"')
def sign_in_fails(context, text):
    expect(context.app.login.error).to_contain_text(text)
