#!/usr/bin/env python3
"""In bang ham, chat lieu, hang cua thu vien (ca DU_AN/thuvien) de viet canh.py ma khong phai doc ma nguon.
Dung:  api.py [DU_AN] [ten_mo_dun ...]   (khong ten: tat ca). Doc bang ast, khong chay ma."""
import ast, sys
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
a = sys.argv[1:]; P = Path(a.pop(0)).resolve() if a and Path(a[0]).is_dir() else None
files = [SK / 'engine/lib.py', *sorted((SK / 'thuvien').glob('*.py')), *(sorted((P / 'thuvien').glob('*.py')) if P else [])]
def ham(f):
    d = (ast.get_docstring(f) or '').strip().split('\n')[0]
    return f'{f.name}({ast.unparse(f.args)})' + (f'  # {d[:90]}' if d else '')
for f in files:
    if a and f.stem not in a: continue
    T = ast.parse(f.read_text(encoding='utf-8')); fn = []; hang = []
    for n in T.body:
        if isinstance(n, ast.FunctionDef) and not n.name.startswith('_'): fn.append(ham(n))
        elif isinstance(n, ast.ClassDef): fn += [f'{n.name}.{ham(m)}' for m in n.body if isinstance(m, ast.FunctionDef) and not m.name.startswith('_')]
        elif isinstance(n, ast.Assign): hang += [t.id for t in n.targets if isinstance(t, ast.Name) and t.id.isupper() and not t.id.startswith('_')]
    mats = [c.args[0].value for c in ast.walk(T) if isinstance(c, ast.Call) and getattr(c.func, 'id', '') == 'mat' and c.args and isinstance(c.args[0], ast.Constant)]
    print(f'## {f.stem}' + (' (du an)' if P and P in f.parents else ''))
    for x in fn: print(x)
    if hang: print('hang:', ' '.join(hang))
    if mats: print('chat lieu:', ' '.join(dict.fromkeys(map(str, mats))))
