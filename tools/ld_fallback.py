"""Add fallbacks for CSS light-dark() so older Safari (iOS < 17.5) shows the right colours.
After every rule that uses light-dark(), insert:
  @supports not (color: light-dark(#000, #fff)) {
    <same selector> { prop: <light value> }
    <dark selectors> { prop: <dark value> }
    @media (prefers-color-scheme: dark) { <system-dark selectors> { prop: <dark value> } }
  }
Usage: python3 ld_fallback.py in.css out.css"""
import sys, re
import tinycss2
from tinycss2 import ast

SUP = '@supports not (color: light-dark(#000, #fff))'

def has_ld(tokens):
    for t in tokens:
        if isinstance(t, ast.FunctionBlock):
            if t.lower_name == 'light-dark' or has_ld(t.arguments):
                return True
        elif hasattr(t, 'content') and isinstance(getattr(t, 'content', None), list):
            if has_ld(t.content): return True
    return False

def split_args(args):
    parts, cur, = [], []
    for t in args:
        if isinstance(t, ast.LiteralToken) and t.value == ',':
            parts.append(cur); cur = []
        else:
            cur.append(t)
    parts.append(cur)
    return parts

def pick(tokens, which):
    out = []
    for t in tokens:
        if isinstance(t, ast.FunctionBlock) and t.lower_name == 'light-dark':
            a = split_args(t.arguments)
            if len(a) != 2: raise ValueError('light-dark needs 2 args')
            out.append(tinycss2.serialize(pick(a[which], which)).strip())
        elif isinstance(t, ast.FunctionBlock):
            out.append(f"{t.name}({tinycss2.serialize(pick(t.arguments, which))})")
        else:
            out.append(tinycss2.serialize([t]))
    # returns list of strings → re-tokenise for nesting
    return tinycss2.parse_component_value_list(''.join(out))

def val(tokens, which):
    return tinycss2.serialize(pick(tokens, which)).strip()

def head_rest(sel):
    sel = sel.strip()
    m = re.match(r'^((?::root|html)(?:\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?)*)(.*)$', sel, re.S)
    if m: return m.group(1), m.group(2)
    return None, sel

def fallback(prelude, decls):
    sels, depth, cur = [], 0, ''
    for ch in tinycss2.serialize(prelude):
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == ',' and depth == 0: sels.append(cur.strip()); cur = ''
        else: cur += ch
    sels.append(cur.strip())
    # note: selectors containing commas inside :is()/:not() would break this split; checked below
    light, dark = [], []
    for d in decls:
        imp = ' !important' if d.important else ''
        light.append(f"{d.name}:{val(d.value, 0)}{imp}")
        dark.append(f"{d.name}:{val(d.value, 1)}{imp}")
    L, Dsel, Dsys, forced_dark, forced_light = [], [], [], [], []
    for s in sels:
        h, rest = head_rest(s)
        if h is not None and '[data-theme=dark]' in h: forced_dark.append(s); continue
        if h is not None and '[data-theme=light]' in h: forced_light.append(s); continue
        L.append(s)
        if h is not None:
            Dsel.append(h + '[data-theme=dark]' + rest); Dsys.append(h + ':not([data-theme=light])' + rest)
        else:
            Dsel.append(':root[data-theme=dark] ' + s); Dsys.append(':root:not([data-theme=light]) ' + s)
    out = []
    lb, db = ';'.join(light), ';'.join(dark)
    if L + forced_light: out.append(f"{','.join(L + forced_light)}{{{lb}}}")
    if forced_dark: out.append(f"{','.join(forced_dark)}{{{db}}}")
    if Dsel: out.append(f"{','.join(Dsel)}{{{db}}}")
    if Dsys: out.append(f"@media (prefers-color-scheme: dark){{{','.join(Dsys)}{{{db}}}}}")
    return f"{SUP}{{{''.join(out)}}}"

def process(rules):
    out = []
    count = 0
    for r in rules:
        if r.type == 'qualified-rule':
            txt = tinycss2.serialize([r])
            out.append(txt)
            decls = [d for d in tinycss2.parse_declaration_list(r.content, skip_comments=True, skip_whitespace=True) if d.type == 'declaration' and has_ld(d.value)]
            if decls:
                pre = tinycss2.serialize(r.prelude)
                out.append(fallback(r.prelude, decls)); count += 1
        elif r.type == 'at-rule' and r.content is not None and r.lower_at_keyword in ('media', 'supports', 'container', 'layer'):
            inner, c = process(tinycss2.parse_rule_list(r.content, skip_comments=False, skip_whitespace=False))
            count += c
            out.append(f"@{r.at_keyword}{tinycss2.serialize(r.prelude)}{{{inner}}}")
        else:
            out.append(tinycss2.serialize([r]))
    return ''.join(out), count

src = open(sys.argv[1], encoding='utf-8').read()
rules = tinycss2.parse_stylesheet(src, skip_comments=False, skip_whitespace=False)
res, n = process(rules)
open(sys.argv[2], 'w', encoding='utf-8').write(res)
print('rules with fallbacks:', n)
