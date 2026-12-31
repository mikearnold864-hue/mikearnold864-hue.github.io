import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
def rep(o,n):
    global s
    assert s.count(o)==1,(s.count(o),o[:80]);s=s.replace(o,n)
i=s.index("if (A.kn2 > .003) { const q = A.kn2; dy");j=s.index("if (A.sq > .003)",i)
s=s[:i]+"""if (A.kn2 > .003) { // kneeling: resting back on the heels, knees forward, lower legs along the ground, soles of the feet showing behind
    const q = A.kn2, th = q * (A.kneelUp || (A.o.short < .85 ? .6 : 1.02)), sh = q < .55 ? .82 * Math.min(1, q / .3) : .82 * Math.max(0, 1 - (q - .55) / .4), bare = A.o.short < .85; dy -= A.H * A.s * (.235 * (1 - Math.cos(q * 1.5)) + .022 * q + .245 * (1 - Math.cos(th))); dz = -.1 * Math.sin(th) * A.H * A.s; for (const e of ['l', 'r']) { k['thigh_' + e].rotation.x -= th; k['thigh_' + e].rotation.z = (e === 'l' ? 1 : -1) * .13 * q; k['calf_' + e].rotation.x += q * 1.56 + th; k['foot_' + e].rotation.x += q * 1.12; k['foot_' + e].scale.setScalar(1 - sh * (bare ? .3 : 1)); } A.ftS = 1; } else if (A.ftS) { A.ftS = 0; for (const e of ['l', 'r']) k['foot_' + e].scale.setScalar(1); } """+s[j:]
rep("let dy = 0, dx = 0;","let dy = 0, dx = 0, dz = 0;")
# feet stay whole when kneeling
rep("on = A.kn2 > .5 && !(A.o.short < .85)","on = false")
open(p,'w',encoding='utf8').write(s)
s=open(p,encoding='utf8').read()
rep("root.position.y = dy - (1","root.position.z = dz; A.root.position.y = dy - (1")
i=s.index("A.root.position.z = dz;")
s=s[:i]+"""if (A.gd) { // on the ground with the legs out in front, and getting up from there: hips at gd[0], feet gd[1] ahead, both in body heights; gd[2] is 1 when the feet are flat
    const [h, d, fl] = A.gd, r = q => k[q].rest, T = r('thigh_l').y - r('calf_l').y, S = r('calf_l').y - r('foot_l').y, an = r('foot_l').y + .012 * A.H * (1 - fl), y = h * A.H - an, x = d * A.H, L = Math.min(Math.hypot(x, y), T + S - .001), c = v => Math.acos(Math.max(-1, Math.min(1, v))), t1 = Math.atan2(x, y) + c((T * T + L * L - S * S) / (2 * T * L)), k1 = Math.PI - c((T * T + S * S - L * L) / (2 * T * S)); dy = -(r('thigh_l').y - h * A.H) * A.s; for (const [e, g] of [['l', 1], ['r', -1]]) { k['thigh_' + e].rotation.set(-t1, 0, g * .07 * (1 - fl)); k['calf_' + e].rotation.x = k1; k['foot_' + e].rotation.set((t1 - k1) * fl + .3 * (1 - fl), g * .35 * (1 - fl), 0); } A.gdd = 1; } else if (A.gdd) { A.gdd = 0; for (const e of ['l', 'r']) k['foot_' + e].rotation.set(0, 0, 0); }
  { const w = A.thin || 0; if (w !== (A.thn || 0)) { A.thn = w; for (const e of A.shin) e.scale.set(1 - .2 * w, 1, 1 - .2 * w); } }
  """+s[i:]
open(p,'w',encoding='utf8').write(s)
# cloth over kneeling or outstretched legs: the skirt goes with the thighs and the shins, and lies on the floor instead of going through it
s=open(p,encoding='utf8').read()
rep("#ifdef LEGS\n if (lK.y > .1)","""#ifdef LEGS
 if (lK.y > .1) {
  float L1 = lK.y - lA.y, ax = abs(lK.x), sh = step(lK.x, 0.); vec3 kl, al, kr, ar; mat4 BI = bindMatrixInverse, T0 = BI * getBoneMatrix(2.), C0 = BI * getBoneMatrix(3.), T1 = BI * getBoneMatrix(6.), C1 = BI * getBoneMatrix(7.);
  kl = (C0 * vec4(ax, lK.yz, 1.)).xyz; al = (C0 * vec4(lA, 1.)).xyz; kr = (C1 * vec4(-ax, lK.yz, 1.)).xyz; ar = (C1 * vec4(-lA.x, lA.yz, 1.)).xyz;
  float bk = min(kl.z - al.z, kr.z - ar.z) / L1, fw = min(al.z - kl.z, ar.z - kr.z) / L1, kq = max(smoothstep(.55, .97, bk) * (1. - sh), smoothstep(.55, .93, fw));
  { vec3 hc = (BI * getBoneMatrix(1.) * vec4(0., 2. * lK.y - lA.y, lK.z, 1.)).xyz; kq = max(kq, (1. - smoothstep(.3, .66, (hc.y - min(kl.y, kr.y)) / max(L1, .001))) * (1. - sh)); }
  if (kq > 0.) { vec3 b = position; float c = (1. - smoothstep(lK.y - .16 * L1, lK.y + .16 * L1, b.y)) * (1. - sh), sd = smoothstep(-.5, .5, b.x / ax), up2 = 1. - smoothstep(lK.y + .55 * L1, lK.y + 1.1 * L1, b.y); { float vy = exp(-b.x * b.x / (ax * ax * .3)) * (1. - smoothstep(lK.y + .5 * L1, lK.y + 1.05 * L1, b.y)); if (b.z > lK.z) b.z -= (b.z - lK.z) * (.5 + .3 * smoothstep(.5, .9, bk)) * vy; } if (b.y < lK.y) { b.y = lK.y - (lK.y - b.y) * .87; b.z = mix(b.z, lK.z + (b.z - lK.z) * .8, c); }
   vec4 h = vec4(b, 1.); vec3 pl = mix((T0 * h).xyz, (C0 * h).xyz, c), pr = mix((T1 * h).xyz, (C1 * h).xyz, c), q = mix(pr, pl, sd); float fl = min(min(kl.y, kr.y), min(al.y, ar.y)) - lA.y * .66; q.y = max(q.y, fl + .012 * L1);
   #ifndef FLAT_SHADED
   vec4 n0 = vec4(normal, 0.); vec3 nl = mix((T0 * n0).xyz, (C0 * n0).xyz, c), nr = mix((T1 * n0).xyz, (C1 * n0).xyz, c); vNormal = normalize(mix(vNormal, normalize(normalMatrix * mix(nr, nl, sd)), kq * up2));
   #endif
   transformed = mix(transformed, q, kq * up2); } }
 if (lK.y > .1)""")
rep("vec4(lK.x * sg, lK.yz, 1.)","vec4(abs(lK.x) * sg, lK.yz, 1.)")
rep("a.set([Math.abs(K[0]), K[1]","a.set([Math.abs(K[0]) * (opt.hem < .85 ? -1 : 1), K[1]")
open(p,'w',encoding='utf8').write(s)
