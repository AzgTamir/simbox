from behave import step, then, when
from playwright.sync_api import expect


@step('the next API call fails with "{failure}"')
def next_call_fails(context, failure):
    context.app.failures.fail_next_call(failure)


@then('the form shows the error "{text}"')
def form_error(context, text):
    expect(context.app.dialog.error).to_contain_text(text)


@then("the form is still open")
def form_open(context):
    expect(context.app.dialog.root).to_be_visible()


@when("I open the error details")
def open_details(context):
    context.app.dialog.open_error_details()


@then('the error details show "{text}"')
def details_show(context, text):
    expect(context.app.dialog.error.get_by_text(text, exact=True)).to_be_visible()


@then('I see the error "{text}"')
def sees_error_message(context, text):
    expect(context.app.toasts.errors.last).to_contain_text(text)


@then('I see the error page "{title}"')
def sees_error_page(context, title):
    expect(context.app.error_panel.title).to_have_text(title)


@when("I try again")
def try_again(context):
    context.app.error_panel.try_again()
