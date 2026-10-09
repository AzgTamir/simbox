"""Opening, editing and checking a single item through its details panel."""
from behave import step, then, when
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


@then('"{item}" is at "{where}"')
def item_is_at(context, item, where):
    open_item(context, item)
    expect(context.app.drawer.field("Where")).to_contain_text(where)


@when('I edit "{item}"')
def edit_item(context, item):
    open_item(context, item)
    context.app.drawer.click("Edit")


@when('I add the new tag "{tag}"')
def add_new_tag(context, tag):
    dialog = context.app.dialog
    dialog.add_new_tag(tag)
    expect(dialog.tag_checkbox(tag)).to_be_checked()


@when('I set the project to "{project}"')
def set_project(context, project):
    context.app.dialog.choose("Project", project)


@when("I save")
def save(context):
    context.app.dialog.submit("Save")


@then('"{item}" has the tag "{tag}"')
def has_tag(context, item, tag):
    drawer = context.app.drawer
    expect(drawer.title).to_have_text(item)
    expect(drawer.field("Tags")).to_contain_text(tag)


@when("I take it out of its rack")
def take_out(context):
    context.app.drawer.click("Take out of rack")
