import re

from behave import then, when
from playwright.sync_api import expect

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


@when('I drag "{item}" to U{low_u:d} in rack "{rack}"')
def drag_item(context, item, low_u, rack):
    context.app.racks.drag_item(item, rack, low_u)


@then('I see "{text}"')
def sees_message(context, text):
    expect(context.app.toasts.root).to_contain_text(text)
