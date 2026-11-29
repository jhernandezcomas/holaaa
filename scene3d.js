/* Blue Harbor — scroll-driven 3D explainers (Three.js r149, global THREE) */
(() => {
  "use strict";
  const sections = Array.from(document.querySelectorAll(".x3d"));
  if (!sections.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let webgl = false;
  try { const c = document.createElement("canvas"); webgl = !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch { webgl = false; }
  if (!window.THREE || !webgl) { sections.forEach(s => s.classList.add("x3d--static")); return; }
  const T = window.THREE;

  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const seg = (p, a, b) => ease(clamp01((p - a) / (b - a)));
  const M = (color, metalness = .2, roughness = .6, extra = {}) => new T.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  const anchor = (parent, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };

  /* ------------------------------------------------------------------ */
  /*  OUTDOOR AC CONDENSER                                               */
  /* ------------------------------------------------------------------ */
  function buildAC(scene) {
    const root = new T.Group(); scene.add(root);
    const casingM = M(0xb9c0c8, .45, .45);
    const casingDark = M(0x5b6673, .4, .5);
    const alumM = M(0xbfcad6, .85, .32);
    const copperM = M(0xc8763a, .95, .28);
    const blackM = M(0x15191f, .35, .55);
    const padM = M(0x4a525c, 0, .95);
    const compM = M(0x1f2b26, .55, .4, { emissive: 0x000000 });
    const brassM = M(0xc9a43b, .9, .3);
    const insulM = M(0x0e1013, 0, .9);

    // pad + base pan
    const pad = new T.Mesh(new T.BoxGeometry(1.5, .08, 1.5), padM); pad.position.y = -.04; root.add(pad);
    const base = new T.Mesh(new T.BoxGeometry(1.04, .07, 1.04), casingDark); base.position.y = .035; root.add(base);

    // coil: aluminum fins + copper hairpins on 4 sides
    const coil = new T.Group(); root.add(coil);
    const FINS = 52, R = .43;
    const finGeo = new T.BoxGeometry(.004, .72, .045);
    const tubeGeo = new T.CylinderGeometry(.009, .009, .88, 10);
    const coilSides = [];
    const d = new T.Object3D();
    for (let s = 0; s < 4; s++) {
      const pivot = new T.Group(); pivot.rotation.y = s * Math.PI / 2; coil.add(pivot);
      const side = new T.Group(); side.position.z = R; pivot.add(side);
      const fins = new T.InstancedMesh(finGeo, alumM, FINS);
      for (let k = 0; k < FINS; k++) { d.position.set(-R + (k / (FINS - 1)) * R * 2, .5, 0); d.updateMatrix(); fins.setMatrixAt(k, d.matrix); }
      side.add(fins);
      for (let h = 0; h < 9; h++) { const t = new T.Mesh(tubeGeo, copperM); t.rotation.z = Math.PI / 2; t.position.set(0, .18 + h * .08, 0); side.add(t); }
      coilSides.push(side);
    }
    const coilAnchor = anchor(coilSides[0], .1, .6, .03);

    // louvered side panels (each slides out along its normal)
    const panels = [];
    const slatGeo = new T.BoxGeometry(.98, .018, .012);
    const postGeo = new T.BoxGeometry(.05, .84, .05);
    for (let s = 0; s < 4; s++) {
      const p = new T.Group();
      for (let k = 0; k < 26; k++) { const sl = new T.Mesh(slatGeo, casingM); sl.position.set(0, .1 + k * .031, 0); sl.rotation.x = -.35; p.add(sl); }
      const post = new T.Mesh(postGeo, casingM); post.position.set(.49, .49, 0); p.add(post);
      const pivot = new T.Group(); pivot.rotation.y = s * Math.PI / 2; root.add(pivot);
      p.position.z = .5; pivot.add(p);
      panels.push(p);
    }

    // top: frame + fan guard
    const top = new T.Group(); top.position.y = .91; root.add(top);
    const frameGeoA = new T.BoxGeometry(1.04, .05, .12), frameGeoB = new T.BoxGeometry(.12, .05, 1.04);
    [[0, .46, frameGeoA], [0, -.46, frameGeoA]].forEach(([x, z, g]) => { const m = new T.Mesh(g, casingM); m.position.set(x, 0, z); top.add(m); });
    [[.46, 0, frameGeoB], [-.46, 0, frameGeoB]].forEach(([x, z, g]) => { const m = new T.Mesh(g, casingM); m.position.set(x, 0, z); top.add(m); });
    [.1, .19, .28, .37, .42].forEach(r => { const ring = new T.Mesh(new T.TorusGeometry(r, .006, 6, 64), blackM); ring.rotation.x = Math.PI / 2; ring.position.y = .03; top.add(ring); });
    for (let k = 0; k < 12; k++) { const sp = new T.Mesh(new T.BoxGeometry(.84, .008, .008), blackM); sp.rotation.y = k * Math.PI / 12; sp.position.y = .03; top.add(sp); }
    const hubCap = new T.Mesh(new T.CylinderGeometry(.06, .06, .02, 24), blackM); hubCap.position.y = .035; top.add(hubCap);
    const topAnchor = anchor(top, 0, .06, .3);

    // fan + motor
    const fan = new T.Group(); fan.position.y = .8; root.add(fan);
    const motor = new T.Mesh(new T.CylinderGeometry(.085, .085, .16, 28), M(0x2b3139, .6, .4)); motor.position.y = -.03; fan.add(motor);
    const blades = new T.Group(); blades.position.y = .07; fan.add(blades);
    const hub = new T.Mesh(new T.CylinderGeometry(.05, .05, .04, 20), blackM); blades.add(hub);
    for (let k = 0; k < 3; k++) {
      const arm = new T.Group(); arm.rotation.y = k * Math.PI * 2 / 3; blades.add(arm);
      const b = new T.Mesh(new T.BoxGeometry(.3, .006, .14), M(0x1b1f25, .3, .45)); b.position.x = .2; b.rotation.x = .38; arm.add(b);
    }
    const fanAnchor = anchor(fan, .3, .02, .1);

    // compressor
    const comp = new T.Group(); comp.position.set(-.12, .07, .06); root.add(comp);
    const shell = new T.Mesh(new T.CylinderGeometry(.15, .15, .32, 40), compM); shell.position.y = .2; comp.add(shell);
    const capTop = new T.Mesh(new T.SphereGeometry(.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), compM); capTop.scale.y = .45; capTop.position.y = .36; comp.add(capTop);
    const capBot = new T.Mesh(new T.SphereGeometry(.15, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), compM); capBot.scale.y = .35; capBot.position.y = .04; comp.add(capBot);
    const feet = new T.Mesh(new T.CylinderGeometry(.18, .18, .02, 4), M(0x30363d, .5, .5)); feet.position.y = .0; comp.add(feet);
    const term = new T.Mesh(new T.BoxGeometry(.08, .07, .05), blackM); term.position.set(0, .24, .16); comp.add(term);
    const compAnchor = anchor(comp, .16, .32, .1);

    // control box with capacitor & contactor
    const ctrl = new T.Group(); ctrl.position.set(.3, .42, .3); ctrl.rotation.y = Math.PI / 4; root.add(ctrl);
    const box = new T.Mesh(new T.BoxGeometry(.22, .3, .09), M(0x9aa5b1, .5, .4)); ctrl.add(box);
    const cap = new T.Mesh(new T.CylinderGeometry(.035, .035, .12, 24), M(0xe7ebef, .9, .2)); cap.position.set(-.05, .02, .07); ctrl.add(cap);
    const capT = new T.Mesh(new T.CylinderGeometry(.036, .036, .015, 24), M(0x333a42, .2, .6)); capT.position.set(-.05, .085, .07); ctrl.add(capT);
    const contactor = new T.Mesh(new T.BoxGeometry(.07, .08, .05), M(0x2c3540, .3, .5)); contactor.position.set(.05, .03, .07); ctrl.add(contactor);
    const coilC = new T.Mesh(new T.BoxGeometry(.04, .02, .055), M(0xd9a441, .4, .5)); coilC.position.set(.05, .08, .07); ctrl.add(coilC);
    const ctrlAnchor = anchor(ctrl, .12, .12, .05);

    // refrigerant circuit
    const pipes = new T.Group(); root.add(pipes);
    const curves = {
      discharge: new T.CatmullRomCurve3([[-.12, .47, .06], [-.12, .62, .06], [.1, .72, -.1], [.38, .8, -.38], [.4, .82, -.4]].map(a => new T.Vector3(...a))),
      liquid: new T.CatmullRomCurve3([[.4, .16, .38], [.46, .14, .46], [.62, .16, .62], [1.2, .18, .62]].map(a => new T.Vector3(...a))),
      suction: new T.CatmullRomCurve3([[1.2, .3, .5], [.62, .28, .5], [.4, .26, .3], [.08, .22, .08], [-.02, .22, .06]].map(a => new T.Vector3(...a)))
    };
    const tube = (curve, r, mat) => { const m = new T.Mesh(new T.TubeGeometry(curve, 80, r, 10, false), mat); pipes.add(m); return m; };
    tube(curves.discharge, .016, copperM);
    tube(curves.liquid, .012, copperM);
    tube(curves.suction, .022, insulM);
    const valve1 = new T.Mesh(new T.BoxGeometry(.05, .06, .05), brassM); valve1.position.set(.62, .16, .62); pipes.add(valve1);
    const valve2 = new T.Mesh(new T.BoxGeometry(.06, .07, .06), brassM); valve2.position.set(.62, .28, .5); pipes.add(valve2);
    const pipeAnchor = anchor(pipes, .75, .3, .56);

    // flow particles
    const flows = [];
    const mkFlow = (curve, color, count, speed) => {
      const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
      const geo = new T.SphereGeometry(.018, 10, 8);
      const arr = [];
      for (let k = 0; k < count; k++) { const s = new T.Mesh(geo, mat); pipes.add(s); arr.push(s); }
      flows.push({ curve, arr, mat, speed });
    };
    mkFlow(curves.discharge, 0xff8a4c, 14, .22);
    mkFlow(curves.liquid, 0xffc27a, 10, .18);
    mkFlow(curves.suction, 0x7fd8ff, 16, .2);

    // heat shimmer particles leaving the top
    const heat = [];
    const heatMat = new T.MeshBasicMaterial({ color: 0xffa36b, transparent: true, opacity: 0 });
    for (let k = 0; k < 40; k++) {
      const s = new T.Mesh(new T.SphereGeometry(.012, 6, 6), heatMat);
      s.userData = { a: Math.random() * Math.PI * 2, r: Math.random() * .38, o: Math.random() };
      root.add(s); heat.push(s);
    }

    return {
      root,
      targetY: .45,
      zoom: p => seg(p, .27, .56) * 1.1,
      anchors: { fan: fanAnchor, top: topAnchor, coil: coilAnchor, comp: compAnchor, ctrl: ctrlAnchor, pipes: pipeAnchor },
      update(p, t) {
        const sTop = seg(p, .12, .26), sPanel = seg(p, .27, .42), sComp = seg(p, .44, .56), sCtrl = seg(p, .6, .72), sFlow = seg(p, .76, .86);
        top.position.y = .91 + sTop * 1.05;
        top.rotation.y = sTop * .5;
        fan.position.y = .8 + sTop * .55;
        blades.rotation.y = t * (reduce ? 0 : 9);
        panels.forEach(pn => { pn.position.z = .5 + sPanel * .62 + sComp * .45; pn.rotation.x = -sPanel * .12; });
        coilSides.forEach(cs => { cs.position.z = R + sComp * .5; });
        comp.position.y = .07 + sComp * .18;
        const glow = sComp * (1 - seg(p, .6, .7)) * (.55 + .45 * Math.sin(t * 4));
        compM.emissive.setRGB(.05 * glow, .45 * glow, .9 * glow);
        ctrl.position.set(.3 + sCtrl * .5, .42 + sCtrl * .25, .3 + sCtrl * .5);
        ctrl.rotation.y = Math.PI / 4 + sCtrl * .4;
        flows.forEach(f => {
          f.mat.opacity = sFlow;
          f.arr.forEach((s, k) => { const u = ((reduce ? 0 : t) * f.speed + k / f.arr.length) % 1; s.position.copy(f.curve.getPointAt(u)); });
        });
        const hOp = .65 * (sTop * (1 - sPanel * .6));
        heatMat.opacity = hOp;
        heat.forEach(s => {
          const u = (t * .25 + s.userData.o) % 1;
          s.position.set(Math.cos(s.userData.a + u) * s.userData.r, .95 + u * 1.4 + sTop * .3, Math.sin(s.userData.a + u) * s.userData.r);
          s.scale.setScalar(1 - u * .7);
        });
      }
    };
  }

  /* ------------------------------------------------------------------ */
  /*  TANK WATER HEATER (cutaway)                                        */
  /* ------------------------------------------------------------------ */
  function buildWH(scene) {
    const root = new T.Group(); scene.add(root);
    const H = 1.35, RJ = .34, RI = .3, RT = .27;
    const jacketM = M(0xc9d0d8, .35, .4, { side: T.DoubleSide });
    const foamM = M(0xe0b23c, 0, .95, { side: T.DoubleSide });
    const tankM = M(0x7d8a99, .7, .35, { side: T.DoubleSide, transparent: true, opacity: 1 });
    const copperM = M(0xc8763a, .95, .28);
    const brassM = M(0xc9a43b, .9, .3);

    const plinth = new T.Mesh(new T.CylinderGeometry(RJ + .04, RJ + .06, .06, 48), M(0x6e7680, .2, .8)); plinth.position.y = .03; root.add(plinth);

    // halves: back (static) and front (opens)
    const half = (r, mat, start) => new T.Mesh(new T.CylinderGeometry(r, r, H, 64, 1, true, start, Math.PI), mat);
    const jBack = half(RJ, jacketM, Math.PI / 2); jBack.position.y = .06 + H / 2; root.add(jBack);
    const jFront = new T.Group(); root.add(jFront);
    const jf = half(RJ, jacketM, -Math.PI / 2); jf.position.y = .06 + H / 2; jFront.add(jf);
    const label = new T.Mesh(new T.PlaneGeometry(.2, .26), M(0x1f6fd1, .1, .6)); label.position.set(0, .7, RJ + .002); jFront.add(label);
    const ctrlPanel = new T.Mesh(new T.BoxGeometry(.14, .1, .03), M(0x2a3038, .3, .5)); ctrlPanel.position.set(0, .25, RJ + .01); jFront.add(ctrlPanel);
    const dial = new T.Mesh(new T.CylinderGeometry(.025, .025, .02, 20), M(0xd9443a, .2, .5)); dial.rotation.x = Math.PI / 2; dial.position.set(0, .25, RJ + .03); jFront.add(dial);

    const fBack = half(RI, foamM, Math.PI / 2); fBack.position.y = .06 + H / 2; root.add(fBack);
    const fFront = half(RI, foamM, -Math.PI / 2); fFront.position.y = .06 + H / 2; root.add(fFront);

    const tBack = half(RT, tankM, Math.PI / 2); tBack.position.y = .06 + H / 2; root.add(tBack);
    const tankFrontM = tankM.clone();
    const tFront = half(RT, tankFrontM, -Math.PI / 2); tFront.position.y = .06 + H / 2; root.add(tFront);

    const lid = new T.Mesh(new T.CylinderGeometry(RJ, RJ, .04, 64), jacketM); lid.position.y = .06 + H + .02; root.add(lid);

    // water column with vertical temperature gradient
    const waterGeo = new T.CylinderGeometry(RT - .01, RT - .01, H - .08, 48, 24, false);
    const colors = []; const pos = waterGeo.attributes.position;
    for (let k = 0; k < pos.count; k++) colors.push(0, 0, 0);
    waterGeo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const waterM = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .55, roughness: .2, metalness: 0, depthWrite: false });
    const water = new T.Mesh(waterGeo, waterM); water.position.y = .06 + H / 2; root.add(water);
    const cold = new T.Color(0x3d8fe0), hot = new T.Color(0xff6a3d), tmp = new T.Color();
    const paintWater = heatAmt => {
      const col = waterGeo.attributes.color;
      for (let k = 0; k < pos.count; k++) {
        const yN = (pos.getY(k) + (H - .08) / 2) / (H - .08); // 0 bottom, 1 top
        const w = clamp01(heatAmt * (.35 + yN * .9));
        tmp.copy(cold).lerp(hot, w);
        col.setXYZ(k, tmp.r, tmp.g, tmp.b);
      }
      col.needsUpdate = true;
    };
    paintWater(.4);

    // dip tube (cold in)
    const dip = new T.Mesh(new T.CylinderGeometry(.018, .018, H - .25, 14), M(0x9fd6ff, .1, .4, { transparent: true, opacity: .9 })); dip.position.set(-.1, .06 + H / 2 + .08, 0); root.add(dip);
    const dipAnchor = anchor(root, -.1, .55, .05);

    // heating elements (electric)
    const elemM = M(0x8a8f96, .8, .35, { emissive: 0x000000 });
    const mkElem = y => {
      const g = new T.Group(); g.position.set(0, y, .05);
      const loop = new T.Mesh(new T.TorusGeometry(.06, .012, 10, 32, Math.PI), elemM); loop.rotation.z = Math.PI / 2; loop.position.x = .12; g.add(loop);
      const a = new T.Mesh(new T.CylinderGeometry(.012, .012, .2, 10), elemM); a.rotation.z = Math.PI / 2; a.position.set(.02, .06, 0); g.add(a);
      const b = a.clone(); b.position.y = -.06; g.add(b);
      root.add(g); return g;
    };
    mkElem(.35); mkElem(1.05);
    const elemAnchor = anchor(root, .2, .35, .1);

    // anode rod
    const anodeM = M(0xa7adb4, .6, .55, { emissive: 0x000000 });
    const anode = new T.Mesh(new T.CylinderGeometry(.022, .022, H - .3, 12), anodeM); anode.position.set(.1, .06 + H / 2 + .1, -.06); root.add(anode);
    for (let k = 0; k < 10; k++) { const bump = new T.Mesh(new T.SphereGeometry(.018 + Math.random() * .01, 8, 6), anodeM); bump.position.set(.1 + (Math.random() - .5) * .03, .4 + k * .08, -.06 + (Math.random() - .5) * .03); root.add(bump); }
    const anodeAnchor = anchor(root, .12, 1.1, -.04);

    // sediment layer
    const sedM = M(0x8a6a44, 0, .95, { emissive: 0x000000 });
    const sed = new T.InstancedMesh(new T.IcosahedronGeometry(.016, 0), sedM, 260);
    const dd = new T.Object3D();
    for (let k = 0; k < 260; k++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (RT - .03);
      dd.position.set(Math.cos(a) * r, .1 + Math.random() * .05, Math.sin(a) * r);
      dd.rotation.set(Math.random() * 3, Math.random() * 3, 0); dd.scale.setScalar(.6 + Math.random() * .9);
      dd.updateMatrix(); sed.setMatrixAt(k, dd.matrix);
    }
    root.add(sed);
    const sedAnchor = anchor(root, .18, .13, .12);

    // T&P valve + discharge pipe
    const tp = new T.Group(); tp.position.set(RJ + .02, 1.25, 0); root.add(tp);
    const tpBody = new T.Mesh(new T.BoxGeometry(.08, .07, .07), brassM); tp.add(tpBody);
    const lever = new T.Mesh(new T.BoxGeometry(.06, .012, .02), M(0x2c3540, .3, .5)); lever.position.set(.02, .05, 0); tp.add(lever);
    const drain = new T.Mesh(new T.CylinderGeometry(.018, .018, 1.05, 12), copperM); drain.position.set(.07, -.55, 0); tp.add(drain);
    const elbow = new T.Mesh(new T.TorusGeometry(.04, .018, 8, 16, Math.PI / 2), copperM); elbow.position.set(.03, .0, 0); elbow.rotation.z = -Math.PI / 2; tp.add(elbow);
    const tpAnchor = anchor(tp, .08, .06, 0);

    // top connections
    const inlet = new T.Mesh(new T.CylinderGeometry(.025, .025, .4, 14), copperM); inlet.position.set(-.1, H + .3, 0); root.add(inlet);
    const outlet = new T.Mesh(new T.CylinderGeometry(.025, .025, .4, 14), copperM); outlet.position.set(.14, H + .3, .08); root.add(outlet);
    const ringC = new T.Mesh(new T.TorusGeometry(.035, .01, 8, 24), M(0x3d8fe0, .2, .5)); ringC.rotation.x = Math.PI / 2; ringC.position.set(-.1, H + .1, 0); root.add(ringC);
    const ringH = new T.Mesh(new T.TorusGeometry(.035, .01, 8, 24), M(0xd9443a, .2, .5)); ringH.rotation.x = Math.PI / 2; ringH.position.set(.14, H + .1, .08); root.add(ringH);

    // flow particles: cold down the dip tube, hot rising
    const coldMat = new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0 });
    const hotMat = new T.MeshBasicMaterial({ color: 0xffb07a, transparent: true, opacity: 0 });
    const coldP = [], hotP = [];
    for (let k = 0; k < 16; k++) { const s = new T.Mesh(new T.SphereGeometry(.014, 8, 6), coldMat); root.add(s); coldP.push(s); }
    for (let k = 0; k < 46; k++) { const s = new T.Mesh(new T.SphereGeometry(.012, 8, 6), hotMat); s.userData = { a: Math.random() * 6.28, r: .05 + Math.random() * .17, o: Math.random() }; root.add(s); hotP.push(s); }

    return {
      root,
      targetY: .8,
      orbit: p => .55 - p * 1.0,
      zoom: p => seg(p, .12, .28) * .5,
      anchors: { jacket: anchor(jFront, .18, 1.05, RJ), dip: dipAnchor, elem: elemAnchor, anode: anodeAnchor, sed: sedAnchor, tp: tpAnchor },
      update(p, t) {
        const sOpen = seg(p, .12, .28), sDip = seg(p, .28, .42), sHeat = seg(p, .42, .58), sAnode = seg(p, .58, .7), sSed = seg(p, .7, .82), sTP = seg(p, .84, .94);
        jFront.position.set(-sOpen * .95, 0, sOpen * .35); jFront.rotation.y = -sOpen * 1.2;
        fFront.position.set(-sOpen * .55, .06 + H / 2, sOpen * .3); fFront.rotation.y = -sOpen * .7;
        tFront.position.set(-sOpen * .25, .06 + H / 2, sOpen * .2); tankFrontM.opacity = 1 - sOpen * .88;
        tankFrontM.depthWrite = sOpen < .5;
        lid.position.y = .06 + H + .02 + sOpen * .12;
        const heatGlow = sHeat * (1 - sAnode * .7);
        elemM.emissive.setRGB(1 * heatGlow * (.75 + .25 * Math.sin(t * 5)), .35 * heatGlow, .05 * heatGlow);
        paintWater(.25 + sHeat * .75);
        const aGlow = sAnode * (1 - sSed) * (.6 + .4 * Math.sin(t * 4));
        anodeM.emissive.setRGB(.1 * aGlow, .5 * aGlow, .9 * aGlow);
        const sGlow = sSed * (1 - sTP) * (.6 + .4 * Math.sin(t * 4));
        sedM.emissive.setRGB(.6 * sGlow, .35 * sGlow, .05 * sGlow);
        tp.rotation.z = 0; tpBody.material.emissive = tpBody.material.emissive || new T.Color();
        tpBody.material.emissive.setRGB(.6 * sTP * (.6 + .4 * Math.sin(t * 4)), .45 * sTP * (.6 + .4 * Math.sin(t * 4)), 0);
        lever.rotation.z = sTP * -.5 * (Math.sin(t * 3) > .6 ? 1 : 0);

        coldMat.opacity = sDip;
        coldP.forEach((s, k) => { const u = ((reduce ? 0 : t) * .35 + k / coldP.length) % 1; s.position.set(-.1, H + .1 - u * (H - .15), 0); });
        hotMat.opacity = sHeat * .9;
        hotP.forEach(s => {
          const u = ((reduce ? 0 : t) * .18 + s.userData.o) % 1;
          s.position.set(Math.cos(s.userData.a + u * 2) * s.userData.r, .2 + u * (H - .2), Math.sin(s.userData.a + u * 2) * s.userData.r);
        });
      }
    };
  }

  /* ------------------------------------------------------------------ */
  /*  STAGE RUNNER                                                       */
  /* ------------------------------------------------------------------ */
  function mount(section, build) {
    const canvas = section.querySelector("canvas");
    const sticky = section.querySelector(".x3d__sticky");
    const steps = Array.from(section.querySelectorAll(".x3d__step"));
    const dots = Array.from(section.querySelectorAll(".x3d__dots span"));
    const labels = Array.from(section.querySelectorAll(".x3d__label"));
    const bar = section.querySelector(".x3d__bar span");

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .9;
    renderer.shadowMap.enabled = false;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, .1, 100);
    scene.add(new T.HemisphereLight(0xcfe8ff, 0x0b1a33, .9));
    const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
    const rim = new T.DirectionalLight(0x7fd8ff, 1.1); rim.position.set(-4, 2, -3); scene.add(rim);
    const warm = new T.PointLight(0xf2b27a, .8, 8); warm.position.set(2, .5, -2); scene.add(warm);

    const model = build(scene);
    const v = new T.Vector3();
    let progress = 0, smooth = 0, visible = false, w = 0, h = 0, raf = 0;
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 };

    function resize() {
      w = sticky.clientWidth; h = sticky.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (w >= 760) camera.setViewOffset(w, h, -w * .2, 0, w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }
    function readProgress() {
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      progress = total > 0 ? clamp01(-r.top / total) : 0;
    }
    function setStep(p) {
      let idx = 0;
      steps.forEach((s, i) => { if (p >= parseFloat(s.dataset.at)) idx = i; });
      steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dots.forEach((d, i) => d.classList.toggle("is-active", i <= idx));
      const part = steps[idx] ? steps[idx].dataset.part : "";
      labels.forEach(l => l.classList.toggle("is-on", l.dataset.part === part));
      if (bar) bar.style.transform = `scaleY(${p})`;
    }

    const clock = new T.Clock();
    function frame() {
      raf = 0;
      if (!visible) return;
      const t = clock.getElapsedTime();
      smooth += (progress - smooth) * (reduce ? 1 : .085);
      ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05;
      model.update(smooth, t);

      const narrow = w < 760;
      const dist = (narrow ? 8.2 : 4.9) + (model.zoom ? model.zoom(smooth) : 0);
      const ang = (model.orbit ? model.orbit(smooth) : .75 + smooth * Math.PI * 1.35) + (reduce ? 0 : Math.sin(t * .25) * .06) + ptr.sx * .35;
      const elev = .55 + Math.sin(smooth * Math.PI) * .35 - ptr.sy * .25;
      const ty = model.targetY;
      camera.position.set(Math.sin(ang) * dist, ty + elev * 1.6, Math.cos(ang) * dist);
      camera.lookAt(0, ty - (narrow ? .35 : 0), 0);
      renderer.render(scene, camera);

      labels.forEach(l => {
        const a = model.anchors[l.dataset.part]; if (!a) return;
        a.getWorldPosition(v); v.project(camera);
        l.style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h}px)`;
      });
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { resize(); kick(); } }, { rootMargin: "100px" }).observe(section);
    window.addEventListener("resize", () => { resize(); kick(); });
    window.addEventListener("scroll", () => { readProgress(); setStep(progress); kick(); }, { passive: true });
    sticky.addEventListener("pointermove", e => { const r = sticky.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / r.width - .5; ptr.y = (e.clientY - r.top) / r.height - .5; });
    sticky.addEventListener("pointerleave", () => { ptr.x = 0; ptr.y = 0; });

    // clickable step dots jump to that stage
    dots.forEach((d, i) => d.addEventListener("click", () => {
      const at = parseFloat(steps[i].dataset.at) + .02;
      const r = section.getBoundingClientRect();
      const top = window.scrollY + r.top + at * (r.height - window.innerHeight);
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    }));

    resize(); readProgress(); setStep(progress);
    section.classList.add("x3d--ready");
  }

  sections.forEach(s => mount(s, s.dataset.model === "wh" ? buildWH : buildAC));
})();
