from behave import then, when
from playwright.sync_api import expect


@then("the floating devices include")
def floating_include(context):
    names = context.app.floating.device_names()
    missing = [row["name"] for row in context.table if row["name"] not in names]
    assert not missing, f"not on the Floating devices page: {missing} (page shows {names})"


@when('I put "{item}" in a rack')
def put_in_rack(context, item):
    context.app.floating.put_in_rack(item)


@then('the tray holds "{item}"')
def tray_holds(context, item):
    expect(context.app.racks.tray_item).to_contain_text(item)


@when('I drag the tray device to U{low_u:d} in rack "{rack}"')
def drag_tray(context, low_u, rack):
    context.app.racks.drag_tray_item(rack, low_u)


@then('"{item}" is not floating any more')
def not_floating(context, item):
    app = context.app
    app.shell.go_to("Floating devices")
    expect(app.floating.table).to_be_visible()
    assert item not in app.floating.device_names(), f"{item} is still floating"
