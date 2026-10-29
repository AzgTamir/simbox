from behave import then


@then("the floating devices include")
def floating_include(context):
    names = context.app.floating.device_names()
    missing = [row["name"] for row in context.table if row["name"] not in names]
    assert not missing, f"not on the Floating devices page: {missing} (page shows {names})"
