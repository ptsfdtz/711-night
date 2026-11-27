import * as THREE from 'three';
import {
  toonMat,
  applyAnimeInk,
  createPoleLogoTexture,
  createVendingMachineTexture,
  createPosterTexture,
  createRoadSignTexture
} from './materials.js';

export function buildStreetCornerProps(animatedRefs) {
  const propsGroup = new THREE.Group();

  // 1. Tall Roadside Konbini Pylon Sign (便利店高耸立柱灯箱招牌) at Front-East Corner (X: 2.75, Z: 2.75)
  const pylonGroup = new THREE.Group();
  const poleMat = toonMat(0xe2e8f0);
  const pylonPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 5.6, 12), poleMat);
  pylonPole.position.set(0, 2.8, 0);
  pylonGroup.add(pylonPole);

  const pylonBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.65), toonMat(0x475569));
  pylonBase.position.set(0, 0.18, 0);
  pylonGroup.add(pylonBase);

  const poleLogoTex = createPoleLogoTexture();
  const pylonSignMat = toonMat(0xffffff, {
    map: poleLogoTex,
    emissiveMap: poleLogoTex,
    emissive: 0xfff3d1,
    emissiveIntensity: 0.95
  });
  animatedRefs.pylonSignMat = pylonSignMat;

  const pylonBox = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.72, 0.34), pylonSignMat);
  pylonBox.position.set(0, 5.15, 0);
  pylonGroup.add(pylonBox);

  const pylonFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.78, 0.28), toonMat(0x1e293b));
  pylonFrame.position.set(0, 5.15, 0);
  pylonGroup.add(pylonFrame);

  pylonGroup.position.set(2.68, 0.23, 2.55);
  pylonGroup.rotation.y = Math.PI / 6;
  propsGroup.add(pylonGroup);

  // 2. Pair of Glowing Japanese Vending Machines (自动贩卖机 x2) against West Side of Konbini
  const vmTexBlue = createVendingMachineTexture('#2563eb');
  const vmTexRed = createVendingMachineTexture('#e11d48');

  function createVendingMachine(tex, bodyColor) {
    const vm = new THREE.Group();
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 1.92, 0.74),
      toonMat(bodyColor)
    );
    cabinet.position.y = 0.96;
    cabinet.castShadow = true;
    vm.add(cabinet);

    const frontFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 1.82),
      toonMat(0xffffff, {
        map: tex,
        emissiveMap: tex,
        emissive: 0xe0f2fe,
        emissiveIntensity: 0.88
      })
    );
    frontFace.position.set(0, 0.96, 0.376);
    frontFace.userData.noOutline = true;
    vm.add(frontFace);

    return vm;
  }

  const vm1 = createVendingMachine(vmTexBlue, 0x1d4ed8);
  vm1.position.set(-4.85, 0.23, 0.48);
  propsGroup.add(vm1);

  const vm2 = createVendingMachine(vmTexRed, 0xbe123c);
  vm2.position.set(-5.95, 0.23, 0.48);
  propsGroup.add(vm2);

  // 3. Umbrella Stand with Colorful Umbrellas (雨伞架) right outside Konbini Entrance
  const umbStand = new THREE.Group();
  const rackFrameMat = toonMat(0x334155);
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.36), rackFrameMat);
  rackBase.position.y = 0.04;
  umbStand.add(rackBase);

  const rackTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.36), rackFrameMat);
  rackTop.position.y = 0.56;
  umbStand.add(rackTop);

  [-0.35, 0.35].forEach((ux) => {
    [-0.15, 0.15].forEach((uz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), rackFrameMat);
      post.position.set(ux, 0.28, uz);
      umbStand.add(post);
    });
  });

  // Closed umbrellas leaning inside the rack (including classic Japanese clear vinyl umbrella)
  const umbColors = [0xe0f2fe, 0xef4444, 0xfacc15, 0x38bdf8];
  umbColors.forEach((uc, idx) => {
    const uGroup = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.68, 8),
      toonMat(uc, { transparent: idx === 0, opacity: idx === 0 ? 0.72 : 1.0 })
    );
    canopy.rotation.x = Math.PI;
    canopy.position.y = 0.42;
    uGroup.add(canopy);

    const handleShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.86, 6),
      toonMat(0x1e293b)
    );
    handleShaft.position.y = 0.48;
    uGroup.add(handleShaft);

    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.018, 6, 10, Math.PI),
      toonMat(0xf8fafc)
    );
    hook.position.set(0.055, 0.9, 0);
    uGroup.add(hook);

    uGroup.position.set(-0.24 + idx * 0.16, 0.05, (idx % 2 - 0.5) * 0.08);
    uGroup.rotation.z = (idx - 1.5) * 0.08;
    umbStand.add(uGroup);
  });

  umbStand.position.set(-2.35, 0.23, 1.32);
  propsGroup.add(umbStand);

  // 4. Recycling & Sorting Trash Bins (分类垃圾桶 x3: 可燃、塑料瓶、易拉罐) outside East/Front wall
  const binConfigs = [
    { labelColor: 0x16a34a, x: 1.55, z: 1.32 },
    { labelColor: 0x0284c7, x: 2.04, z: 1.32 },
    { labelColor: 0xea580c, x: 2.53, z: 1.32 }
  ];
  binConfigs.forEach((bc) => {
    const bin = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.78, 0.42),
      toonMat(0xe2e8f0)
    );
    body.position.y = 0.39;
    bin.add(body);

    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.44),
      toonMat(bc.labelColor)
    );
    hood.position.y = 0.88;
    bin.add(hood);

    const hole = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.06),
      toonMat(0x0f172a)
    );
    hole.position.set(0, 0.88, 0.21);
    bin.add(hole);

    bin.position.set(bc.x, 0.23, bc.z);
    propsGroup.add(bin);
  });

  // 5. Japanese Commuter Bicycle (Mamachari 自行车) parked under Konbini East Window / Awning
  const bikeGroup = new THREE.Group();
  const wheelMat = toonMat(0x1e293b);
  const rimMat = toonMat(0xcbd5e1);
  const frameMat = toonMat(0x38bdf8); // Anime sky-blue bicycle frame

  [-0.55, 0.55].forEach((wx) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 8, 18), wheelMat);
    tire.position.set(wx, 0.35, 0);
    bikeGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.018, 6, 16), rimMat);
    rim.position.set(wx, 0.35, 0);
    bikeGroup.add(rim);
  });

  // Frame tubes
  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8), frameMat);
  downTube.position.set(0.05, 0.52, 0);
  downTube.rotation.z = 0.78;
  bikeGroup.add(downTube);

  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 8), frameMat);
  seatTube.position.set(-0.22, 0.58, 0);
  seatTube.rotation.z = -0.22;
  bikeGroup.add(seatTube);

  const chainStay = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 8), frameMat);
  chainStay.position.set(-0.36, 0.36, 0);
  chainStay.rotation.z = Math.PI / 2;
  bikeGroup.add(chainStay);

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.74, 8), frameMat);
  fork.position.set(0.45, 0.66, 0);
  fork.rotation.z = -0.25;
  bikeGroup.add(fork);

  // Handlebar
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.54, 8), rimMat);
  handlebar.position.set(0.36, 1.02, 0);
  handlebar.rotation.x = Math.PI / 2;
  bikeGroup.add(handlebar);

  // Saddle seat
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), toonMat(0x451a03));
  saddle.position.set(-0.28, 0.92, 0);
  bikeGroup.add(saddle);

  // Front wire basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.34), toonMat(0x475569));
  basket.position.set(0.58, 0.82, 0);
  bikeGroup.add(basket);

  // Kickstand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 6), rimMat);
  stand.position.set(-0.48, 0.2, 0.12);
  stand.rotation.x = 0.38;
  bikeGroup.add(stand);

  bikeGroup.position.set(3.05, 0.23, -1.35);
  bikeGroup.rotation.y = Math.PI / 2 + 0.16;
  bikeGroup.rotation.z = -0.08;
  propsGroup.add(bikeGroup);

  // 6. Outdoor Air Conditioner Units + Conduits (空调外机 x2 + 管道) on West Alley Wall of Konbini
  function createACUnit() {
    const ac = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.92), toonMat(0xd6d3d1));
    ac.add(housing);

    const fanGrille = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.44, 14), toonMat(0x1e293b));
    fanGrille.rotation.z = Math.PI / 2;
    fanGrille.position.set(-0.02, 0.02, 0.12);
    ac.add(fanGrille);

    const bracket1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), toonMat(0x475569));
    bracket1.position.set(0, -0.38, -0.32);
    ac.add(bracket1);

    const bracket2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), toonMat(0x475569));
    bracket2.position.set(0, -0.38, 0.32);
    ac.add(bracket2);

    return ac;
  }

  const ac1 = createACUnit();
  ac1.position.set(-4.52, 0.78, -1.65);
  propsGroup.add(ac1);

  const ac2 = createACUnit();
  ac2.position.set(-4.52, 1.75, -1.65);
  propsGroup.add(ac2);

  // PVC Pipe Conduit running up the wall from AC units
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.3, 8), toonMat(0x94a3b8));
  conduit.position.set(-4.35, 1.9, -2.35);
  propsGroup.add(conduit);

  // 7. Side Alleyway Secondary Building + Izakaya Lantern & Poster Bulletin Board (小巷入口与社区海报栏)
  // Placed at West edge (X: -8.1 to -6.3, Z: -7.5 to -0.8) creating a narrow cozy Japanese alley next to Konbini
  const alleyBuilding = new THREE.Group();
  const alleyWallMat = toonMat(0x2c364c);
  const alleyBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.8, 6.4), alleyWallMat);
  alleyBody.position.set(-7.15, 2.63, -3.8);
  alleyBody.castShadow = true;
  alleyBody.receiveShadow = true;
  alleyBuilding.add(alleyBody);

  // Rooftop coping on alley building
  const alleyRoof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.25, 6.55), toonMat(0x1e293b));
  alleyRoof.position.set(-7.15, 5.1, -3.8);
  alleyBuilding.add(alleyRoof);

  // Glowing second-floor frosted apartment windows in the alley building
  [-5.2, -2.4].forEach((wz) => {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 1.35), toonMat(0x0f172a));
    winFrame.position.set(-6.08, 3.65, wz);
    alleyBuilding.add(winFrame);

    const winGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.88, 1.18),
      toonMat(0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.65 })
    );
    winGlow.position.set(-6.07, 3.65, wz);
    alleyBuilding.add(winGlow);
  });

  // Glowing Red Japanese Chochin Lantern at the Alley Entrance (小巷入口暖红灯笼)
  const lanternBracket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), toonMat(0x1e293b));
  lanternBracket.position.set(-5.85, 2.65, -0.75);
  alleyBuilding.add(lanternBracket);

  const lanternBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.58, 12),
    toonMat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.95 })
  );
  lanternBody.position.set(-5.65, 2.32, -0.75);
  alleyBuilding.add(lanternBody);

  const lanternCapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 12), toonMat(0x0f172a));
  lanternCapTop.position.set(-5.65, 2.62, -0.75);
  alleyBuilding.add(lanternCapTop);

  const lanternCapBot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.08, 12), toonMat(0x0f172a));
  lanternCapBot.position.set(-5.65, 2.02, -0.75);
  alleyBuilding.add(lanternCapBot);

  propsGroup.add(alleyBuilding);

  // 8. Community Bulletin Board / Poster Stand (小型公告栏/海报栏) near Alley Entrance
  const boardGroup = new THREE.Group();
  const boardLegL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.1), toonMat(0x334155));
  boardLegL.position.set(-0.68, 0.92, 0);
  boardGroup.add(boardLegL);

  const boardLegR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.1), toonMat(0x334155));
  boardLegR.position.set(0.68, 0.92, 0);
  boardGroup.add(boardLegR);

  const boardCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.05, 0.14), toonMat(0x475569));
  boardCabinet.position.set(0, 1.32, 0);
  boardGroup.add(boardCabinet);

  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.42), toonMat(0x0f766e));
  boardRoof.position.set(0, 1.88, 0.05);
  boardRoof.rotation.x = 0.18;
  boardGroup.add(boardRoof);

  const noticeTex = createPosterTexture('notice');
  const noticePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.88),
    toonMat(0xffffff, {
      map: noticeTex,
      emissiveMap: noticeTex,
      emissive: 0xfffbeb,
      emissiveIntensity: 0.45
    })
  );
  noticePlane.position.set(0, 1.32, 0.078);
  noticePlane.userData.noOutline = true;
  boardGroup.add(noticePlane);

  boardGroup.position.set(-6.55, 0.23, 2.15);
  boardGroup.rotation.y = 0.18;
  propsGroup.add(boardGroup);

  // 9. Japanese Corner Guardrails (街角护栏) along South & East sidewalk curb
  function createGuardrailSegment(width = 1.65) {
    const gr = new THREE.Group();
    const railMat = toonMat(0xf8fafc);
    const bandMat = toonMat(0x16a34a);

    [-width / 2 + 0.12, width / 2 - 0.12].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.82, 8), railMat);
      post.position.set(px, 0.41, 0);
      gr.add(post);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), bandMat);
      band.position.set(px, 0.66, 0);
      gr.add(band);
    });

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.08), railMat);
    topBar.position.set(0, 0.72, 0);
    gr.add(topBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.08), railMat);
    botBar.position.set(0, 0.38, 0);
    gr.add(botBar);

    // Classic arch motifs inside the guardrail
    [-width / 4, width / 4].forEach((ax) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), railMat);
      strut.position.set(ax, 0.55, 0);
      gr.add(strut);
    });

    return gr;
  }

  const railS1 = createGuardrailSegment(1.9);
  railS1.position.set(-5.8, 0.23, 3.16);
  propsGroup.add(railS1);

  const railS2 = createGuardrailSegment(1.9);
  railS2.position.set(-3.4, 0.23, 3.16);
  propsGroup.add(railS2);

  const railE1 = createGuardrailSegment(1.85);
  railE1.position.set(3.16, 0.23, -0.35);
  railE1.rotation.y = Math.PI / 2;
  propsGroup.add(railE1);

  // 10. Utility Poles + Crossarms + Transformer + Overhead Drooping Power Lines (电线杆与电线)
  const poleConcreteMat = toonMat(0x64748b);
  const metalBracketMat = toonMat(0x334155);

  function createUtilityPole(withTransformer = false) {
    const up = new THREE.Group();
    const mainPole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 6.8, 10), poleConcreteMat);
    mainPole.position.y = 3.4;
    mainPole.castShadow = true;
    up.add(mainPole);

    // Yellow & black hazard warning wrap near bottom
    const hazard = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 1.15, 10), toonMat(0xfacc15));
    hazard.position.y = 1.1;
    up.add(hazard);

    // Dual upper crossarms with ceramic insulators
    [5.6, 6.25].forEach((cy) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.09), metalBracketMat);
      arm.position.set(0, cy, 0);
      up.add(arm);

      [-0.65, -0.25, 0.25, 0.65].forEach((ix) => {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 6), toonMat(0xf8fafc));
        ins.position.set(ix, cy + 0.1, 0);
        up.add(ins);
      });
    });

    if (withTransformer) {
      const trans = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.78, 10), toonMat(0x475569));
      trans.position.set(0.36, 4.65, 0.15);
      up.add(trans);
    }

    // Attached cantilevered street lamp arm on the utility pole
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.35, 6), metalBracketMat);
    lampArm.position.set(0.55, 4.35, 0.35);
    lampArm.rotation.z = -1.1;
    lampArm.rotation.y = -0.4;
    up.add(lampArm);

    const lampHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.12, 0.24),
      toonMat(0xe0f2fe, { emissive: 0x7dd3fc, emissiveIntensity: 1.1 })
    );
    lampHead.position.set(1.05, 4.6, 0.58);
    up.add(lampHead);

    return up;
  }

  // Main Corner Utility Pole at South-West Curb (X: -4.6, Z: 3.12)
  const poleSW = createUtilityPole(true);
  poleSW.position.set(-4.6, 0.23, 3.12);
  propsGroup.add(poleSW);

  // North-East Utility Pole near Parking Zone (X: 3.12, Z: -6.3)
  const poleNE = createUtilityPole(false);
  poleNE.position.set(3.12, 0.23, -6.3);
  poleNE.rotation.y = -Math.PI / 2;
  propsGroup.add(poleNE);

  // Overhead Power Cables (电线) connecting Pole SW -> Konbini Roof Weatherhead -> Pole NE
  const wireMat = toonMat(0x0f172a, { noOutline: true });
  function addCatenaryWire(p1, p2, sag = 0.45) {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.022, 6, false);
    const wire = new THREE.Mesh(tubeGeo, wireMat);
    wire.userData.noOutline = true;
    propsGroup.add(wire);
  }

  const offsets = [-0.55, -0.15, 0.35];
  offsets.forEach((off, idx) => {
    // From Pole SW to Konbini Roof anchor
    addCatenaryWire(
      new THREE.Vector3(-4.6 + off, 5.9 + (idx % 2) * 0.55, 3.12),
      new THREE.Vector3(-2.8 + off * 0.5, 4.35, -3.5),
      0.42
    );
    // From Konbini Roof anchor to Pole NE
    addCatenaryWire(
      new THREE.Vector3(-2.8 + off * 0.5, 4.35, -3.5),
      new THREE.Vector3(3.12, 5.9 + (idx % 2) * 0.55, -6.3 + off),
      0.38
    );
    // Span from Pole SW toward South-East traffic pole
    addCatenaryWire(
      new THREE.Vector3(-4.6 + off * 0.4, 6.4, 3.12),
      new THREE.Vector3(3.15, 5.4, 3.15 + off * 0.3),
      0.55
    );
  });

  // 11. Traffic Light Pole + Street Road Signs + Orange Convex Corner Mirror (红绿灯、路牌、街角凸面镜)
  // Positioned at the main street corner turn (X: 3.15, Z: 3.15)
  const signalGroup = new THREE.Group();
  const signalPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.3, 10), toonMat(0x475569));
  signalPole.position.y = 2.65;
  signalGroup.add(signalPole);

  // Horizontal overhang arm for Vehicle Traffic Signal
  const signalArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 8), toonMat(0x475569));
  signalArm.position.set(1.1, 4.75, 0);
  signalArm.rotation.z = Math.PI / 2;
  signalGroup.add(signalArm);

  const signalHousing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.42), toonMat(0x1e293b));
  signalHousing.position.set(1.55, 4.72, 0);
  signalGroup.add(signalHousing);

  // 3 Signal Bulbs (Red, Amber, Green) that cycle subtly in animation loop
  const redBulbMat = toonMat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.2 });
  const yellowBulbMat = toonMat(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.15 });
  const greenBulbMat = toonMat(0x10b981, { emissive: 0x10b981, emissiveIntensity: 1.2 });

  animatedRefs.trafficLights = {
    red: redBulbMat,
    yellow: yellowBulbMat,
    green: greenBulbMat
  };

  const bulbGeo = new THREE.SphereGeometry(0.13, 10, 10);
  const redBulb = new THREE.Mesh(bulbGeo, redBulbMat);
  redBulb.position.set(1.9, 4.72, 0.18);
  signalGroup.add(redBulb);

  const yellowBulb = new THREE.Mesh(bulbGeo, yellowBulbMat);
  yellowBulb.position.set(1.55, 4.72, 0.18);
  signalGroup.add(yellowBulb);

  const greenBulb = new THREE.Mesh(bulbGeo, greenBulbMat);
  greenBulb.position.set(1.2, 4.72, 0.18);
  signalGroup.add(greenBulb);

  // Pedestrian Crosswalk Road Sign Plate (路牌)
  const signTex1 = createRoadSignTexture('crosswalk');
  const roadSign1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.68, 0.05),
    toonMat(0xffffff, { map: signTex1, emissiveMap: signTex1, emissive: 0x93c5fd, emissiveIntensity: 0.35 })
  );
  roadSign1.position.set(0, 3.35, 0.16);
  signalGroup.add(roadSign1);

  // District Name Plate ("月見町 3丁目")
  const signTex2 = createRoadSignTexture('district');
  const roadSign2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.65, 0.65),
    toonMat(0xffffff, { map: signTex2, emissiveMap: signTex2, emissive: 0x93c5fd, emissiveIntensity: 0.35 })
  );
  roadSign2.position.set(0.16, 2.55, 0);
  signalGroup.add(roadSign2);

  // Classic Japanese Orange Convex Traffic Mirror (街角安全凸面镜)
  const mirrorHood = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), toonMat(0xf97316));
  mirrorHood.rotation.x = Math.PI / 2;
  mirrorHood.rotation.z = -Math.PI / 4;
  mirrorHood.position.set(0.22, 3.92, 0.22);
  signalGroup.add(mirrorHood);

  const mirrorGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 12),
    toonMat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 0.35 })
  );
  mirrorGlass.scale.set(1, 1, 0.35);
  mirrorGlass.rotation.y = Math.PI / 4;
  mirrorGlass.position.set(0.25, 3.92, 0.25);
  signalGroup.add(mirrorGlass);

  signalGroup.position.set(3.08, 0.23, 3.08);
  propsGroup.add(signalGroup);

  // Apply anime silhouette ink outlines to all street props
  applyAnimeInk(propsGroup, 0.018, true);
  return propsGroup;
}

// ---------------- DYNAMIC RAIN, EAVES DRIPS & PUDDLE RIPPLE RINGS ---------------- //
export function buildRainAndRipples(animatedRefs) {
  const fxGroup = new THREE.Group();

  // 1. Falling Rain Streaks (持续降雨) - 900 crisp cel-shaded rain streaks
  const rainCount = 900;
  const positions = new Float32Array(rainCount * 6);
  const velocities = new Float32Array(rainCount);

  for (let i = 0; i < rainCount; i++) {
    const x = (Math.random() - 0.5) * 16.0;
    const y = Math.random() * 10.5;
    const z = (Math.random() - 0.5) * 16.0;
    const speed = 11.0 + Math.random() * 5.0;
    const len = 0.42 + Math.random() * 0.25;

    // Slight wind slant
    positions[i * 6 + 0] = x;
    positions[i * 6 + 1] = y;
    positions[i * 6 + 2] = z;

    positions[i * 6 + 3] = x - 0.07;
    positions[i * 6 + 4] = y - len;
    positions[i * 6 + 5] = z - 0.04;

    velocities[i] = speed;
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const rainMat = new THREE.LineBasicMaterial({
    color: 0xa5f3fc,
    transparent: true,
    opacity: 0.46
  });

  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.userData.noOutline = true;
  fxGroup.add(rainLines);

  // 2. Eaves Water Drops falling from Konbini Awning Edge (屋檐滴水)
  const dripCount = 32;
  const dripMeshes = [];
  const dripGeo = new THREE.SphereGeometry(0.032, 6, 6);
  dripGeo.scale(0.7, 1.8, 0.7);
  const dripMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.82
  });

  for (let i = 0; i < dripCount; i++) {
    const mesh = new THREE.Mesh(dripGeo, dripMat);
    mesh.userData.noOutline = true;
    const isFront = i < 18;
    const bx = isFront ? -4.1 + (i / 18) * 6.4 : 3.28;
    const bz = isFront ? 1.88 : -4.8 + ((i - 18) / 14) * 5.8;
    mesh.userData.baseX = bx;
    mesh.userData.baseZ = bz;
    mesh.userData.phase = Math.random();
    mesh.userData.speed = 0.85 + Math.random() * 0.55;
    mesh.position.set(bx, 3.0, bz);
    fxGroup.add(mesh);
    dripMeshes.push(mesh);
  }

  // 3. Expanding Ground Puddle Ripple Rings (地面积水波纹圆环)
  const rippleCount = 36;
  const rippleRings = [];
  const ringGeo = new THREE.RingGeometry(0.04, 0.068, 16);
  ringGeo.rotateX(-Math.PI / 2);

  for (let i = 0; i < rippleCount; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.userData.noOutline = true;

    // Distribute ripples across street puddles & under awning drip line
    const rx = (Math.random() - 0.5) * 14.5;
    const rz = (Math.random() - 0.5) * 14.5;
    const onSidewalk = rx < 3.25 && rz < 3.25;
    const ry = onSidewalk ? 0.255 : 0.125;

    ring.position.set(rx, ry, rz);
    ring.userData.phase = Math.random();
    ring.userData.speed = 0.7 + Math.random() * 0.65;
    fxGroup.add(ring);
    rippleRings.push(ring);
  }

  animatedRefs.updateRainAndRipples = (dt) => {
    // Update falling rain lines
    const posAttr = rainGeo.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < rainCount; i++) {
      const dy = velocities[i] * dt;
      arr[i * 6 + 1] -= dy;
      arr[i * 6 + 4] -= dy;
      arr[i * 6 + 0] -= 0.9 * dt;
      arr[i * 6 + 3] -= 0.9 * dt;

      if (arr[i * 6 + 4] < 0.1) {
        const nx = (Math.random() - 0.5) * 15.8;
        const nz = (Math.random() - 0.5) * 15.8;
        const ny = 9.5 + Math.random() * 1.5;
        const len = 0.45;
        arr[i * 6 + 0] = nx;
        arr[i * 6 + 1] = ny;
        arr[i * 6 + 2] = nz;
        arr[i * 6 + 3] = nx - 0.07;
        arr[i * 6 + 4] = ny - len;
        arr[i * 6 + 5] = nz - 0.04;
      }
    }
    posAttr.needsUpdate = true;

    // Update eaves water drips
    for (const d of dripMeshes) {
      d.userData.phase = (d.userData.phase + dt * d.userData.speed) % 1.0;
      const t = d.userData.phase;
      // Accelerate downward from awning height (3.08) to sidewalk (0.24)
      d.position.y = 3.08 - t * t * 2.84;
    }

    // Update ground puddle ripple rings
    for (const r of rippleRings) {
      r.userData.phase = (r.userData.phase + dt * r.userData.speed) % 1.0;
      const p = r.userData.phase;
      const scale = 0.5 + p * 3.8;
      r.scale.set(scale, 1, scale);
      r.material.opacity = (1.0 - p) * 0.65;
    }
  };

  return fxGroup;
}
