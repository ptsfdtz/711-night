import * as THREE from 'three';
import {
  createToonMaterial,
  addOutline,
  ANIME_GRADIENT_4,
  createVendingDisplayTexture,
  createNoticeBoardTexture,
  createRoadSignTexture,
} from './materials.js';

function createCatenaryWire(p1, p2, sag = 0.55, mat) {
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
  const geo = new THREE.TubeGeometry(curve, 16, 0.018, 6, false);
  return new THREE.Mesh(geo, mat);
}

export function createStreetProps() {
  const group = new THREE.Group();
  group.name = 'StreetProps';

  const ySidewalk = 0.2;

  const metalMat = createToonMaterial({
    color: 0x5c6b82,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x8aa4c9,
    rimStrength: 0.25,
  });

  const whitePaintMat = createToonMaterial({
    color: 0xeaf0f7,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x89a8d4,
    rimStrength: 0.25,
  });

  const darkMat = createToonMaterial({
    color: 0x252c3d,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x556c94,
    rimStrength: 0.2,
  });

  // --------------------------------------------------------------------------
  // 1. Entrance Welcome Doormat (门口地垫)
  // --------------------------------------------------------------------------
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.025, 0.85),
    createToonMaterial({ color: 0x2d4a3e, gradientMap: ANIME_GRADIENT_4 })
  );
  matMesh.position.set(0.62, ySidewalk + 0.01, 2.45);
  addOutline(matMesh, 0.008);
  group.add(matMesh);

  // --------------------------------------------------------------------------
  // 2. Umbrella Stand with 3 Umbrellas (雨伞架)
  // --------------------------------------------------------------------------
  const umbGroup = new THREE.Group();
  umbGroup.position.set(-0.75, ySidewalk, 2.38);

  const standFrame = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.28), metalMat);
  standFrame.position.y = 0.275;
  addOutline(standFrame, 0.01);
  umbGroup.add(standFrame);

  const umbrellaSpecs = [
    { x: -0.18, rz: 0.08, color: 0xdff6ff, opacity: 0.72 },
    { x: 0.0, rz: -0.06, color: 0x74b9ff, opacity: 0.85 },
    { x: 0.18, rz: 0.05, color: 0xff7675, opacity: 0.85 },
  ];
  for (const u of umbrellaSpecs) {
    const uOne = new THREE.Group();
    uOne.position.set(u.x, 0.45, 0);
    uOne.rotation.z = u.rz;

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 6), darkMat);
    uOne.add(shaft);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.42, 8),
      createToonMaterial({
        color: u.color,
        transparent: true,
        opacity: u.opacity,
        gradientMap: ANIME_GRADIENT_4,
      })
    );
    canopy.rotation.x = Math.PI;
    canopy.position.y = -0.05;
    uOne.add(canopy);

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.04, 0.012, 6, 10, Math.PI),
      whitePaintMat
    );
    handle.position.set(0.04, 0.39, 0);
    uOne.add(handle);

    umbGroup.add(uOne);
  }
  group.add(umbGroup);

  // --------------------------------------------------------------------------
  // 3. Triple Recycling Trash Bins (垃圾桶)
  // --------------------------------------------------------------------------
  const binGroup = new THREE.Group();
  binGroup.position.set(-5.65, ySidewalk, 2.42);
  const binLidColors = [0xe17055, 0x0984e3, 0x00b894];
  for (let i = 0; i < 3; i++) {
    const bx = (i - 1) * 0.46;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.78, 0.42),
      createToonMaterial({ color: 0xdfe6e9, gradientMap: ANIME_GRADIENT_4 })
    );
    body.position.set(bx, 0.39, 0);
    addOutline(body, 0.01);
    binGroup.add(body);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.12, 0.44),
      createToonMaterial({ color: binLidColors[i], gradientMap: ANIME_GRADIENT_4 })
    );
    lid.position.set(bx, 0.82, 0);
    addOutline(lid, 0.008);
    binGroup.add(lid);
  }
  group.add(binGroup);

  // --------------------------------------------------------------------------
  // 4. Two Glowing Japanese Vending Machines (自动贩卖机)
  // --------------------------------------------------------------------------
  const buildVendingMachine = (zPos, variant) => {
    const vm = new THREE.Group();
    vm.position.set(3.52, ySidewalk, zPos);

    const bodyColor = variant === 'blue' ? 0xf2f7fc : 0xd64541;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 1.95, 1.12),
      createToonMaterial({
        color: bodyColor,
        gradientMap: ANIME_GRADIENT_4,
        rimColor: 0x74b9ff,
        rimStrength: 0.25,
      })
    );
    body.position.y = 0.975;
    body.castShadow = true;
    addOutline(body, 0.015);
    vm.add(body);

    // Illuminated drink display window
    const dispTex = createVendingDisplayTexture(variant);
    const disp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.96),
      new THREE.MeshBasicMaterial({ map: dispTex })
    );
    disp.rotation.y = Math.PI / 2;
    disp.position.set(0.415, 1.28, 0);
    vm.add(disp);

    // Pickup flap slot
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.72), darkMat);
    slot.position.set(0.41, 0.36, -0.05);
    vm.add(slot);

    // Glowing price/brand header
    const header = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.14),
      new THREE.MeshBasicMaterial({ color: variant === 'blue' ? 0x54a0ff : 0xffbe76 })
    );
    header.rotation.y = Math.PI / 2;
    header.position.set(0.416, 1.84, 0);
    vm.add(header);

    return vm;
  };

  group.add(buildVendingMachine(-2.85, 'blue'));
  group.add(buildVendingMachine(-4.15, 'red'));

  const vendLight = new THREE.PointLight(0x6bd4ff, 5.5, 6.5, 1.5);
  vendLight.position.set(4.5, ySidewalk + 1.4, -3.5);
  group.add(vendLight);

  // --------------------------------------------------------------------------
  // 5. Commuter Bicycle (自行车) parked on side sidewalk
  // --------------------------------------------------------------------------
  const bike = new THREE.Group();
  bike.position.set(3.85, ySidewalk, -1.15);
  bike.rotation.y = -0.15;

  const bikeFrameMat = createToonMaterial({ color: 0x3867d6, gradientMap: ANIME_GRADIENT_4 });
  const tireMat = createToonMaterial({ color: 0x1e272e, gradientMap: ANIME_GRADIENT_4 });

  // Wheels
  for (const wz of [-0.52, 0.52]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 20), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(0, 0.34, wz);
    addOutline(tire, 0.008);
    bike.add(tire);
  }
  // Frame tubes
  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), bikeFrameMat);
  downTube.rotation.x = Math.PI / 2 - 0.15;
  downTube.position.set(0, 0.52, 0.0);
  bike.add(downTube);

  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.65, 8), bikeFrameMat);
  seatPost.rotation.x = -0.25;
  seatPost.position.set(0, 0.65, -0.22);
  bike.add(seatPost);

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8), bikeFrameMat);
  fork.rotation.x = -0.22;
  fork.position.set(0, 0.66, 0.42);
  bike.add(fork);

  // Saddle & Handlebars
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.24), darkMat);
  saddle.position.set(0, 0.96, -0.28);
  bike.add(saddle);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 8), metalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.0, 0.34);
  bike.add(handlebar);

  // Front wire basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.26), darkMat);
  basket.position.set(0, 0.85, 0.52);
  addOutline(basket, 0.008);
  bike.add(basket);

  group.add(bike);

  // --------------------------------------------------------------------------
  // 6. Corner Streetlight (路灯)
  // --------------------------------------------------------------------------
  const lampGroup = new THREE.Group();
  lampGroup.position.set(4.15, ySidewalk, 4.15);

  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 10), darkMat);
  lampPole.position.y = 2.6;
  addOutline(lampPole, 0.014);
  lampGroup.add(lampPole);

  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.45, 8), darkMat);
  lampArm.rotation.z = -Math.PI / 3;
  lampArm.rotation.y = -Math.PI / 4;
  lampArm.position.set(0.45, 5.35, 0.45);
  lampGroup.add(lampArm);

  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.32), darkMat);
  lampHead.rotation.y = -Math.PI / 4;
  lampHead.position.set(0.92, 5.6, 0.92);
  lampGroup.add(lampHead);

  const lampBulb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xffd584, side: THREE.DoubleSide })
  );
  lampBulb.rotation.x = Math.PI / 2;
  lampBulb.rotation.z = Math.PI / 4;
  lampBulb.position.set(0.92, 5.52, 0.92);
  lampGroup.add(lampBulb);

  const streetLight = new THREE.PointLight(0xffb86c, 11, 14, 1.4);
  streetLight.position.set(0.92, 5.2, 0.92);
  lampGroup.add(streetLight);

  group.add(lampGroup);

  // --------------------------------------------------------------------------
  // 7. Utility Poles & Catenary Overhead Wires (电线杆、电线)
  // --------------------------------------------------------------------------
  const concreteMat = createToonMaterial({
    color: 0x7f8fa6,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0xa4b0be,
    rimStrength: 0.2,
  });

  const buildUtilityPole = (x, z, hasTransformer = true) => {
    const pole = new THREE.Group();
    pole.position.set(x, ySidewalk, z);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 7.2, 12), concreteMat);
    shaft.position.y = 3.6;
    shaft.castShadow = true;
    addOutline(shaft, 0.015);
    pole.add(shaft);

    // Crossarms
    for (const cy of [6.4, 6.85]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.09), metalMat);
      arm.position.y = cy;
      addOutline(arm, 0.01);
      pole.add(arm);
    }

    if (hasTransformer) {
      const trans = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 12), metalMat);
      trans.position.set(0.28, 5.65, 0);
      addOutline(trans, 0.012);
      pole.add(trans);
    }

    // Japanese vertical street ad/name plate
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.95, 0.22),
      createToonMaterial({ color: 0xfff8dc, gradientMap: ANIME_GRADIENT_4 })
    );
    plate.position.set(0.18, 2.3, 0);
    pole.add(plate);

    return pole;
  };

  group.add(buildUtilityPole(-6.75, 4.35, true));
  group.add(buildUtilityPole(4.45, -9.8, false));

  // Overhead wires (電線) stretching across the scene
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x161c2e });
  const pLeftTop = new THREE.Vector3(-6.75, 6.85, 4.35);
  const pRightTop = new THREE.Vector3(4.45, 6.85, -9.8);
  const pStoreDrop = new THREE.Vector3(-5.5, 4.4, -2.5);

  for (const offset of [-0.45, 0, 0.45]) {
    group.add(
      createCatenaryWire(
        pLeftTop.clone().add(new THREE.Vector3(offset, 0, 0)),
        pRightTop.clone().add(new THREE.Vector3(offset, 0, 0)),
        0.85,
        wireMat
      )
    );
  }
  group.add(createCatenaryWire(new THREE.Vector3(-6.75, 6.4, 4.35), pStoreDrop, 0.45, wireMat));

  // --------------------------------------------------------------------------
  // 8. Street Corner Guardrails (街角护栏)
  // --------------------------------------------------------------------------
  const buildGuardrail = (x1, z1, x2, z2, posts = 4) => {
    const gr = new THREE.Group();
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.8, 8), whitePaintMat);
      post.position.set(x1 + dx * t, ySidewalk + 0.4, z1 + dz * t);
      addOutline(post, 0.008);
      gr.add(post);
    }

    for (const ry of [0.42, 0.72]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 8), whitePaintMat);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = -angle;
      rail.position.set((x1 + x2) / 2, ySidewalk + ry, (z1 + z2) / 2);
      addOutline(rail, 0.008);
      gr.add(rail);
    }
    return gr;
  };

  group.add(buildGuardrail(-4.8, 4.68, 0.2, 4.68, 4));
  group.add(buildGuardrail(4.68, -8.8, 4.68, -0.4, 5));

  // --------------------------------------------------------------------------
  // 9. Road Signs (路牌: 止まれ + Pedestrian Crossing)
  // --------------------------------------------------------------------------
  const buildSign = (x, z, type, rotY = 0) => {
    const s = new THREE.Group();
    s.position.set(x, ySidewalk, z);
    s.rotation.y = rotY;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.75, 8), metalMat);
    pole.position.y = 1.375;
    addOutline(pole, 0.008);
    s.add(pole);

    const tex = createRoadSignTexture(type);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.68),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    board.position.set(0, 2.55, 0.05);
    s.add(board);

    return s;
  };

  group.add(buildSign(-5.55, 4.62, 'stop', 0));
  group.add(buildSign(4.55, 0.45, 'ped', Math.PI / 2));

  // --------------------------------------------------------------------------
  // 10. Far Corner Island & Traffic Signal (远处交通信号灯)
  // --------------------------------------------------------------------------
  const island = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.2, 2.2),
    createToonMaterial({ color: 0x5c6882, gradientMap: ANIME_GRADIENT_4 })
  );
  island.position.set(10.8, 0.1, 10.8);
  addOutline(island, 0.015);
  group.add(island);

  const trafficGroup = new THREE.Group();
  trafficGroup.position.set(10.5, 0.2, 10.5);

  const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 10), darkMat);
  tPole.position.y = 2.3;
  addOutline(tPole, 0.012);
  trafficGroup.add(tPole);

  const tArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), darkMat);
  tArm.rotation.z = Math.PI / 2;
  tArm.position.set(-0.9, 4.35, 0);
  trafficGroup.add(tArm);

  const tHousing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.38, 0.28), darkMat);
  tHousing.position.set(-1.35, 4.35, 0);
  addOutline(tHousing, 0.012);
  trafficGroup.add(tHousing);

  const redLightMat = new THREE.MeshBasicMaterial({ color: 0xff4757 });
  const yellowLightMat = new THREE.MeshBasicMaterial({ color: 0x2c2210 });
  const greenLightMat = new THREE.MeshBasicMaterial({ color: 0x102c1c });

  const makeBulb = (ox, mat) => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), mat);
    b.position.set(-1.35 + ox, 4.35, -0.145);
    b.rotation.y = Math.PI;
    trafficGroup.add(b);
  };
  makeBulb(-0.32, greenLightMat);
  makeBulb(0.0, yellowLightMat);
  makeBulb(0.32, redLightMat);

  const trafficPointLight = new THREE.PointLight(0xff4757, 3.5, 7, 1.6);
  trafficPointLight.position.set(-1.35, 4.1, -0.4);
  trafficGroup.add(trafficPointLight);

  group.add(trafficGroup);

  // --------------------------------------------------------------------------
  // 11. Side Alley (小巷入口): Block Wall, AC Outdoor Units & Notice Board
  // --------------------------------------------------------------------------
  // Concrete block wall on far left of alley
  const alleyWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 1.75, 12.2),
    createToonMaterial({ color: 0x707b8f, gradientMap: ANIME_GRADIENT_4 })
  );
  alleyWall.position.set(-11.35, ySidewalk + 0.875, -5.2);
  addOutline(alleyWall, 0.016);
  group.add(alleyWall);

  // 2 AC Outdoor Units (空调外机) along store left wall
  const acMat = createToonMaterial({ color: 0xd8dee9, gradientMap: ANIME_GRADIENT_4 });
  for (const az of [-3.4, -4.9]) {
    const ac = new THREE.Group();
    ac.position.set(-7.18, ySidewalk + 0.42, az);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.92), acMat);
    addOutline(box, 0.012);
    ac.add(box);

    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14), darkMat);
    fan.rotation.z = Math.PI / 2;
    fan.position.set(-0.26, 0.04, 0.12);
    ac.add(fan);

    group.add(ac);
  }

  // Community Bulletin / Poster Board (小型公告栏)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-10.85, ySidewalk, -0.4);
  boardGroup.rotation.y = Math.PI / 2;

  for (const lx of [-0.65, 0.65]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.08), darkMat);
    leg.position.set(lx, 0.925, 0);
    boardGroup.add(leg);
  }
  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.05, 0.1),
    createToonMaterial({ color: 0x8b5a2b, gradientMap: ANIME_GRADIENT_4 })
  );
  boardFrame.position.set(0, 1.35, 0);
  addOutline(boardFrame, 0.012);
  boardGroup.add(boardFrame);

  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.92),
    new THREE.MeshBasicMaterial({ map: createNoticeBoardTexture() })
  );
  boardFace.position.set(0, 1.35, 0.056);
  boardGroup.add(boardFace);

  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.34), darkMat);
  boardRoof.position.set(0, 1.92, 0.06);
  boardRoof.rotation.x = 0.18;
  boardGroup.add(boardRoof);

  group.add(boardGroup);

  // Dim warm alley wall lamp
  const alleyLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd28a })
  );
  alleyLamp.position.set(-6.9, 2.55, -1.6);
  group.add(alleyLamp);

  const alleyLight = new THREE.PointLight(0xffb35c, 3.2, 6.5, 1.6);
  alleyLight.position.set(-7.3, 2.45, -1.6);
  group.add(alleyLight);

  return {
    group,
    refs: {
      redLightMat,
      yellowLightMat,
      greenLightMat,
      trafficPointLight,
    },
  };
}
