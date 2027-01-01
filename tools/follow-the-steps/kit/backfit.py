# backfit.py : long hair, veils and head cloths lie on the back. Every point knows the spot of the robe behind it, moves with that
# spot, and stays just outside it: never sunk into the robe (patches) and never standing out stiffly in the wind. Safe to run twice
import glob,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../')
OLD=(" dd.x *= .5; dd.z = min(dd.z * .6, 0.) - abs(dd.x) * .4;"," #ifdef USE_SKINNING\n { float lz"," #endif\n #endif\n transformed += dd;")
GLSL=''' dd *= .3 / (1. + 1.5 * wm); dd.z = min(dd.z, 0.); // only a little lift: hair and head cloths lie on the back
 #endif
 transformed += dd;
 #if defined(BACK) && defined(USE_SKINNING)
 if (bD.w > .001) { mat4 M = bindMatrixInverse * (bW.x * getBoneMatrix(bI.x) + bW.y * getBoneMatrix(bI.y) + bW.z * getBoneMatrix(bI.z) + bW.w * getBoneMatrix(bI.w)) * bindMatrix; // the robe behind this point, as it is right now
  vec3 N = normalize(mat3(M) * bN); float d = dot(transformed - (M * vec4(bP, 1.)).xyz, N), e = bD.y * (1. + min(wm, .6) * .5 * (1. + g1 * .5)); transformed += N * (max(bD.x - d, 0.) * bD.w - max(d - max(bD.x, e), 0.) * bD.z); }
 #endif'''
JS='''// Where long hair, veils and head cloths lie: for each point, the nearest spot of the robe (place, direction, bones) and how near and how far it may be
function backFit(char, g, over, cloth) { const C = D.chars[char], n = g.attributes.position.count, bP = new Float32Array(n * 3), bN = new Float32Array(n * 3), bI = new Uint8Array(n * 4), bW = new Float32Array(n * 4), bD = new Float32Array(n * 4);
  if (C.pos.top) { const s = C.h / 17, O = garment(char, over), T2 = D.parts.top, tp = O.top.attributes.position, tn = O.top.attributes.normal, ix = O.top.index.array, si = u8(T2.si), sw = u8(T2.sw), p = g.attributes.position, ny = C.bones[D.bones.indexOf('neck_01')][1], ys = C.bones[D.bones.indexOf('spine_01')][1] + C.h * .012, near = Array.from({ length: tp.count }, () => []), a = new V(), b = new V(), c = new V(), q = new V(), v = new V(), tri = new THREE.Triangle(), br = new V(), best = new V(), bb = new V();
    for (let t = 0; t < ix.length; t += 3) if (O.arm[ix[t]] < .5 && O.arm[ix[t + 1]] < .5 && O.arm[ix[t + 2]] < .5) for (let e = 0; e < 3; e++) near[ix[t + e]].push(t);
    for (let i = 0; i < n; i++) { const y = p.getY(i), w = sm01((ny + .1 * s - y) / (1.1 * s)), w1 = sm01((ny + .45 * s - y) / (.4 * s)); if (!w1) continue; v.fromBufferAttribute(p, i); const L = []; for (let j = 0; j < tp.count; j++) if (near[j].length) { const d = (tp.getX(j) - v.x) ** 2 + (tp.getY(j) - v.y) ** 2 + (tp.getZ(j) - v.z) ** 2; if (L.length < 4 || d < L[3][0]) { L.push([d, j]); L.sort((x, y) => x[0] - y[0]); if (L.length > 4) L.pop(); } }
      let m = 1e9, bt = 0; for (const t of new Set(L.flatMap(e => near[e[1]]))) { tri.set(a.fromBufferAttribute(tp, ix[t]), b.fromBufferAttribute(tp, ix[t + 1]), c.fromBufferAttribute(tp, ix[t + 2])); tri.closestPointToPoint(v, q); const d = q.distanceToSquared(v); if (d < m) { tri.getBarycoord(q, br); if (!(br.x > -1)) continue; m = d; bt = t; best.copy(q); bb.copy(br); } } if (m > 1e8) continue;
      const W = {}, k = bb.toArray(); q.set(0, 0, 0); for (let e = 0; e < 3; e++) { const j = ix[bt + e]; q.addScaledVector(a.fromBufferAttribute(tn, j), k[e]); for (let h = 0; h < 4; h++) W[si[j * 4 + h]] = (W[si[j * 4 + h]] || 0) + sw[j * 4 + h] * k[e]; } q.normalize(); const E = Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 4), sum = E.reduce((x, e) => x + e[1], 0) || 1; E.forEach(([h, x], e) => { bI[i * 4 + e] = +h; bW[i * 4 + e] = x / sum; });
      const d0 = v.sub(best).dot(q), back = sm01((.35 - q.z) / .5); best.toArray(bP, i * 3); q.toArray(bN, i * 3); let ar = 0; for (const h in W) if (/arm/.test(D.bones[h])) ar += W[h] / sum; const lo = (cloth ? .1 : .06) * s + .16 * s * Math.min(1, ar * 1.5) + .17 * s * sm01((ys + 1.9 * s - y) / (1.1 * s)) + /* over the shoulder of the sleeve, and over the sash */ Math.max(0, Math.min(d0, .5 * s)) * (cloth ? .12 : .3); bD.set([lo, Math.max(lo + .03 * s, Math.min(d0, (cloth ? .3 : .45) * s)), w * back, w1], i * 4); } }
  for (const [k, a, e] of [['bP', bP, 3], ['bN', bN, 3], ['bI', bI, 4], ['bW', bW, 4], ['bD', bD, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, e)); }
'''
for f in sorted(glob.glob(R+'follow-the-steps*/people.js')):
    s=open(f,encoding='utf8').read();n=f.split('/')[-2]
    if 'function backFit' in s:
        s=s[:s.index('// Where long hair, veils')]+JS+s[s.index('function geom('):];s=s.replace('attribute vec3 bP, bN, bD;attribute vec4 bI, bW;','attribute vec3 bP, bN;attribute vec4 bI, bW, bD;');i=s.index(' dd *= .3');j=s.index(' #endif',s.index('if (bD.'))+7;s=s[:i]+GLSL+s[j:];open(f,'w',encoding='utf8').write(s);print('again',n);continue
    assert all(s.count(o)==1 for o in OLD),n
    i=s.index(OLD[0]);j=s.index(OLD[2])+len(OLD[2]);s=s[:i]+GLSL+s[j:]
    def one(a,b):
        global s
        assert s.count(a)==1,(n,a,s.count(a));s=s.replace(a,b)
    one("(o.back ? '#define BACK\\n' : '')","(o.back ? '#define BACK\\nattribute vec3 bP, bN;attribute vec4 bI, bW, bD;\\n' : '')")
    one("function geom(",JS+"function geom(")
    one("  g.names = Object.keys(P.morph); if (g.names.length) { g.morphTargetsRelative","  if (/^(cloth|veil|h_)/.test(part)) backFit(char, g, opt.over2, part[0] !== 'h');\n  g.names = Object.keys(P.morph); if (g.names.length) { g.morphTargetsRelative")
    # the robe over the robe is thicker, so those people get their own fit
    k=s.index("strandHair = (n, c)");e=s.index("{ flow: 1, back: 1 })",k)+len("{ flow: 1, back: 1 })");s=s[:e]+", fit"+s[e:]
    k=s.index("if (o.cloth) put(");e=s.index("{ flow: 1, back: 1 })",k)+len("{ flow: 1, back: 1 })");s=s[:e]+", fit"+s[e:]
    one("  const und = std('und'","  const fit = o.over ? { over2: 1, key: 'f' } : undefined;\n  const und = std('und'")
    open(f,'w',encoding='utf8').write(s);print('fixed',n)
