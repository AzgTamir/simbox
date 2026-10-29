from behave import step, then, when
from playwright.sync_api import expect


@step('the next API call fails with "{failure}"')
def next_call_fails(context, failure):
    context.app.failures.fail_next_call(failure)


@then('I see the error page "{title}"')
def sees_error_page(context, title):
    expect(context.app.error_panel.title).to_have_text(title)


@when("I try again")
def try_again(context):
    context.app.error_panel.try_again()
