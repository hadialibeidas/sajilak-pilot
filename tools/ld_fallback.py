"""Replace CSS light-dark() with var() toggles so older Safari (iOS < 17.5) shows the right colours.

  light-dark(A, B)  ->  var(--ld-l, A) var(--ld-d, B)

In light mode --ld-l is `initial` (so A is used) and --ld-d is empty; in dark mode it is the reverse.
Every rule keeps its own selector and order, so the cascade is exactly the same as in app.css.
(The earlier version added extra rules with stronger selectors, which could beat later rules.)
Usage: python3 ld_fallback.py in.css out.css"""
import sys
import tinycss2
from tinycss2 import ast

TOGGLES = (':root{--ld-l:initial;--ld-d: }\n'
           '@media (prefers-color-scheme:dark){:root{--ld-l: ;--ld-d:initial}}\n'
           ':root[data-theme=light]{--ld-l:initial;--ld-d: }\n'
           ':root[data-theme=dark]{--ld-l: ;--ld-d:initial}\n')
count = 0

def conv(tokens):
    global count
    out = []
    for t in tokens:
        kids = t.arguments if isinstance(t, ast.FunctionBlock) else getattr(t, 'content', None)
        if isinstance(t, ast.FunctionBlock) and t.lower_name == 'light-dark':
            parts = [[]]
            for a in kids:
                if isinstance(a, ast.LiteralToken) and a.value == ',': parts.append([])
                else: parts[-1].append(a)
            if len(parts) != 2: raise ValueError('light-dark needs 2 values')
            count += 1
            out.append(f'var(--ld-l,{conv(parts[0]).strip()}) var(--ld-d,{conv(parts[1]).strip()})')
        elif isinstance(t, ast.FunctionBlock): out.append(f'{t.name}({conv(kids)})')
        elif isinstance(t, ast.CurlyBracketsBlock): out.append('{' + conv(kids) + '}')
        elif isinstance(t, ast.ParenthesesBlock): out.append('(' + conv(kids) + ')')
        elif isinstance(t, ast.SquareBracketsBlock): out.append('[' + conv(kids) + ']')
        else: out.append(t.serialize())
    return ''.join(out)

src = open(sys.argv[1], encoding='utf-8').read()
res = TOGGLES + conv(tinycss2.parse_component_value_list(src))
if 'light-dark(' in res: raise SystemExit('some light-dark() values were not converted')
open(sys.argv[2], 'w', encoding='utf-8', newline='\n').write(res)
print('light-dark() values converted:', count)
