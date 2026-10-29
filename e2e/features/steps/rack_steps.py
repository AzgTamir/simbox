import re

from behave import then, when

SINGLE_NAME = re.compile(r"[\w.-]+")  # item names have no spaces; "Dell PowerEdge R650" does


@then('rack "{rack}" shows item names only')
def names_only(context, rack):
    texts = context.app.racks.rack(rack).item_texts()
    assert texts, f"rack {rack} shows no items"
    extra = [t for t in texts if not SINGLE_NAME.fullmatch(t)]
    assert not extra, f"items show more than a name: {extra}"


@when('I click "{item}" in rack "{rack}"')
def click_item(context, item, rack):
    context.app.racks.rack(rack).item(item).click()
