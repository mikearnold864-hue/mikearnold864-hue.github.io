# Shared fixes for the New Testament lessons (Mike's Lesson 4 notes): hands that really hold, no spinning, legs on the ground.
# patch(text) changes a lesson's world.js; it may be run twice without harm.
G=[
("const live = (a, dt) => { if (!a.ext)",
"""// What is held goes exactly where the hands are, and someone who touches another person steps close enough to reach
const hvA = new V(), touchAdj = (a, dt) => { a.adj = a.adj || new V(); if (cutNow) a.adj.set(0, 0, 0); if (!a.tch) a.adj.multiplyScalar(Math.exp(-5 * dt)); if (a.adj.lengthSq() > 1e-6) { a.g.position.x += a.adj.x; a.g.position.z += a.adj.z; a.g.updateMatrixWorld(); } }, settle = (a, dt) => { if (!a.pin) return; if (a.held && a.held.visible) { hvA.set(0, 0, 0); let n = 0; for (const h of [0, 1]) if (a.pin[h] && !(a.heldBy && a.heldBy !== h + 1)) { a.k['hand_' + (h ? 'r' : 'l')].updateWorldMatrix(true, false); hvA.add(hW1.setFromMatrixPosition(a.k['hand_' + (h ? 'r' : 'l')].matrixWorld).sub(a.pin[h].p)); n++; } if (n) { hvA.multiplyScalar((a.heldW === undefined ? 1 : a.heldW) / n); a.held.position.add(hvA); (a.hs = a.hs || new V()).copy(hvA); a.held.updateMatrixWorld(true); } } if (a.tch && !a.sit && !(a.kneel > .3)) { hvA.set(0, 0, 0); let n = 0; for (const h of [0, 1]) if (a.pin[h] && a.tch & (h + 1) && !(a.gl && a.gl[h].o)) { a.k['hand_' + (h ? 'r' : 'l')].updateWorldMatrix(true, false); hvA.add(hW1.copy(a.pin[h].p).sub(hW2.setFromMatrixPosition(a.k['hand_' + (h ? 'r' : 'l')].matrixWorld))); n++; } if (n) { hvA.multiplyScalar(1 / n).setY(0); if (hvA.length() > .012 && hvA.length() < 1.2) a.adj.addScaledVector(hvA, World.paused ? 0 : 1 - Math.exp(-5 * dt)); else if (hvA.length() < .012) a.adj.multiplyScalar(Math.exp(-1.6 * dt)); if (a.adj.length() > .5) a.adj.setLength(.5); } } };
// Where the sides of a thing are, so that the palms lie on it: measured once for each thing
const gripRay = new THREE.Raycaster(), gripOf = (o, w) => { if (o.gripW) return o.gripW; const ry = o.rotation.y, rx = o.rotation.x, rz = o.rotation.z, vis = o.visible; o.rotation.set(0, 0, 0); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new V()), h = b.max.y - b.min.y, y = c.y - h * .14, f = [1, -1].map(s => { gripRay.set(new V(c.x + s * 4, y, c.z), new V(-s, 0, 0)); const q = gripRay.intersectObject(o, true).find(e => e.object.visible !== false); return q ? Math.abs(q.point.x - o.getWorldPosition(new V()).x) : w; }), d = y - o.getWorldPosition(new V()).y; o.rotation.set(rx, ry, rz); o.updateMatrixWorld(true); return o.gripW = { w: Math.min(f[0], f[1]), y: d }; };
const live = (a, dt) => { touchAdj(a, dt); if (!a.ext)"""),
("if (on) People.tick(a, now, World.paused ? .0001 : dt); };","if (on) { People.tick(a, now, World.paused ? .0001 : dt); settle(a, dt); } };"),
("let_go = a => { a.pin = [null, null]; }","let_go = a => { a.pin = [null, null]; a.held = null; a.heldW = 1; a.heldBy = 0; a.tch = 0; a.gd = null; a.thin = 0; }"),
("a.g.rotation.y = Math.abs(q) < .02 ? ry : a.rr + q * .16; }","{ const dt = Math.min(.1, now - a.seenT), m = 4 * dt; a.g.rotation.y = Math.abs(q) < .02 ? a.rr + q : a.rr + Math.max(-m, Math.min(m, q * (1 - Math.exp(-7 * dt)))); } /* turn the short way round, at a walking person's pace */ }"),
("let q = (e < .8 && b ? Math.atan2(-b.ox, -b.oz) : ry) - a.rr;","let q = (e < .7 && b && Math.hypot(b.ox, b.oz) > 1.5 ? Math.atan2(-b.ox, -b.oz) : ry) - a.rr;"),
# hair on the belly lies along the body, in fine strands, and the pale underside fades in softly
("f1 = smoothstep(.75, .22, px * FQ), f2 = smoothstep(.75, .22, px * FQ * 2.4); cH =","f1 = smoothstep(.75, .22, px * FQ), f2 = smoothstep(.75, .22, px * FQ * 2.4); { float un = smoothstep(.3, -.3, vRN.y) * smoothstep(.5, .66, p.y); vec3 qz = p * vec3(1., 1., .09); A = mix(A, n3(qz * FQ * 1.3), un); B = mix(B, n3(qz * FQ * 3. + 5.), un); } cH ="),
("const bl = sm(-.62, -.3, z) * (1 - sm(.18, .46, z)); return [x * (1.24 + .14 * bl), y - .11 * bl * sm(1.05, .74, y), z];","const bl = sm(-.8, -.16, z) * (1 - sm(.0, .62, z)); return [x * (1.24 + .14 * bl), y - .085 * bl * sm(1.05, .74, y), z];"),
("c.needsUpdate = true; }   G0.bones.forEach(","{ const id = new Map(), of = [], I = G0.index.array; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join(); if (!id.has(k)) id.set(k, id.size); of.push(id.get(k)); } const n = id.size, C = new Float32Array(n * 3), ok = new Uint8Array(n), nb = Array.from({ length: n }, () => new Set()); for (let i = 0; i < p.count; i++) { const q = of[i]; for (let e = 0; e < 3; e++) C[q * 3 + e] = a[i * 3 + e]; ok[q] = p.getY(i) > .5 && p.getY(i) < 1.12 && p.getZ(i) > -.75 && p.getZ(i) < .62 ? 1 : 0; } for (let k = 0; k < I.length; k += 3) for (const [x, y] of [[0, 1], [1, 2], [2, 0]]) { nb[of[I[k + x]]].add(of[I[k + y]]); nb[of[I[k + y]]].add(of[I[k + x]]); } for (let r = 0; r < 14; r++) { const D2 = C.slice(); for (let q = 0; q < n; q++) if (ok[q] && nb[q].size) for (let e = 0; e < 3; e++) { let m = 0; for (const o of nb[q]) m += D2[o * 3 + e]; C[q * 3 + e] = lerp(D2[q * 3 + e], m / nb[q].size, .7); } } for (let i = 0; i < p.count; i++) if (ok[of[i]]) for (let e = 0; e < 3; e++) a[i * 3 + e] = C[of[i] * 3 + e]; } c.needsUpdate = true; }   G0.bones.forEach("),
]
CARRY="const carry = (a, o, y = 1.18, f = .46, w = .2) => { bodyAt(a, 0, y, f, wp3); o.position.copy(wp3); o.position.x -= G[0].parent === o.parent ? 0 : a.g.parent.position.x; o.rotation.y = a.g.rotation.y; const z = (a.o.height || 2.25) / 2.25, q = gripOf(o, w); for (const [h, s] of [[0, 1], [1, -1]]) clasp(a, h, bodyAt(a, s * q.w / z, y + q.y / z, f, tcv), [-s * .22, .12, .96], [-s * .8, .6, 0], .7); a.curlN = [.4, .4]; a.held = o; };"
GIVE="give = (a, b, o, k, y = 1.2, w = .15) => { bodyAt(a, 0, y, .5, gvA); bodyAt(b, 0, y, .5, gvB); gvA.lerp(gvB, k); gvA.y += .06 * Math.sin(k * 3.1416); o.visible = true; o.position.copy(gvA); o.position.x -= a.g.parent.position.x; o.rotation.y = a.g.rotation.y; const G3 = gripOf(o, w), on = ease((k - .36) / .28); for (const [p, on2, W] of [[a, k < .66, 1 - on], [b, k > .34, on]]) { if (!on2) continue; const r = p.g.rotation.y; for (const [h, q] of [[0, 1], [1, -1]]) clasp(p, h, tcv.set(gvA.x + Math.cos(r) * q * G3.w, gvA.y + G3.y - (p === b && k < .66 ? .03 : 0), gvA.z - Math.sin(r) * q * G3.w), [-q * .2, .12, .96], [-q * .7, .7, 0], .7); p.curlN = [.4, .4]; p.held = o; p.heldW = W; } };"
TOUCH="a.curlN[h] = .18; a.tch = (a.tch || 0) | (h + 1); };"
def patch(s,name=''):
    o='const crowdM = (par, spots)'
    if o in s and 'const crowdM = function*' in s:i=s.index(o);s=s[:i]+s[s.index('return g; };',i)+12:]
    if 'touchAdj' in s:return s
    for o,n in G:
        assert s.count(o)==1,(name,s.count(o),o[:70]);s=s.replace(o,n)
    def line(st,end,new,must=True):
        nonlocal s
        i=s.find(st)
        if i<0:
            assert not must,(name,st);return
        j=s.index(end,i)+len(end);s=s[:i]+new+s[j:]
    line("const carry = (a, o, y","grasp(a, o); };",CARRY)
    line("give = (a, b, o, k","p.curlN = [.4, .4]; } };",GIVE,False)
    i=s.find("onShoulder = (a, h, b")
    if i>0:
        j=s.index("a.curlN[h] = .18; };",i);s=s[:j]+TOUCH+s[j+len("a.curlN[h] = .18; };"):]
    return s
if __name__=='__main__':
    import sys
    for f in sys.argv[1:]:
        t=open(f,encoding='utf8').read();u=patch(t,f);open(f,'w',encoding='utf8').write(u);print(f,'patched' if u!=t else 'already')
