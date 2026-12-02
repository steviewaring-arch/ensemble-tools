# -*- coding: utf-8 -*-
"""A component styled in one tool has to be on purpose, and written down.

The house is `shared/house.css`. Anything a tool styles that the house doesn't is
that tool's own - sometimes rightly (Tutti's halftone dials are no business of
Segue's), sometimes only because it was built twice and never moved.

`shared/one-tool.md` lists them all with a reason each. This check compares that
list with what the stylesheets actually say:

  - styled in one tool and not on the list  -> FAIL. Either it belongs in the house
    or it gets a line in that file saying why it doesn't.
  - on the list but no longer styled anywhere -> FAIL. The line goes.

Why it exists: Segue 1.4 shipped on 1 Dec and added 15 one-tool components on its
own, and nothing noticed. The list is the backlog and it should only ever shrink.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'ui', 'kit'))
import make

LIST = os.path.join(ROOT, 'shared', 'one-tool.md')


def declared():
    """{tool: {class: reason}} from the markdown tables."""
    out, tool = {}, None
    for line in open(LIST, encoding='utf-8'):
        h = re.match(r'##\s+(\w+)', line)
        if h:
            tool = h.group(1)
            out[tool] = {}
            continue
        row = re.match(r'\|\s*`\.([\w-]+)`\s*\|\s*(.*?)\s*\|', line)
        if row and tool:
            out[tool][row.group(1)] = row.group(2)
    return out


def main():
    house = set()
    for p in make.CSS:
        house |= make.classes_in(p)
    said = declared()
    bad = []
    for tool, cssp in sorted(make.TOOLS.items()):
        actual = make.classes_in(cssp) - house
        mine = said.get(tool, {})
        for c in sorted(actual - set(mine)):
            bad.append(f'{tool}: .{c} is styled only in {tool} and is not in one-tool.md '
                       f'- move it into the house, or write down why it stays')
        for c in sorted(set(mine) - actual):
            bad.append(f'{tool}: .{c} is listed in one-tool.md but {tool} no longer '
                       f'styles it - drop the line')
    for line in bad:
        print('  ' + line)
    total = sum(len(v) for v in said.values())
    todo = sum(1 for v in said.values() for r in v.values() if 'not yet' in r.lower())
    print(f'\n{total} components belong to one tool; {todo} of them nobody has '
          f'decided about yet.')
    print(f'{"FAIL" if bad else "PASS"}: {len(bad)} undeclared or stale.')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
