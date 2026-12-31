# Fixes to the shared scene engine: (old, new). Used by mk.py, and by engfix_all.py for the other lessons
FIX=[
# flames flicker, but the light they throw stays steady
("F.l.intensity = F.base * F.k.value * (.86 + vn(now * 7, F.seed) * .32)","F.l.intensity = F.base * F.k.value * (.985 + vn(now * 1.6, F.seed) * .03)"),
# a change of place inside a stop also moves the picture at once, under the fade
("cutNow = true; skyJump = true; curtain(); }","cutNow = true; skyJump = true; curtain(); aim(true); cam.updateMatrixWorld(); dome.position.copy(cam.position); }"),
]
LEND_OLD="c.sort((a, b) => b[0] - a[0]); lamps.forEach((l, i) => { const q = c[i]; if (!q) { l.intensity = 0; return; }"
LEND_NEW="for (const q of c) if (lamps.some(l => l.own === q[1])) q[0] *= 1.3; c.sort((a, b) => b[0] - a[0]); const top = c.slice(0, lamps.length), fd = cutNow || skyJump ? 9 : .05; /* a lamp keeps its flame, and fades out and in when it has to move to another one */ for (const l of lamps) { l.f = l.f || 0; if (l.own && !top.some(q => q[1] === l.own)) { l.f -= fd; if (l.f <= 0) { l.f = 0; l.own = null; } } } for (const q of top) if (!lamps.some(l => l.own === q[1])) { const l = lamps.find(e => !e.own); if (l) { l.own = q[1]; l.f = 0; } } lamps.forEach(l => { const q = top.find(e => e[1] === l.own); if (!q) { l.intensity = l.own ? (l.at || 0) * l.f : 0; return; } l.f = Math.min(1, l.f + fd);"
def lend(s):
    # each lamp's strength is multiplied by how far it has faded in
    i=s.index('function lend()');j=s.index('\n',i);L=s[i:j]
    assert L.count(LEND_OLD)==1
    L=L.replace(LEND_OLD,LEND_NEW)
    tail="f.g.localToWorld(l.position.set(0, f.h * .5, .7)); }"
    assert L.count(tail)==1,L[-400:]
    L=L.replace(tail,tail+" l.at = l.intensity; l.intensity *= l.f;")
    return s[:i]+L+s[j:]
PEO=("const cyc = 1.92 * A.H * A.s * Math.sin(A.o.child ? .5 : .44) * Math.max(.5, Math.min(1, w));","/* slow walking takes small steps, not big steps in slow motion */ if (w > .28 && A.sv > .04) w = Math.min(w, Math.max(.28, 1.4 * A.sv / (1.92 * A.H * A.s * Math.sin(A.o.child ? .5 : .44)))); const cyc = 1.92 * A.H * A.s * Math.sin(A.o.child ? .5 : .44) * Math.max(.26, Math.min(1, w));")
def people(s):
    a="const k = A.k, t = now + A.t, w = A.walk; {";assert s.count(a)==1 and s.count(PEO[0])==1
    return s.replace(a,"const k = A.k, t = now + A.t; let w = A.walk; {").replace(*PEO)

# the hands and forearms stay in front of the robe, so they never sink into the chest and seem to come loose from their sleeves
ARM=[("return { a: a.distanceTo(b),","return { s: a.clone(), a: a.distanceTo(b),"),
("// Arm: hand target in body space","const vF = new V(), chestZ = (A, x, y) => { const E = torso(A), f = clampN((y - E.y0) / (E.y1 - E.y0)) * (E.N - 1), j = Math.min(E.N - 2, Math.floor(f)), u = f - j, rx = E.T[j][0] * (1 - u) + E.T[j + 1][0] * u, rz = E.T[j][1] * (1 - u) + E.T[j + 1][1] * u, e = Math.abs(x) / rx, edge = (v, a, b) => { v = clampN((v - a) / (b - a)); return v * v * (3 - 2 * v); }; if (y < E.y0 || y > E.y1 || e >= .97) return -99; return E.cz + rz * Math.sqrt(1 - e * e) - rz * (1 - edge(.97 - e, 0, .25) * edge((E.y1 - y) / (E.y1 - E.y0), 0, .12) * edge((y - E.y0) / (E.y1 - E.y0), 0, .1)); };\n// Arm: hand target in body space"),
("v1.set(tg[0] * sg, tg[1], tg[2]).multiplyScalar(full); let d = v1.length(); const mx = full * .985;","v1.set(tg[0] * sg, tg[1], tg[2]).multiplyScalar(full); let d, dir, ca, an, el; const mx = full * .985; for (let pass = 0; pass < 3; pass++) { d = v1.length();"),
("const dir = v2.copy(v1).normalize(), ca = (L.a * L.a + d * d - L.b * L.b) / (2 * L.a * d), an = Math.acos","dir = v2.copy(v1).normalize(); ca = (L.a * L.a + d * d - L.b * L.b) / (2 * L.a * d); an = Math.acos"),
("const el = v4.copy(dir).multiplyScalar(Math.cos(an) * L.a).addScaledVector(v3, Math.sin(an) * L.a);","el = v4.copy(dir).multiplyScalar(Math.cos(an) * L.a).addScaledVector(v3, Math.sin(an) * L.a); let need = 0; if (tg[2] > .12 && !A.o.bundle && L.s && pass < 2) { const w = Math.min(1, (tg[2] - .12) / .16); for (const t of [.55, .78, 1.06]) { vF.copy(el).lerp(v1, t); need = Math.max(need, Math.min(full * .4, chestZ(A, vF.x + L.s.x, vF.y + L.s.y) + full * .05 - vF.z - L.s.z) / t * w); } } if (need < 1e-4) break; v1.z += need; }"),
]
def arms(s):
    for o,n in ARM:
        assert s.count(o)==1,(s.count(o),o[:60]);s=s.replace(o,n)
    return s

# fuller forearms and upper arms; the hands keep their size, and the wrist blends between them
FULL=("  if (opt.ear) { const s = C.h / 17,","  if (part === 'skin') { const kid = /boy|girl|baby/.test(char), B = q => C.bones[D.bones.indexOf(q)]; for (const [q, sg] of [['l', 1], ['r', -1]]) for (const [a, b, am] of [['upperarm_', 'lowerarm_', kid ? .08 : .2], ['lowerarm_', 'hand_', kid ? .1 : .3]]) { const A = B(a + q), Z = B(b + q), d = [0, 1, 2].map(k => Z[k] - A[k]), L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], id = D.bones.indexOf(a + q), id2 = D.bones.indexOf('hand_' + q); for (let i = 0; i < n; i++) { let w = 0, h = 0; for (let e = 0; e < 4; e++) { if (si[i * 4 + e] === id) w += sw[i * 4 + e] / 255; else if (si[i * 4 + e] === id2) h += sw[i * 4 + e] / 255; } if (w + h < .02 || w < .001) continue; const t = Math.max(0, Math.min(1, [0, 1, 2].reduce((v, k) => v + (p[i * 3 + k] - A[k]) * d[k], 0) / L2)), f = am * w * (a[0] === 'l' ? .55 + .45 * Math.sin(Math.min(1, t * 1.25 + .2) * 3.1416) : 1); for (let k = 0; k < 3; k++) p[i * 3 + k] += (p[i * 3 + k] - A[k] - d[k] * t) * f; } } }\n  if (opt.ear) { const s = C.h / 17,")
def full(s):
    assert s.count(FULL[0])==1;return s.replace(*FULL)
