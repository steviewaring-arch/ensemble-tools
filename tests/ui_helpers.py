"""Helpers for the UI system (October 2026): Export and Presets live in sheets –
Export grows out of the island, Presets out of its capsule bottom right – so a
control in one is shut away until its sheet opens. These open the right sheet
first, as a person would. Harmless on builds without sheets (0.8.1, 0.9)."""
import time

FIND = """([n,ex])=>{n=n.toLowerCase();const m=[...document.querySelectorAll('.sheet button')].find(b=>{
  const t=(b.getAttribute('aria-label')||b.textContent||'').trim().toLowerCase();return ex?t===n:t.includes(n);});
  if(m&&window.ensembleUI)ensembleUI.reveal(m);}"""

# A row of choices with no room left becomes the menu built beside it, and its buttons
# stop being shown (house: three rungs, no two-row grid). The option is still there to
# choose - through the menu, which is how a person chooses it now - and the button behind
# it still carries aria-pressed. So a test goes on naming the option it wants.
IN_MENU = """([n,ex])=>{n=n.toLowerCase();return [...document.querySelectorAll('.ctl.as-menu .seg button')]
  .some(b=>{const t=(b.getAttribute('aria-label')||b.textContent||'').trim().toLowerCase();return ex?t===n:t.includes(n);});}"""

PICK = """([n,ex])=>{n=n.toLowerCase();
  for(const c of document.querySelectorAll('.ctl.as-menu')){
    const m=c.querySelector(':scope>.seg-menu');if(!m)continue;
    const i=[...m.options].findIndex(o=>{const t=o.text.trim().toLowerCase();return ex?t===n:t.includes(n);});
    if(i<0)continue;
    m.selectedIndex=i;m.dispatchEvent(new Event('change',{bubbles:true}));return true;}
  return false;}"""


class _Chosen:
    """A choice whose row has become a menu. click() picks it from the menu, as a person
    would; everything else reads off the button, which keeps its state either way."""

    def __init__(self, page, loc, name, exact):
        self._page, self._loc, self._name, self._exact = page, loc, name, exact

    def click(self, **kw):
        if not self._page.evaluate(PICK, [self._name, self._exact]):
            raise AssertionError(f'{self._name!r}: in a menu, but no option of that name')
        time.sleep(0.12)

    def __getattr__(self, k):
        return getattr(self._loc, k)


def btn(page, name, exact=False):
    """page.get_by_role('button', name=…), with its sheet opened if it's in one, and the
    menu picked instead where the row of choices has become one."""
    page.evaluate(FIND, [name, exact]); time.sleep(0.05)
    loc = page.get_by_role('button', name=name, exact=exact)
    if page.evaluate(IN_MENU, [name, exact]):
        return _Chosen(page, loc, name, exact)
    return loc

def reveal(loc):
    """Open the sheet a located control is in (any locator that counts hidden elements)."""
    if loc.count():
        loc.first.evaluate("e=>window.ensembleUI&&ensembleUI.reveal(e)"); time.sleep(0.05)
    return loc

def sheet(page, name):
    page.evaluate("n=>window.ensembleUI&&ensembleUI.open(n)", name); time.sleep(0.5)


def choose(scope, group, option, exact_group=False, exact=False):
    """Choose an option from a row of choices, at whatever rung the row is on: the button
    while the row is showing, the menu once the row has become one. Which rung a row is on
    follows from the width it is given, so a test says what it wants chosen and not how.

    The row carries role="group" and the menu role="combobox", both under the same name.
    A row that has become a menu is display:none, so it leaves the tree the roles are read
    from - which is exactly how we tell which rung we are on."""
    row = scope.get_by_role('group', name=group, exact=exact_group)
    if row.count():
        row.get_by_role('button', name=option, exact=exact).click()
        return
    menu = scope.get_by_role('combobox', name=group, exact=exact_group)
    if not menu.count():
        raise AssertionError(f'{group!r}: neither a row of choices nor a menu is showing')
    menu.first.select_option(label=option)
    time.sleep(0.12)


def chosen(scope, group, exact_group=False):
    """What is chosen in a row of choices, at whatever rung the row is on - a list, as
    reading the pressed buttons gave. A row that has become a menu is display:none, so its
    buttons have no innerText to read and its state has to come off the menu instead."""
    row = scope.get_by_role('group', name=group, exact=exact_group)
    if row.count():
        return row.locator('button[aria-pressed=true]').all_inner_texts()
    menu = scope.get_by_role('combobox', name=group, exact=exact_group)
    if not menu.count():
        return []
    return menu.first.evaluate('m=>{const o=m.options[m.selectedIndex];return o?[o.text.trim()]:[];}')
