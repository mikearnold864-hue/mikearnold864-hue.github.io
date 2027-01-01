#!/usr/bin/env python3
"""Closes the gap down each side of a head cloth or veil, where the cloth dipped into the head and the ear showed through (Trixi, Jan 1 2027).
    python3 tools/follow-the-steps/kit/sidefit.py            every lesson
Each row of the cloth has 57 points. A point that sinks in between its neighbours is brought out level with them. Safe to run again."""
import glob,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../')
MARK="  if (/^(cloth|veil)$/.test(part)) sideFit("
OLD="  if (opt.ear) { const s = C.h / 17"
NEW=MARK+"p, n, C.h / 17, C.bones[D.bones.indexOf('head')][1]);\n"
FN="""// The sides of a head cloth hang straight past the ear: a point that sinks in between its neighbours comes out level with them
function sideFit(p, n, s, hy) { for (let r = 0; r + 57 <= n; r += 57) { const k = Math.min(1, Math.max(0, (p[r * 3 + 1] - hy + 1.2 * s) / (.6 * s))); if (k) for (const [a, b] of [[0, 28], [28, 56]]) { const X = []; for (let i = a; i <= b; i++) X.push(Math.abs(p[(r + i) * 3])); let m = 0; const L = X.map(v => m = Math.max(m, v)); m = 0; for (let i = b - a; i >= 0; i--) { m = Math.max(m, X[i]); const e = Math.min(L[i], m) - .03 * s; if (e > X[i]) p[(r + a + i) * 3] = (b === 28 ? 1 : -1) * (X[i] + (e - X[i]) * k); } } } }
"""
for f in sorted(glob.glob(R+'follow-the-steps-*test/people.js')+glob.glob(R+'follow-the-steps-test/people.js')):
    f=os.path.normpath(f);s=open(f,encoding='utf8').read()
    if MARK in s:print('has it',f);continue
    g='function geom(char, part, opt = {}) {\n'
    assert s.count(OLD)==1 and s.count(g)==1,f
    s=s.replace(OLD,NEW+OLD).replace(g,FN+g);open(f,'w',encoding='utf8').write(s);print('done',f)
