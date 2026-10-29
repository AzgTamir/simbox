"""Opening and checking a single item through its details panel."""
from behave import step, then
from playwright.sync_api import expect


@step('I open "{item}"')
def open_item(context, item):
    app = context.app
    app.shell.go_to("Search")
    app.search.open_item(item)
    expect(app.drawer.title).to_have_text(item)


@then('the details show the hardware model "{model}"')
def shows_model(context, model):
    expect(context.app.drawer.field("Hardware model")).to_have_text(model)


@then('the details show it is at "{where}"')
def details_show_where(context, where):
    expect(context.app.drawer.field("Where")).to_contain_text(where)

