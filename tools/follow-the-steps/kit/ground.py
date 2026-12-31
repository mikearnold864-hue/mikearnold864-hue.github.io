# Flat-topped stones, and a signalling child whose lowest foot always rests on the stone. Used for every lesson
def fix(s,keep=False):
    def rep(o,n):
        nonlocal s
        assert s.count(o)==1,(s.count(o),o[:80]);s=s.replace(o,n)
    rep("const many = (list, det, r0, amt) =>","const many = (list, det, r0, amt, flat) =>")
    i=s.index("const many = (list");j=s.index("return s.geometry; })",i)
    s=s[:j]+"if (flat) { const p = s.geometry.attributes.position, n = s.geometry.attributes.normal; for (let e = 0; e < p.count; e++) if (p.getY(e) > .3) { p.setY(e, .3); n.setXYZ(e, 0, 1, 0); } } "+s[j:]
    rep("b: .16, c: rnd(.75, 1)","b: .22, c: rnd(.86, 1)");rep("r: x, a: rnd(.85, 1.2)","r: 0, a: rnd(1.1, 1.36)");rep("many(P1, 3, .44, .16)","many(P1, 4, .44, .16, 1)")
    rep("People.tick(walker, now, World.paused ? .0001 : dt);","People.tick(walker, now, World.paused ? .0001 : dt); if (!moving) plant(walker);")
    rep("const live = (a, dt) =>","// Both signals and dances keep the lowest foot on the stone, however the knees bend\nconst plantV = new V(), plant = w => { const sw = w.sway || 0; if (Math.abs(sw) > .001) { /* swaying: the hips move over, and both feet stay where they are */ const dx = sw * .42, f = Math.atan(dx / (w.k.thigh_l.rest.y * w.s)); w.root.position.x += dx; for (const q of ['l', 'r']) { w.k['thigh_' + q].rotation.z -= sw * .5 + f; w.k['foot_' + q].rotation.z = f; } w.swung = 1; } else if (w.swung) { w.swung = 0; w.k.foot_l.rotation.z = w.k.foot_r.rotation.z = 0; } w.g.updateMatrixWorld(true); let lo = 9; for (const q of ['foot_l', 'foot_r', 'ball_l', 'ball_r']) { const b = w.k[q]; if (b) lo = Math.min(lo, b.getWorldPosition(plantV).y - w.g.position.y - b.rest.y * w.s); } w.root.position.y -= lo + .012"+(" - (w.hop || 0)" if keep else "")+"; w.g.updateMatrixWorld(true); if (typeof blob === 'undefined') return; if (!w.fb) { w.fb = [blob(w.g, .2, .27, 0), blob(w.g, .2, .27, 0)]; } w.fb.forEach((m, k) => { w.k[k ? 'ball_r' : 'ball_l'].getWorldPosition(plantV); const up = clamp((plantV.y - w.g.position.y - .03) / .14); w.g.worldToLocal(plantV); m.position.set(plantV.x, .006, plantV.z - .035); m.scale.setScalar(1 + up * .4); m.visible = up < .95; }); };\nconst live = (a, dt) =>")
    return s
