import * as THREE from 'three';
import {
  createToonMat,
  createEmissiveMat,
  addInkEdges,
  createInteriorFloorTexture,
  createPosterTexture,
  createMagazineTexture,
} from './materials.js';

export function buildStoreInterior() {
  const group = new THREE.Group();
  const animated = {
    odenSteamOrigin: new THREE.Vector3(-3.08, 1.24, -3.72),
  };

  // Floor at y = 0.185, spanning interior x in [-5.36, 0.96], z in [-5.56, -0.56]
  const floorTex = createInteriorFloorTexture();
  const floorMat = createToonMat(0xffffff, { map: floorTex, soft: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.32, 5.0), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-2.2, 0.188, -3.06);
  floor.receiveShadow = true;
  group.add(floor);

  // Warm interior ceiling & bright recessed fluorescent lightboxes (店内灯箱)
  const ceilingMat = createToonMat(0xf5efe4, { soft: true });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(6.32, 5.0), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(-2.2, 3.48, -3.06);
  group.add(ceiling);

  const lightPanelMat = createEmissiveMat(0xfff8e6, 1.35);
  const lightRows = [-4.5, -3.0, -1.55];
  const lightCols = [-4.1, -2.2, -0.3];
  lightRows.forEach((lz) => {
    lightCols.forEach((lx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.34), lightPanelMat);
      panel.position.set(lx, 3.45, lz);
      group.add(panel);
    });
  });

  // =========================================================================
  // 1. BACK-WALL BEVERAGE COOLER BANK (饮料柜) — z = -5.22, x in [-2.05, 0.85]
  // =========================================================================
  const coolerGroup = new THREE.Group();
  const coolerFrameMat = createToonMat(0xdbe3ee, { soft: true });
  const coolerBackMat = createEmissiveMat(0xe8f7ff, 1.08);
  const coolerShelfMat = createToonMat(0xf0f4fa, { soft: true });

  const coolerBody = new THREE.Mesh(new THREE.BoxGeometry(2.88, 2.38, 0.62), coolerFrameMat);
  coolerBody.position.set(-0.6, 1.38, -5.24);
  addInkEdges(coolerBody, 0x1e293b, 25, 0.6);
  coolerGroup.add(coolerBody);

  // Glowing interior recess
  const coolerBack = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 2.02), coolerBackMat);
  coolerBack.position.set(-0.6, 1.44, -4.92);
  coolerGroup.add(coolerBack);

  // Top illuminated header banner on cooler
  const coolerHeader = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 0.24, 0.64),
    createEmissiveMat(0x20a4e8, 0.95)
  );
  coolerHeader.position.set(-0.6, 2.52, -5.24);
  addInkEdges(coolerHeader, 0x162238, 25, 0.7);
  coolerGroup.add(coolerHeader);

  // 4 horizontal shelves + instanced colorful drink bottles/cans
  const bottleGeo = new THREE.CylinderGeometry(0.036, 0.038, 0.18, 7);
  const bottleMat = createToonMat(0xffffff, { soft: true });
  const drinkPalette = [
    0x2ec4b6, 0xff595e, 0xffca3a, 0x1982c4, 0x8ac926,
    0xff924c, 0x3a86ff, 0xf72585, 0x06d6a0, 0xffe66d,
  ];
  const bottleMatrices = [];
  const bottleColors = [];
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  for (let row = 0; row < 5; row++) {
    const sy = 0.56 + row * 0.37;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.028, 0.48), coolerShelfMat);
    shelf.position.set(-0.6, sy, -5.12);
    coolerGroup.add(shelf);

    for (let col = 0; col < 22; col++) {
      const bx = -1.9 + col * 0.124;
      for (let dep = 0; dep < 2; dep++) {
        dummy.position.set(bx, sy + 0.105, -4.96 - dep * 0.14);
        dummy.scale.set(1, 0.85 + ((col * 3 + row) % 3) * 0.14, 1);
        dummy.updateMatrix();
        bottleMatrices.push(dummy.matrix.clone());
        tmpColor.setHex(drinkPalette[(col + row * 3) % drinkPalette.length]);
        bottleColors.push(tmpColor.clone());
      }
    }
  }

  const drinkInst = new THREE.InstancedMesh(bottleGeo, bottleMat, bottleMatrices.length);
  bottleMatrices.forEach((mat, i) => {
    drinkInst.setMatrixAt(i, mat);
    drinkInst.setColorAt(i, bottleColors[i]);
  });
  drinkInst.instanceMatrix.needsUpdate = true;
  if (drinkInst.instanceColor) drinkInst.instanceColor.needsUpdate = true;
  coolerGroup.add(drinkInst);

  // Glass door vertical mullions & handles
  const chromeMat = createToonMat(0xaeb9cc);
  for (let i = 0; i <= 4; i++) {
    const mx = -2.0 + i * 0.7;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.08, 0.04), chromeMat);
    mullion.position.set(mx, 1.44, -4.9);
    coolerGroup.add(mullion);
    if (i < 4) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.36, 0.06), chromeMat);
      handle.position.set(mx + 0.62, 1.38, -4.87);
      coolerGroup.add(handle);
    }
  }
  group.add(coolerGroup);

  // =========================================================================
  // 2. OPEN CHILLED BENTO, ONIGIRI & SANDWICH CASE (便当区 & 饭团陈列)
  //    Left wall: x = -5.02, z in [-3.1, -1.1] (facing +X)
  // =========================================================================
  const chilledGroup = new THREE.Group();
  const caseWhiteMat = createToonMat(0xf4f1ea, { soft: true });
  const caseGreenMat = createToonMat(0x169454, { soft: true });

  const chilledBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 2.05), caseWhiteMat);
  chilledBase.position.set(-5.02, 0.54, -2.05);
  addInkEdges(chilledBase, 0x1d2638, 25, 0.65);
  chilledGroup.add(chilledBase);

  const chilledBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.88, 2.05), caseWhiteMat);
  chilledBack.position.set(-5.26, 1.12, -2.05);
  addInkEdges(chilledBack, 0x1d2638, 25, 0.65);
  chilledGroup.add(chilledBack);

  const chilledTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 2.05), caseGreenMat);
  chilledTop.position.set(-5.02, 1.98, -2.05);
  addInkEdges(chilledTop, 0x1d2638, 25, 0.65);
  chilledGroup.add(chilledTop);

  // Bright warm-white LED strip under canopy
  const chilledLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.03, 1.92),
    createEmissiveMat(0xfff9ea, 1.25)
  );
  chilledLed.position.set(-4.82, 1.84, -2.05);
  chilledGroup.add(chilledLed);

  // 3 shelves: Top = Triangular Onigiri, Middle = Sandwiches, Bottom = Colorful Bento Trays
  const onigiriWhite = createToonMat(0xfdfbf5, { soft: true });
  const noriMat = createToonMat(0x1f2822);
  const bentoTrayMat = createToonMat(0x282b33);
  const foodColors = [0xff7b54, 0xffd166, 0x6ab04c, 0xf06595, 0xffeaa7];

  for (let tier = 0; tier < 3; tier++) {
    const ty = 0.94 + tier * 0.34;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 1.96), caseWhiteMat);
    shelf.position.set(-4.98, ty, -2.05);
    chilledGroup.add(shelf);

    if (tier === 2) {
      // Triangular Onigiri (rice balls with black nori wrap!)
      for (let i = 0; i < 10; i++) {
        const oz = -2.88 + i * 0.185;
        const oni = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.11, 3), onigiriWhite);
        oni.position.set(-4.88, ty + 0.07, oz);
        oni.rotation.y = Math.PI / 2;
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.06), noriMat);
        nori.position.set(-4.88, ty + 0.045, oz);
        chilledGroup.add(oni, nori);
      }
    } else if (tier === 1) {
      // Packaged sandwiches
      for (let i = 0; i < 9; i++) {
        const sz = -2.85 + i * 0.2;
        const sand = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.12, 0.12),
          createToonMat(foodColors[i % foodColors.length], { soft: true })
        );
        sand.position.set(-4.9, ty + 0.075, sz);
        chilledGroup.add(sand);
      }
    } else {
      // Bento trays with colorful compartments
      for (let i = 0; i < 6; i++) {
        const bz = -2.8 + i * 0.3;
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.24), bentoTrayMat);
        tray.position.set(-4.94, ty + 0.04, bz);
        const rice = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.18), onigiriWhite);
        rice.position.set(-4.88, ty + 0.075, bz);
        const mainDish = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.03, 0.18),
          createToonMat(foodColors[(i * 2) % foodColors.length], { soft: true })
        );
        mainDish.position.set(-5.02, ty + 0.075, bz);
        chilledGroup.add(tray, rice, mainDish);
      }
    }
  }
  group.add(chilledGroup);

  // =========================================================================
  // 3. L-SHAPED CHECKOUT COUNTER (收银台 + 咖啡机 + 关东煮 + 热食柜)
  //    Back-left area: x in [-4.55, -2.35], z = -3.88
  // =========================================================================
  const counterGroup = new THREE.Group();
  const counterWoodMat = createToonMat(0xdcb484, { soft: true });
  const counterTopMat = createToonMat(0xf9f5ed, { soft: true });
  const counterDarkMat = createToonMat(0x3a4354);

  // Main front counter desk
  const mainDesk = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.92, 0.68), counterWoodMat);
  mainDesk.position.set(-3.45, 0.64, -3.9);
  addInkEdges(mainDesk, 0x26211e, 25, 0.65);
  counterGroup.add(mainDesk);

  const mainDeskTop = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.06, 0.74), counterTopMat);
  mainDeskTop.position.set(-3.45, 1.12, -3.9);
  addInkEdges(mainDeskTop, 0x26211e, 25, 0.55);
  counterGroup.add(mainDeskTop);

  // Side return desk
  const sideDesk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 1.25), counterWoodMat);
  sideDesk.position.set(-2.58, 0.64, -4.65);
  addInkEdges(sideDesk, 0x26211e, 25, 0.65);
  counterGroup.add(sideDesk);

  // POS Cash Register (收银机)
  const posBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.36), counterDarkMat);
  posBase.position.set(-3.92, 1.22, -3.92);
  const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.04), counterDarkMat);
  posScreen.position.set(-3.92, 1.42, -3.96);
  posScreen.rotation.x = -0.2;
  const posGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.19),
    createEmissiveMat(0x9be7ff, 1.1)
  );
  posGlow.position.set(-3.92, 1.42, -3.935);
  posGlow.rotation.x = -0.2;
  counterGroup.add(posBase, posScreen, posGlow);

  // Hot Snack Warmer Case (炸鸡/肉包保温柜 - warm amber glow!)
  const warmerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.38), createToonMat(0xd99b43, { soft: true }));
  warmerFrame.position.set(-3.42, 1.36, -3.86);
  addInkEdges(warmerFrame, 0x2a1f16, 25, 0.65);
  const warmerGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.39),
    createEmissiveMat(0xffd27a, 1.15)
  );
  warmerGlow.position.set(-3.42, 1.36, -3.86);
  counterGroup.add(warmerFrame, warmerGlow);

  // Oden Counter Pot (关东煮柜台) — stainless pot + warm broth + daikon/egg shapes
  const steelMat = createToonMat(0xb8c4d4, { soft: true });
  const odenPot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.36), steelMat);
  odenPot.position.set(-2.92, 1.21, -3.86);
  addInkEdges(odenPot, 0x1b2234, 25, 0.65);
  const odenBroth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.3),
    createEmissiveMat(0xffb84d, 1.05)
  );
  odenBroth.rotation.x = -Math.PI / 2;
  odenBroth.position.set(-2.92, 1.295, -3.86);
  // Divider grid & tiny oden pieces
  const odenDiv = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.02, 0.02), steelMat);
  odenDiv.position.set(-2.92, 1.3, -3.86);
  const daikon = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 8), createToonMat(0xfdf2d0, { soft: true }));
  daikon.position.set(-3.02, 1.305, -3.93);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), createToonMat(0xc98948, { soft: true }));
  egg.position.set(-2.82, 1.305, -3.8);
  counterGroup.add(odenPot, odenBroth, odenDiv, daikon, egg);
  animated.odenSteamOrigin.set(-2.92, 1.34, -3.86);

  // Self-Serve Konbini Coffee Machine (咖啡机) on right end of counter
  const coffeeBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.42), counterDarkMat);
  coffeeBody.position.set(-2.52, 1.43, -3.92);
  addInkEdges(coffeeBody, 0x121824, 25, 0.75);
  const coffeePanel = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), createEmissiveMat(0xffaa44, 1.0));
  coffeePanel.position.set(-2.52, 1.56, -3.705);
  const coffeeCup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.11, 8), createToonMat(0xffffff, { soft: true }));
  coffeeCup.position.set(-2.52, 1.23, -3.76);
  counterGroup.add(coffeeBody, coffeePanel, coffeeCup);

  // Back-counter cigarette & supply rack
  const cigRack = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 0.22), createToonMat(0xe8e2d5, { soft: true }));
  cigRack.position.set(-3.45, 1.85, -5.42);
  addInkEdges(cigRack, 0x222938, 25, 0.6);
  counterGroup.add(cigRack);

  group.add(counterGroup);

  // =========================================================================
  // 4. BACKROOM STAFF DOOR & STORAGE LOCKERS (储物柜 / 后场门)
  // =========================================================================
  const staffDoor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.08, 0.08), createToonMat(0x7c8a9e, { soft: true }));
  staffDoor.position.set(-4.82, 1.22, -5.53);
  addInkEdges(staffDoor, 0x1a2234, 25, 0.7);
  group.add(staffDoor);

  // Porthole window in staff door
  const porthole = new THREE.Mesh(
    new THREE.CircleGeometry(0.14, 12),
    createEmissiveMat(0xffe8ba, 0.9)
  );
  porthole.position.set(-4.82, 1.66, -5.48);
  group.add(porthole);

  // Storage lockers / stacked cardboard boxes in back-left nook
  const locker = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.65, 0.42), createToonMat(0x909db2, { soft: true }));
  locker.position.set(-5.12, 1.01, -4.75);
  addInkEdges(locker, 0x1a2234, 25, 0.65);
  group.add(locker);

  const boxMat = createToonMat(0xc89e6c, { soft: true });
  const cbox1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.34), boxMat);
  cbox1.position.set(-5.1, 0.33, -4.18);
  addInkEdges(cbox1, 0x2d2015, 25, 0.6);
  const cbox2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.28), boxMat);
  cbox2.position.set(-5.1, 0.59, -4.18);
  cbox2.rotation.y = 0.22;
  addInkEdges(cbox2, 0x2d2015, 25, 0.6);
  group.add(cbox1, cbox2);

  // =========================================================================
  // 5. GONDOLA PRODUCT SHELVES (整齐排列的货架 + 零食/泡面/日用品陈列)
  // =========================================================================
  const shelfFrameMat = createToonMat(0xf2ece1, { soft: true });
  const shelfAccentMat = createToonMat(0x169454, { soft: true });
  const itemGeo = new THREE.BoxGeometry(0.11, 0.14, 0.09);
  const itemMat = createToonMat(0xffffff, { soft: true });
  const snackColors = [
    0xe63946, 0xff9f1c, 0x2ec4b6, 0xffd166, 0x4ea8de,
    0x9b5de5, 0x52b788, 0xf77f00, 0xf15bb5, 0xfff3b0,
  ];
  const itemMatrices = [];
  const itemColors = [];

  const gondolaZPositions = [-2.25, -3.55];
  gondolaZPositions.forEach((gz, gIdx) => {
    const gLen = 2.15;
    const gxCenter = -0.68;

    // Central spine & base plinth
    const spine = new THREE.Mesh(new THREE.BoxGeometry(gLen, 1.38, 0.06), shelfFrameMat);
    spine.position.set(gxCenter, 0.88, gz);
    addInkEdges(spine, 0x222938, 25, 0.6);
    group.add(spine);

    const base = new THREE.Mesh(new THREE.BoxGeometry(gLen + 0.06, 0.16, 0.62), shelfFrameMat);
    base.position.set(gxCenter, 0.27, gz);
    addInkEdges(base, 0x222938, 25, 0.6);
    group.add(base);

    // Top green konbini aisle sign strip
    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(gLen + 0.04, 0.08, 0.12), shelfAccentMat);
    topStrip.position.set(gxCenter, 1.61, gz);
    group.add(topStrip);

    // 4 tiers of shelves on both sides (+Z and -Z)
    for (let tier = 0; tier < 4; tier++) {
      const ty = 0.42 + tier * 0.29;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(gLen, 0.028, 0.56), shelfFrameMat);
      tray.position.set(gxCenter, ty, gz);
      group.add(tray);

      for (let side of [-1, 1]) {
        for (let col = 0; col < 14; col++) {
          const ix = gxCenter - gLen / 2 + 0.12 + col * 0.146;
          dummy.position.set(ix, ty + 0.085, gz + side * 0.16);
          dummy.rotation.set(0, ((col + tier) % 3 - 1) * 0.06, 0);
          dummy.scale.set(
            0.82 + ((col * 5 + tier) % 3) * 0.14,
            0.78 + ((col + tier * 2) % 4) * 0.14,
            0.9
          );
          dummy.updateMatrix();
          itemMatrices.push(dummy.matrix.clone());
          tmpColor.setHex(snackColors[(col * 3 + tier * 5 + gIdx * 2) % snackColors.length]);
          itemColors.push(tmpColor.clone());
        }
      }
    }
  });

  const snackInst = new THREE.InstancedMesh(itemGeo, itemMat, itemMatrices.length);
  itemMatrices.forEach((m, i) => {
    snackInst.setMatrixAt(i, m);
    snackInst.setColorAt(i, itemColors[i]);
  });
  snackInst.instanceMatrix.needsUpdate = true;
  if (snackInst.instanceColor) snackInst.instanceColor.needsUpdate = true;
  group.add(snackInst);

  // =========================================================================
  // 6. WINDOW-FACING MAGAZINE RACK (杂志架 — right inside front-left window!)
  // =========================================================================
  const magGroup = new THREE.Group();
  const magBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.96, 0.42), shelfFrameMat);
  magBody.position.set(-3.65, 0.67, -0.84);
  addInkEdges(magBody, 0x1e2536, 25, 0.6);
  magGroup.add(magBody);

  const magSpecs = [
    { bg: '#ff6b6b', accent: '#c92a2a', title: 'JUMP' },
    { bg: '#4dabf7', accent: '#1864ab', title: 'ANIME' },
    { bg: '#ffd43b', accent: '#e67700', title: 'WEEKLY' },
    { bg: '#69db7c', accent: '#2b8a3e', title: 'TRAVEL' },
    { bg: '#da77f2', accent: '#862e9c', title: 'MUSIC' },
    { bg: '#ffa94d', accent: '#d9480f', title: 'FOOD' },
  ];

  for (let tier = 0; tier < 2; tier++) {
    for (let i = 0; i < 8; i++) {
      const spec = magSpecs[(i + tier * 3) % magSpecs.length];
      const magMat = createToonMat(0xffffff, {
        map: createMagazineTexture(spec.bg, spec.accent, spec.title),
        soft: true,
      });
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.29, 0.025), magMat);
      mag.position.set(-4.52 + i * 0.25, 0.72 + tier * 0.34, -0.66 - tier * 0.08);
      mag.rotation.x = -0.24;
      magGroup.add(mag);
    }
  }
  group.add(magGroup);

  // =========================================================================
  // 7. ICE CREAM CHEST FREEZER (冰柜 — near front-right window)
  // =========================================================================
  const freezerGroup = new THREE.Group();
  const freezerBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.76, 0.64), createToonMat(0xeef5fc, { soft: true }));
  freezerBody.position.set(0.28, 0.56, -1.22);
  addInkEdges(freezerBody, 0x1e293b, 25, 0.65);
  freezerGroup.add(freezerBody);

  const freezerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.52),
    createEmissiveMat(0xdbf4ff, 1.05)
  );
  freezerGlow.rotation.x = -Math.PI / 2;
  freezerGlow.position.set(0.28, 0.945, -1.22);
  freezerGroup.add(freezerGlow);

  // Colorful ice cream tubs visible inside
  const iceColors = [0xff8fab, 0x90e0ef, 0xffe66d, 0xb8f2e6, 0xffb703];
  for (let i = 0; i < 8; i++) {
    const tub = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.08, 0.18),
      createToonMat(iceColors[i % iceColors.length], { soft: true })
    );
    tub.position.set(-0.12 + (i % 4) * 0.26, 0.96, -1.34 + Math.floor(i / 4) * 0.24);
    freezerGroup.add(tub);
  }
  group.add(freezerGroup);

  // =========================================================================
  // 8. HANGING INTERIOR PROMOTIONAL BANNERS (店内宣传海报)
  // =========================================================================
  const banner1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.74),
    new THREE.MeshBasicMaterial({
      map: createPosterTexture('新発売', '限定スイーツ', '#fff0f3', '#e6336c'),
      side: THREE.DoubleSide,
    })
  );
  banner1.position.set(-1.1, 2.82, -2.25);
  group.add(banner1);

  const banner2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.74),
    new THREE.MeshBasicMaterial({
      map: createPosterTexture('肉まん', 'ほかほか ¥140', '#fff7e0', '#ff7a1f'),
      side: THREE.DoubleSide,
    })
  );
  banner2.position.set(-3.1, 2.82, -3.5);
  group.add(banner2);

  return { group, animated };
}
