import * as THREE from 'three';
import {
  createToonMat,
  createEmissiveMat,
  addInkEdges,
  addHullOutline,
  createVendingMachineTexture,
  createBulletinBoardTexture,
  createStopSignTexture,
} from './materials.js';
import { createLightConeMaterial } from './shaders.js';

export function buildStreetProps() {
  const group = new THREE.Group();
  const animated = {
    acFans: [],
    trafficLights: {
      redMat: null,
      yellowMat: null,
      greenMat: null,
      pointLight: null,
    },
    alleyLampMat: null,
  };

  const darkMetal = createToonMat(0x2a3345);
  const poleGray = createToonMat(0x6c788e);
  const whitePaint = createToonMat(0xeef3fa, { soft: true });
  const concreteWallMat = createToonMat(0x768296);

  // =========================================================================
  // 1. GLOWING JAPANESE VENDING MACHINE (自动贩卖机) — Right wall x=1.55, z=-3.95
  // =========================================================================
  const vendGroup = new THREE.Group();
  const vendFrontMat = new THREE.MeshBasicMaterial({ map: createVendingMachineTexture() });
  const vendSideMat = createToonMat(0xdce6f2);
  const vendBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 1.82, 0.98),
    [vendFrontMat, vendSideMat, vendSideMat, vendSideMat, vendSideMat, vendSideMat]
  );
  vendBody.position.set(0, 0.91, 0);
  vendBody.castShadow = true;
  addInkEdges(vendBody, 0x131b2e, 24, 0.8);
  vendGroup.add(vendBody);

  // Small blue-white light spilling from vending machine
  const vendLight = new THREE.PointLight(0x88d8ff, 2.2, 5.2, 1.7);
  vendLight.position.set(0.65, 1.25, 0);
  vendGroup.add(vendLight);

  vendGroup.position.set(1.56, 0.16, -4.05);
  group.add(vendGroup);

  // =========================================================================
  // 2. JAPANESE MAMACHARI BICYCLE (自行车) — Parked near front-left window
  // =========================================================================
  const bikeGroup = new THREE.Group();
  const bikeFrameMat = createToonMat(0x4ea8de); // Pastel anime sky-blue frame
  const tireMat = createToonMat(0x1f2533);
  const rimMat = createToonMat(0xbcc6d6);
  const seatMat = createToonMat(0x4a3528);

  const buildWheel = (xPos) => {
    const wGroup = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 18), tireMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 16), rimMat);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), rimMat);
    hub.rotation.x = Math.PI / 2;
    wGroup.add(tire, rim, hub);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.008, 0.008), rimMat);
      spoke.rotation.z = (s * Math.PI) / 4;
      wGroup.add(spoke);
    }
    wGroup.position.set(xPos, 0.3, 0);
    return wGroup;
  };

  bikeGroup.add(buildWheel(-0.44), buildWheel(0.44));

  // Frame tubes
  const addTube = (p1, p2, r, mat) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 7), mat);
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    bikeGroup.add(mesh);
  };

  const rearHub = new THREE.Vector3(-0.44, 0.3, 0);
  const crank = new THREE.Vector3(-0.08, 0.28, 0);
  const seatPostTop = new THREE.Vector3(-0.18, 0.72, 0);
  const headTubeTop = new THREE.Vector3(0.32, 0.74, 0);
  const headTubeBot = new THREE.Vector3(0.36, 0.56, 0);
  const frontHub = new THREE.Vector3(0.44, 0.3, 0);

  addTube(rearHub, crank, 0.016, bikeFrameMat);
  addTube(rearHub, seatPostTop, 0.016, bikeFrameMat);
  addTube(crank, seatPostTop, 0.018, bikeFrameMat);
  addTube(crank, headTubeBot, 0.02, bikeFrameMat);
  addTube(headTubeBot, headTubeTop, 0.02, bikeFrameMat);
  addTube(headTubeBot, frontHub, 0.015, bikeFrameMat);

  // Handlebars
  const handleStem = new THREE.Vector3(0.31, 0.86, 0);
  addTube(headTubeTop, handleStem, 0.014, rimMat);
  addTube(new THREE.Vector3(0.28, 0.87, -0.22), new THREE.Vector3(0.28, 0.87, 0.22), 0.014, rimMat);

  // Saddle & rear carrier
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.13), seatMat);
  saddle.position.set(-0.2, 0.76, 0);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.14), rimMat);
  rack.position.set(-0.46, 0.64, 0);
  const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.04), createEmissiveMat(0xff3333, 1.1));
  reflector.position.set(-0.66, 0.63, 0);
  bikeGroup.add(saddle, rack, reflector);

  // Front wire basket (classic mamachari!)
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.28), createToonMat(0x525e73));
  basket.position.set(0.47, 0.74, 0);
  addInkEdges(basket, 0x111726, 20, 0.8);
  bikeGroup.add(basket);

  bikeGroup.position.set(-3.45, 0.17, 0.76);
  bikeGroup.rotation.y = 0.18;
  bikeGroup.rotation.x = 0.08; // Leaning gently on kickstand
  group.add(bikeGroup);

  // =========================================================================
  // 3. UMBRELLA STAND WITH COLORFUL VINYL UMBRELLAS (雨伞架)
  // =========================================================================
  const umbGroup = new THREE.Group();
  const standFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.28), darkMetal);
  standFrame.position.set(0, 0.24, 0);
  addInkEdges(standFrame, 0x0e1424, 25, 0.8);
  umbGroup.add(standFrame);

  const umbColors = [0xdff6ff, 0x74c0fc, 0xffe066, 0xffa8c5, 0x8ce99a];
  umbColors.forEach((col, i) => {
    const u = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.52, 7),
      createToonMat(col, { transparent: true, opacity: 0.88 })
    );
    canopy.rotation.x = Math.PI;
    canopy.position.y = 0.34;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), whitePaint);
    shaft.position.y = 0.38;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 10, Math.PI), whitePaint);
    handle.position.set(0.03, 0.74, 0);
    u.add(canopy, shaft, handle);
    u.position.set(-0.15 + i * 0.075, 0.06, ((i % 2) - 0.5) * 0.06);
    u.rotation.z = (i - 2) * 0.06;
    umbGroup.add(u);
  });

  umbGroup.position.set(0.06, 0.16, -0.14);
  group.add(umbGroup);

  // =========================================================================
  // 4. TWIN KONBINI SORTING TRASH BINS (垃圾桶)
  // =========================================================================
  const binGroup = new THREE.Group();
  const binColors = [0x129954, 0x2176d2]; // Burnable / Cans & Bottles
  binColors.forEach((accent, idx) => {
    const bx = idx * 0.44;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.74, 0.36), createToonMat(0xdce2ec));
    body.position.set(bx, 0.37, 0);
    addInkEdges(body, 0x161f33, 25, 0.75);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.38), createToonMat(accent));
    lid.position.set(bx, 0.78, 0);
    addInkEdges(lid, 0x161f33, 25, 0.75);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.04), darkMetal);
    slot.position.set(bx, 0.76, 0.19);
    binGroup.add(body, lid, slot);
  });
  binGroup.position.set(-4.65, 0.16, -0.14);
  group.add(binGroup);

  // =========================================================================
  // 5. CURVED STREETLAMP WITH RAIN LIGHT CONE (路灯) — Corner x=2.05, z=1.35
  // =========================================================================
  const lampGroup = new THREE.Group();
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.45, 10), darkMetal);
  lampPole.position.set(0, 2.225, 0);
  lampPole.castShadow = true;
  lampGroup.add(lampPole);

  // Curved arm extending out over the street corner
  const armCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 4.35, 0),
    new THREE.Vector3(0.45, 4.78, 0.45),
    new THREE.Vector3(0.95, 4.65, 0.95)
  );
  const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.04, 8, false), darkMetal);
  lampGroup.add(armMesh);

  // Lamp housing & glowing bulb
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), darkMetal);
  lampHead.position.set(0.98, 4.66, 0.98);
  lampHead.rotation.y = -Math.PI / 4;
  addInkEdges(lampHead, 0x0b0f1b, 25, 0.8);
  const lampBulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 0.18),
    createEmissiveMat(0xfff1cc, 1.6)
  );
  lampBulb.position.set(0.98, 4.59, 0.98);
  lampBulb.rotation.y = -Math.PI / 4;
  lampGroup.add(lampHead, lampBulb);

  // Soft volumetric light cone in the rain
  const lightCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 4.4, 20, 1, true),
    createLightConeMaterial(0xffefc2, 0.13)
  );
  lightCone.position.set(0.98, 2.38, 0.98);
  lampGroup.add(lightCone);

  const streetLampLight = new THREE.PointLight(0xffebc2, 4.2, 9.5, 1.5);
  streetLampLight.position.set(0.98, 4.35, 0.98);
  lampGroup.add(streetLampLight);

  lampGroup.position.set(1.88, 0.16, 1.38);
  group.add(lampGroup);

  // =========================================================================
  // 6. UTILITY POLE, TRANSFORMER & SAGGING OVERHEAD WIRES (电线杆 + 电线)
  // =========================================================================
  const buildUtilityPole = (x, z, hasTransformer = true) => {
    const pGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.14, 5.7, 10), poleGray);
    pole.position.y = 2.85;
    pole.castShadow = true;
    addHullOutline(pole, 1.045, 0x101626);
    pGroup.add(pole);

    // Yellow-black caution wrap band near eye level
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.65, 10), createToonMat(0xf4c430));
    wrap.position.y = 1.45;
    pGroup.add(wrap);

    // Dual crossarms with ceramic insulators
    [5.35, 4.75].forEach((cy) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.08), darkMetal);
      arm.position.y = cy;
      pGroup.add(arm);
      [-0.55, 0, 0.55].forEach((ix) => {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.12, 8), whitePaint);
        ins.position.set(ix, cy + 0.08, 0);
        pGroup.add(ins);
      });
    });

    // Cylindrical Japanese pole-mounted transformer drum
    if (hasTransformer) {
      const trans = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12), createToonMat(0x5c6980));
      trans.position.set(0.28, 4.25, 0);
      addInkEdges(trans, 0x121826, 28, 0.75);
      pGroup.add(trans);
    }

    pGroup.position.set(x, 0.16, z);
    group.add(pGroup);
    return pGroup;
  };

  buildUtilityPole(-6.45, 1.65, true);
  // Secondary pole on far-right rear corner of sidewalk
  buildUtilityPole(2.18, -6.35, false);

  // Sagging catenary power lines (电线)
  const wireMat = new THREE.LineBasicMaterial({ color: 0x0c111e });
  const addCatenaryWire = (p1, p2, sag = 0.45) => {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const pts = curve.getPoints(24);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(geo, wireMat));
  };

  // Sweep overhead lines from front-left pole to rear-right pole & to store roof mast
  [-0.52, 0, 0.52].forEach((offset, i) => {
    addCatenaryWire(
      new THREE.Vector3(-6.45 + offset * 0.7, 5.55, 1.65),
      new THREE.Vector3(2.18 + offset * 0.7, 5.55, -6.35),
      0.55 + i * 0.06
    );
  });
  addCatenaryWire(
    new THREE.Vector3(-6.45, 4.95, 1.65),
    new THREE.Vector3(-5.3, 4.02, -0.5),
    0.26
  );
  addCatenaryWire(
    new THREE.Vector3(2.18, 4.95, -6.35),
    new THREE.Vector3(1.1, 4.02, -5.5),
    0.2
  );

  // =========================================================================
  // 7. JAPANESE STOP SIGN (止まれ) & CONVEX ROAD MIRROR (カーブミラー)
  // =========================================================================
  // Stop Sign at sidewalk corner x=2.24, z=0.45
  const stopGroup = new THREE.Group();
  const stopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.35, 8), poleGray);
  stopPole.position.y = 1.175;
  const stopFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.56),
    new THREE.MeshBasicMaterial({ map: createStopSignTexture(), transparent: true, side: THREE.DoubleSide })
  );
  stopFace.position.set(0, 2.25, 0.04);
  stopGroup.add(stopPole, stopFace);
  stopGroup.position.set(2.26, 0.16, 0.42);
  stopGroup.rotation.y = Math.PI / 4;
  group.add(stopGroup);

  // Iconic Orange-Hooded Convex Road Mirror (カーブミラー) at x=2.24, z=-1.95
  const mirrorGroup = new THREE.Group();
  const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.65, 8), createToonMat(0xf4c430));
  mPole.position.y = 1.325;
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 16), createToonMat(0xff6b1a));
  hood.rotation.z = Math.PI / 2;
  hood.position.set(0.06, 2.52, 0);
  const mirrorGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.35),
    createToonMat(0xb8d4f0, { soft: true })
  );
  mirrorGlass.rotation.z = -Math.PI / 2;
  mirrorGlass.position.set(0.08, 2.52, 0);
  mirrorGroup.add(mPole, hood, mirrorGlass);
  mirrorGroup.position.set(2.26, 0.16, -2.05);
  mirrorGroup.rotation.y = -0.35;
  group.add(mirrorGroup);

  // =========================================================================
  // 8. STREET CORNER GUARDRAILS (街角护栏 — Japanese white tubular rails)
  // =========================================================================
  const buildGuardrail = (len, x, z, rotY) => {
    const rg = new THREE.Group();
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.055, 0.055), whitePaint);
    topRail.position.y = 0.72;
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 0.04), whitePaint);
    midRail.position.y = 0.38;
    addInkEdges(topRail, 0x1a2234, 25, 0.6);
    rg.add(topRail, midRail);

    const posts = Math.max(2, Math.round(len / 0.9) + 1);
    for (let i = 0; i < posts; i++) {
      const px = -len / 2 + (i * len) / (posts - 1);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.76, 8), whitePaint);
      post.position.set(px, 0.38, 0);
      rg.add(post);
    }
    rg.position.set(x, 0.16, z);
    rg.rotation.y = rotY;
    group.add(rg);
  };

  buildGuardrail(1.65, -3.05, 2.04, 0);       // Front sidewalk left guardrail (leaves clear entrance opening)
  buildGuardrail(1.25, 0.72, 2.04, 0);        // Front sidewalk right guardrail
  buildGuardrail(2.45, 2.42, -1.65, Math.PI / 2); // Right sidewalk guardrail

  // =========================================================================
  // 9. FAR-CORNER TRAFFIC SIGNAL (远处交通信号灯 — cycles green/yellow/red)
  // =========================================================================
  const tfGroup = new THREE.Group();
  const tfPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 4.35, 10), poleGray);
  tfPole.position.y = 2.175;
  const tfArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.55, 8), poleGray);
  tfArm.rotation.z = Math.PI / 2;
  tfArm.position.set(-0.75, 4.05, 0);
  tfGroup.add(tfPole, tfArm);

  // Horizontal Japanese 3-light signal housing
  const tfBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.24), darkMetal);
  tfBox.position.set(-1.12, 4.05, 0);
  addInkEdges(tfBox, 0x0b0f1b, 25, 0.85);
  tfGroup.add(tfBox);

  const greenMat = createEmissiveMat(0x28e88a, 1.5);
  const yellowMat = createEmissiveMat(0x262618, 1.0);
  const redMat = createEmissiveMat(0x261414, 1.0);
  animated.trafficLights.greenMat = greenMat;
  animated.trafficLights.yellowMat = yellowMat;
  animated.trafficLights.redMat = redMat;

  const lensSpecs = [
    { x: -1.42, mat: greenMat },
    { x: -1.12, mat: yellowMat },
    { x: -0.82, mat: redMat },
  ];
  lensSpecs.forEach(({ x, mat }) => {
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), mat);
    lens.position.set(x, 4.05, -0.125);
    lens.rotation.y = Math.PI;
    // Small sun visor hood over each lens
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.14, 12, 1, true, 0, Math.PI),
      darkMetal
    );
    visor.rotation.x = Math.PI / 2;
    visor.position.set(x, 4.06, -0.17);
    tfGroup.add(lens, visor);
  });

  const tfPoint = new THREE.PointLight(0x28e88a, 2.2, 6.5, 1.6);
  tfPoint.position.set(-1.12, 3.85, -0.35);
  tfGroup.add(tfPoint);
  animated.trafficLights.pointLight = tfPoint;

  tfGroup.position.set(6.05, 0.16, 6.05);
  tfGroup.rotation.y = Math.PI / 4;
  group.add(tfGroup);

  // =========================================================================
  // 10. ALLEYWAY ENTRANCE PROPS (小巷入口: 空调外机 + 公告栏 + 饮料箱 + 巷灯)
  // =========================================================================
  // Low concrete block neighbor wall bounding the left edge of the alley
  const alleyWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 5.25), concreteWallMat);
  alleyWall.position.set(-6.88, 0.935, -4.35);
  alleyWall.castShadow = true;
  alleyWall.receiveShadow = true;
  addInkEdges(alleyWall, 0x161d2e, 24, 0.72);
  group.add(alleyWall);

  // Back service alley wall
  const backAlleyWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.55, 0.22), concreteWallMat);
  backAlleyWall.position.set(-6.2, 0.935, -6.88);
  addInkEdges(backAlleyWall, 0x161d2e, 24, 0.72);
  group.add(backAlleyWall);

  // Twin Outdoor AC Units (空调外机) with spinning fans along store's left alley wall
  const acMat = createToonMat(0xcbd4e0);
  [-2.25, -3.35].forEach((az) => {
    const ac = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.78), acMat);
    box.position.y = 0.36;
    box.castShadow = true;
    addInkEdges(box, 0x161e30, 24, 0.75);
    ac.add(box);

    // Support rubber feet
    [-0.25, 0.25].forEach((fz) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.1), darkMetal);
      foot.position.set(0, 0.03, fz);
      ac.add(foot);
    });

    // Dark recessed circular fan grille + spinning fan blade
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), darkMetal);
    grille.rotation.z = Math.PI / 2;
    grille.position.set(-0.17, 0.38, 0.12);
    ac.add(grille);

    const fan = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.06), createToonMat(0x526075));
      blade.rotation.x = (b * Math.PI) / 3;
      fan.add(blade);
    }
    fan.position.set(-0.195, 0.38, 0.12);
    ac.add(fan);
    animated.acFans.push(fan);

    // Insulated refrigerant pipe running up the wall
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.35, 6), whitePaint);
    pipe.position.set(0.14, 1.05, -0.32);
    ac.add(pipe);

    ac.position.set(-5.8, 0.16, az);
    group.add(ac);
  });

  // Stacked Japanese Plastic Drink Crates (ビールケース) in alley
  const crateColors = [0xd6363c, 0x2176d2, 0xff9f1c];
  crateColors.forEach((col, i) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.34), createToonMat(col));
    crate.position.set(-5.85, 0.3 + i * 0.285, -4.65);
    crate.rotation.y = (i % 2) * 0.08;
    addInkEdges(crate, 0x161c2e, 24, 0.7);
    group.add(crate);
  });

  // Warm Glowing Alley Wall Lamp (小巷壁灯)
  const alleyLampMat = createEmissiveMat(0xffd488, 1.4);
  animated.alleyLampMat = alleyLampMat;
  const alleyShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 10), darkMetal);
  alleyShade.position.set(-5.78, 2.68, -1.65);
  const alleyBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), alleyLampMat);
  alleyBulb.position.set(-5.78, 2.58, -1.65);
  const alleyCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 2.35, 14, 1, true),
    createLightConeMaterial(0xffcf82, 0.12)
  );
  alleyCone.position.set(-5.78, 1.4, -1.65);
  const alleyLight = new THREE.PointLight(0xffcb78, 2.0, 4.5, 1.7);
  alleyLight.position.set(-5.95, 2.42, -1.65);
  group.add(alleyShade, alleyBulb, alleyCone, alleyLight);

  // Community Bulletin Board / Poster Board (小型公告栏) at alley entrance
  const boardGroup = new THREE.Group();
  const woodMat = createToonMat(0x5c4636);
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.45, 0.06), woodMat);
  leftPost.position.set(-0.46, 0.725, 0);
  const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.45, 0.06), woodMat);
  rightPost.position.set(0.46, 0.725, 0);
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.72, 0.06), woodMat);
  boardBack.position.set(0, 1.1, 0);
  addInkEdges(boardBack, 0x161210, 25, 0.75);
  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.62),
    createToonMat(0xffffff, { map: createBulletinBoardTexture(), soft: true })
  );
  boardFace.position.set(0, 1.1, 0.036);
  // Slanted mini rain roof over bulletin board
  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.28), darkMetal);
  boardRoof.position.set(0, 1.5, 0.04);
  boardRoof.rotation.x = 0.24;
  addInkEdges(boardRoof, 0x0d1220, 25, 0.8);
  boardGroup.add(leftPost, rightPost, boardBack, boardFace, boardRoof);

  boardGroup.position.set(-6.52, 0.16, -1.25);
  boardGroup.rotation.y = 0.45;
  group.add(boardGroup);

  return { group, animated };
}
