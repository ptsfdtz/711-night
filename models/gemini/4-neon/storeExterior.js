import * as THREE from 'three';
import {
  createToonMat,
  createEmissiveMat,
  addInkEdges,
  createFasciaTexture,
  createSideFasciaTexture,
  createVerticalSignTexture,
  createWallTileTexture,
  createSidewalkTexture,
  createPosterTexture,
  createDoormatTexture,
} from './materials.js';
import { createWetRoadMaterial, createRainGlassMaterial } from './shaders.js';

export function buildStoreExterior() {
  const group = new THREE.Group();
  const animated = {
    wetRoadMat: null,
    rainGlassMat: null,
    doorLeft: null,
    doorRight: null,
    verticalSignMat: null,
    fasciaFrontMat: null,
    eaveDripBounds: {
      frontZ: 0.56,
      frontXMin: -5.55,
      frontXMax: 1.75,
      rightX: 1.84,
      rightZMin: -5.7,
      rightZMax: 0.5,
      eaveY: 2.86,
    },
  };

  // =========================================================================
  // 1. COLLECTIBLE SQUARE DIORAMA BASE (14 x 14)
  // =========================================================================
  const plinthMat = createToonMat(0x1b2235);
  const plinthLipMat = createToonMat(0x111726);
  const concreteMat = createToonMat(0x6b778c);
  const darkMetalMat = createToonMat(0x283142);

  // Main base slab
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.82, 14.0), plinthMat);
  baseSlab.position.set(0, -0.41, 0);
  baseSlab.receiveShadow = true;
  addInkEdges(baseSlab, 0x0b0f1b, 25, 0.8);
  group.add(baseSlab);

  // Stepped collectible pedestal lip at bottom
  const plinthLip = new THREE.Mesh(new THREE.BoxGeometry(14.36, 0.24, 14.36), plinthLipMat);
  plinthLip.position.set(0, -0.92, 0);
  addInkEdges(plinthLip, 0x070a14, 25, 0.9);
  group.add(plinthLip);

  // Subtle decorative brass/gold trim line around the pedestal
  const trimLine = new THREE.Mesh(
    new THREE.BoxGeometry(14.06, 0.04, 14.06),
    createToonMat(0x3a4866)
  );
  trimLine.position.set(0, -0.78, 0);
  group.add(trimLine);

  // Wet Night Road Surface
  const wetRoadMat = createWetRoadMaterial();
  animated.wetRoadMat = wetRoadMat;
  const roadPlane = new THREE.Mesh(new THREE.PlaneGeometry(13.98, 13.98), wetRoadMat);
  roadPlane.rotation.x = -Math.PI / 2;
  roadPlane.position.set(0, 0.005, 0);
  group.add(roadPlane);

  // =========================================================================
  // 2. RAISED SIDEWALK WITH ROUNDED STREET CORNER + OPPOSITE CORNER ISLAND
  // =========================================================================
  const sidewalkTex = createSidewalkTexture();
  const sidewalkTopMat = createToonMat(0x8894ab, { map: sidewalkTex });
  const curbSideMat = createToonMat(0x525d73);

  // Extruded sidewalk shape in XZ (note: Shape uses X,Y where extruded depth goes along -Y when rotated)
  const swShape = new THREE.Shape();
  const rCorner = 1.15;
  // Map world (x, z) -> shape (x, -z) so after rotateX(-PI/2) it lands on world (x, z)
  swShape.moveTo(-7.0, 7.0);      // world (-7, -7)
  swShape.lineTo(2.6, 7.0);       // world (2.6, -7)
  swShape.lineTo(2.6, -2.2 + rCorner); // world (2.6, 2.2 - r)
  swShape.absarc(2.6 - rCorner, -2.2 + rCorner, rCorner, 0, -Math.PI / 2, true);
  swShape.lineTo(-7.0, -2.2);     // world (-7, 2.2)
  swShape.closePath();

  const swGeo = new THREE.ExtrudeGeometry(swShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 16,
  });
  swGeo.rotateX(-Math.PI / 2);
  // Adjust UVs for top paving texture
  const swPos = swGeo.attributes.position;
  const swUv = swGeo.attributes.uv;
  for (let i = 0; i < swPos.count; i++) {
    swUv.setXY(i, (swPos.getX(i) + 7) / 10, (swPos.getZ(i) + 7) / 10);
  }
  const sidewalk = new THREE.Mesh(swGeo, [sidewalkTopMat, curbSideMat]);
  sidewalk.position.y = 0.0;
  sidewalk.receiveShadow = true;
  addInkEdges(sidewalk, 0x151c2e, 28, 0.55);
  group.add(sidewalk);

  // Opposite far-corner mini sidewalk wedge (for traffic light & intersection balance)
  const oppShape = new THREE.Shape();
  const oppR = 0.85;
  oppShape.moveTo(7.0, -7.0); // world (7, 7)
  oppShape.lineTo(5.1, -7.0); // world (5.1, 7)
  oppShape.lineTo(5.1, -5.1 - oppR);
  oppShape.absarc(5.1 + oppR, -5.1 - oppR, oppR, Math.PI, Math.PI / 2, true);
  oppShape.lineTo(7.0, -5.1);
  oppShape.closePath();

  const oppGeo = new THREE.ExtrudeGeometry(oppShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 12,
  });
  oppGeo.rotateX(-Math.PI / 2);
  const oppSidewalk = new THREE.Mesh(oppGeo, [sidewalkTopMat, curbSideMat]);
  oppSidewalk.receiveShadow = true;
  addInkEdges(oppSidewalk, 0x151c2e, 28, 0.55);
  group.add(oppSidewalk);

  // =========================================================================
  // 3. DRAINAGE GUTTERS & METAL STORM GRATES (排水沟)
  // =========================================================================
  const gutterMat = createToonMat(0x2a3345);
  const grateMat = createToonMat(0x3f4c63);

  // Front gutter strip along curb z = 2.34
  const frontGutter = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.025, 0.24), gutterMat);
  frontGutter.position.set(-2.75, 0.012, 2.34);
  group.add(frontGutter);

  // Right gutter strip along curb x = 2.74
  const rightGutter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 8.1), gutterMat);
  rightGutter.position.set(2.74, 0.012, -2.95);
  group.add(rightGutter);

  // Slatted metal drain grates
  const gratePositions = [
    { x: -3.2, z: 2.34, rotY: 0 },
    { x: 0.2, z: 2.34, rotY: 0 },
    { x: 2.74, z: -0.6, rotY: Math.PI / 2 },
    { x: 2.74, z: -4.2, rotY: Math.PI / 2 },
  ];
  gratePositions.forEach(({ x, z, rotY }) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.22), darkMetalMat);
    g.add(frame);
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.034, 0.18), grateMat);
      bar.position.x = i * 0.095;
      g.add(bar);
    }
    g.position.set(x, 0.016, z);
    g.rotation.y = rotY;
    group.add(g);
  });

  // =========================================================================
  // 4. CUSTOMER PARKING SPACE (停车位 + 车挡)
  // =========================================================================
  const lineMat = createToonMat(0xdce3ef, { soft: true });
  // Parking bay located at front-left apron: x in [-6.55, -4.25], z in [0.22, 2.0]
  const parkLines = [
    { w: 0.06, d: 1.75, x: -6.55, z: 1.1 },
    { w: 0.06, d: 1.75, x: -4.25, z: 1.1 },
    { w: 2.36, d: 0.06, x: -5.4, z: 0.22 },
  ];
  parkLines.forEach((l) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(l.w, 0.008, l.d), lineMat);
    m.position.set(l.x, 0.178, l.z);
    group.add(m);
  });

  // Concrete wheel stops (車止め)
  const wheelStopMat = createToonMat(0x9aa6b8);
  const yellowStripeMat = createToonMat(0xf4c430);
  [-5.9, -4.9].forEach((wx) => {
    const stop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.14), wheelStopMat);
    stop.position.set(wx, 0.22, 0.45);
    addInkEdges(stop, 0x1a2236, 25, 0.65);
    group.add(stop);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.104, 0.144), yellowStripeMat);
    stripe.position.set(wx, 0.22, 0.45);
    group.add(stripe);
  });

  // Curb ramp cutout visual hint at front of parking bay
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.22), curbSideMat);
  ramp.position.set(-5.4, 0.07, 2.26);
  ramp.rotation.x = 0.42;
  group.add(ramp);

  // =========================================================================
  // 5. CONVENIENCE STORE BUILDING SHELL
  //    Footprint: x in [-5.6, 1.2], z in [-5.8, -0.4], floor y = 0.16, roof y = 3.66
  // =========================================================================
  const wallTex = createWallTileTexture();
  const extWallMat = createToonMat(0xcbd3e0, { map: wallTex });
  const intWallMat = createToonMat(0xf7efe0, { soft: true });
  const trimDarkMat = createToonMat(0x232c40);
  const frameSilverMat = createToonMat(0x9ba7ba);
  const roofMat = createToonMat(0x3b465c);

  const addBox = (w, h, d, x, y, z, mat, edges = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (edges) addInkEdges(m, 0x12192b, 22, 0.72);
    group.add(m);
    return m;
  };

  // Back solid wall (z = -5.8)
  addBox(6.8, 3.5, 0.22, -2.2, 1.91, -5.69, extWallMat);
  // Warm interior backing on back wall
  const backInner = new THREE.Mesh(new THREE.PlaneGeometry(6.48, 3.32), intWallMat);
  backInner.position.set(-2.2, 1.88, -5.56);
  group.add(backInner);

  // Left alley solid wall (x = -5.6)
  addBox(0.22, 3.5, 5.4, -5.49, 1.91, -3.1, extWallMat);
  const leftInner = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 3.32), intWallMat);
  leftInner.rotation.y = Math.PI / 2;
  leftInner.position.set(-5.36, 1.88, -3.1);
  group.add(leftInner);

  // Right rear solid wall (x = 1.2, z in [-5.8, -2.95])
  addBox(0.22, 3.5, 2.85, 1.09, 1.91, -4.375, extWallMat);
  const rightInner = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 3.32), intWallMat);
  rightInner.rotation.y = -Math.PI / 2;
  rightInner.position.set(0.96, 1.88, -4.375);
  group.add(rightInner);

  // Structural corner pillars
  addBox(0.24, 3.5, 0.24, 1.08, 1.91, -0.52, extWallMat); // Front-right corner
  addBox(0.24, 3.5, 0.24, -5.48, 1.91, -0.52, extWallMat); // Front-left corner

  // Low exterior knee-walls under showcase windows
  addBox(3.26, 0.42, 0.18, -3.76, 0.37, -0.49, extWallMat); // Front-left sill
  addBox(1.16, 0.42, 0.18, 0.41, 0.37, -0.49, extWallMat);  // Front-right sill
  addBox(0.18, 0.42, 2.38, 1.11, 0.37, -1.78, extWallMat);  // Right-side sill

  // Upper transom header bar above windows
  addBox(6.8, 0.78, 0.22, -2.2, 3.27, -0.51, extWallMat);
  addBox(0.22, 0.78, 2.55, 1.09, 3.27, -1.75, extWallMat);

  // Roof slab + parapet walls
  addBox(6.86, 0.18, 5.46, -2.2, 3.66, -3.1, roofMat);
  addBox(6.92, 0.36, 0.16, -2.2, 3.88, -5.75, concreteMat); // Back parapet
  addBox(0.16, 0.36, 5.46, -5.58, 3.88, -3.1, concreteMat); // Left parapet
  addBox(0.16, 0.36, 5.46, 1.18, 3.88, -3.1, concreteMat);  // Right parapet
  addBox(6.92, 0.36, 0.16, -2.2, 3.88, -0.45, concreteMat); // Front parapet

  // Rooftop HVAC unit, vents & pipes (adds miniature model richness from high angles!)
  const hvac = addBox(1.35, 0.62, 0.95, -3.8, 4.05, -4.3, createToonMat(0x7c899e));
  const hvacGrille = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.04), darkMetalMat);
  hvacGrille.position.set(-0.25, 0, 0.48);
  hvac.add(hvacGrille);
  addBox(0.75, 0.48, 0.68, -2.2, 3.98, -4.6, createToonMat(0x69768c));
  // Exhaust pipe
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.75, 10),
    createToonMat(0x8c97aa)
  );
  pipe.position.set(-1.1, 4.1, -4.9);
  addInkEdges(pipe, 0x12192b, 30, 0.6);
  group.add(pipe);
  // Roof rainwater downspout running down the back-left alley corner
  const downspout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 3.65, 8),
    createToonMat(0x525e73)
  );
  downspout.position.set(-5.64, 1.98, -5.55);
  group.add(downspout);

  // =========================================================================
  // 6. ILLUMINATED FASCIA CANOPY & SIGNS (便利店招牌 & 屋檐雨棚)
  // =========================================================================
  const canopyGroup = new THREE.Group();
  const canopyTrimMat = createToonMat(0x283247);
  const canopyUnderMat = createToonMat(0xeef2f7, { soft: true });

  // Main overhanging canopy roof box (covers front + right corner)
  const frontCanopy = new THREE.Mesh(new THREE.BoxGeometry(7.52, 0.84, 1.06), canopyTrimMat);
  frontCanopy.position.set(-1.92, 3.28, 0.04);
  frontCanopy.castShadow = true;
  addInkEdges(frontCanopy, 0x0e1424, 22, 0.85);
  canopyGroup.add(frontCanopy);

  const rightCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.84, 5.42), canopyTrimMat);
  rightCanopy.position.set(1.48, 3.28, -3.12);
  rightCanopy.castShadow = true;
  addInkEdges(rightCanopy, 0x0e1424, 22, 0.85);
  canopyGroup.add(rightCanopy);

  // Glowing front fascia sign panel
  const fasciaFrontTex = createFasciaTexture();
  const fasciaFrontMat = new THREE.MeshBasicMaterial({ map: fasciaFrontTex });
  animated.fasciaFrontMat = fasciaFrontMat;
  const frontSignPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.44, 0.76), fasciaFrontMat);
  frontSignPanel.position.set(-1.92, 3.28, 0.58);
  canopyGroup.add(frontSignPanel);

  // Glowing right side fascia sign panel
  const fasciaSideTex = createSideFasciaTexture();
  const fasciaSideMat = new THREE.MeshBasicMaterial({ map: fasciaSideTex });
  const rightSignPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.32, 0.76), fasciaSideMat);
  rightSignPanel.rotation.y = Math.PI / 2;
  rightSignPanel.position.set(1.85, 3.28, -2.59);
  canopyGroup.add(rightSignPanel);

  // Left side small fascia return
  const leftSignPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.76), fasciaSideMat);
  leftSignPanel.rotation.y = -Math.PI / 2;
  leftSignPanel.position.set(-5.69, 3.28, 0.04);
  canopyGroup.add(leftSignPanel);

  // Under-canopy bright LED soffit strips
  const ledMat = createEmissiveMat(0xfff5de, 1.15);
  [-4.2, -1.9, 0.4].forEach((lx) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.03, 0.24), ledMat);
    led.position.set(lx, 2.85, 0.08);
    canopyGroup.add(led);
  });
  [-1.2, -3.6].forEach((lz) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 1.35), ledMat);
    led.position.set(1.48, 2.85, lz);
    canopyGroup.add(led);
  });

  // Under-canopy white soffit ceiling
  const soffitFront = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 0.96), canopyUnderMat);
  soffitFront.rotation.x = Math.PI / 2;
  soffitFront.position.set(-1.92, 2.855, 0.04);
  canopyGroup.add(soffitFront);

  group.add(canopyGroup);

  // Protruding Vertical Corner Neon Sign (mounted on right wall)
  const vSignGroup = new THREE.Group();
  const vSignTex = createVerticalSignTexture();
  const vSignMat = new THREE.MeshBasicMaterial({ map: vSignTex });
  animated.verticalSignMat = vSignMat;
  const vSignBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.85, 0.68),
    [vSignMat, vSignMat, canopyTrimMat, canopyTrimMat, canopyTrimMat, canopyTrimMat]
  );
  addInkEdges(vSignBox, 0x0f1526, 25, 0.85);
  vSignGroup.add(vSignBox);
  // Support brackets
  [-0.58, 0.58].forEach((by) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.45), darkMetalMat);
    br.position.set(0, by, -0.48);
    vSignGroup.add(br);
  });
  vSignGroup.position.set(1.62, 2.22, -3.05);
  vSignGroup.rotation.y = Math.PI / 2;
  group.add(vSignGroup);

  // =========================================================================
  // 7. STOREFRONT GLASS WINDOWS (WITH RAIN-STREAKED SHADER) & POSTERS
  // =========================================================================
  const rainGlassMat = createRainGlassMaterial();
  animated.rainGlassMat = rainGlassMat;

  const addWindowPane = (w, h, x, y, z, rotY = 0) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), rainGlassMat);
    pane.position.set(x, y, z);
    pane.rotation.y = rotY;
    pane.renderOrder = 5;
    group.add(pane);
    return pane;
  };

  // Front-left huge glass window (x in [-5.36, -2.14], y in [0.58, 2.86])
  addWindowPane(3.22, 2.28, -3.75, 1.72, -0.45, 0);
  // Aluminum mullions for front-left window
  addBox(0.06, 2.3, 0.08, -3.75, 1.72, -0.45, frameSilverMat, false);
  addBox(3.26, 0.06, 0.09, -3.75, 0.59, -0.45, frameSilverMat, false);
  addBox(3.26, 0.06, 0.09, -3.75, 2.85, -0.45, frameSilverMat, false);

  // Front-right glass window (x in [-0.16, 0.96], y in [0.58, 2.86])
  addWindowPane(1.12, 2.28, 0.4, 1.72, -0.45, 0);
  addBox(1.16, 0.06, 0.09, 0.4, 0.59, -0.45, frameSilverMat, false);
  addBox(1.16, 0.06, 0.09, 0.4, 2.85, -0.45, frameSilverMat, false);

  // Right-side huge glass window (z in [-2.95, -0.64], y in [0.58, 2.86])
  addWindowPane(2.31, 2.28, 1.14, 1.72, -1.795, Math.PI / 2);
  addBox(0.08, 2.3, 0.06, 1.14, 1.72, -1.795, frameSilverMat, false);
  addBox(0.09, 0.06, 2.34, 1.14, 0.59, -1.795, frameSilverMat, false);
  addBox(0.09, 0.06, 2.34, 1.14, 2.85, -1.795, frameSilverMat, false);

  // Window promotional posters (small, positioned cleanly near edges so view inside stays wide open)
  const poster1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.72),
    new THREE.MeshBasicMaterial({ map: createPosterTexture('おでん', 'あったか ¥90~', '#fff6dc', '#e65c2e'), side: THREE.DoubleSide })
  );
  poster1.position.set(-4.95, 1.55, -0.48);
  group.add(poster1);

  const poster2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.68),
    new THREE.MeshBasicMaterial({ map: createPosterTexture('COFFEE', '淹れたて ¥120', '#f4eadc', '#5c3a21'), side: THREE.DoubleSide })
  );
  poster2.position.set(0.66, 1.55, -0.48);
  group.add(poster2);

  // =========================================================================
  // 8. AUTOMATIC SLIDING GLASS DOORS (自动门) & DOORMAT (门口地垫)
  // =========================================================================
  // Doorway opening: x in [-2.14, -0.16] (width 1.98), y in [0.16, 2.66]
  // Door header frame & motion sensor
  addBox(2.04, 0.14, 0.14, -1.15, 2.74, -0.45, trimDarkMat);
  const sensor = addBox(0.32, 0.07, 0.12, -1.15, 2.81, -0.36, darkMetalMat, false);
  const sensorLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.02, 0.02),
    createEmissiveMat(0x22e878, 1.2)
  );
  sensorLed.position.set(0, -0.01, 0.065);
  sensor.add(sensorLed);

  // Side vertical door posts
  addBox(0.08, 2.66, 0.12, -2.14, 1.49, -0.45, frameSilverMat, false);
  addBox(0.08, 2.66, 0.12, -0.16, 1.49, -0.45, frameSilverMat, false);

  const buildDoorLeaf = () => {
    const leaf = new THREE.Group();
    const w = 0.96;
    const h = 2.48;
    // Aluminum perimeter frame
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.05), frameSilverMat);
    topBar.position.y = h / 2 - 0.035;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.05), frameSilverMat);
    botBar.position.y = -h / 2 + 0.07;
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.05), frameSilverMat);
    leftBar.position.x = -w / 2 + 0.03;
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.05), frameSilverMat);
    rightBar.position.x = w / 2 - 0.03;
    leaf.add(topBar, botBar, leftBar, rightBar);

    // Glass sheet
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.2), rainGlassMat);
    glass.renderOrder = 6;
    leaf.add(glass);

    // Konbini horizontal safety decal strip at waist height
    const strip1 = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.14, 0.045),
      createEmissiveMat(0x129954, 0.95, { side: THREE.DoubleSide })
    );
    strip1.position.set(0, -0.08, 0.028);
    const strip2 = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.14, 0.03),
      createEmissiveMat(0xff7a1f, 0.95, { side: THREE.DoubleSide })
    );
    strip2.position.set(0, -0.02, 0.028);
    leaf.add(strip1, strip2);
    return leaf;
  };

  const doorLeft = buildDoorLeaf();
  doorLeft.position.set(-1.63, 1.42, -0.43);
  group.add(doorLeft);
  animated.doorLeft = doorLeft;

  const doorRight = buildDoorLeaf();
  doorRight.position.set(-0.67, 1.42, -0.43);
  group.add(doorRight);
  animated.doorRight = doorRight;

  // Entrance Doormat (门口地垫)
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.022, 0.78),
    createToonMat(0xffffff, { map: createDoormatTexture(), soft: true })
  );
  doormat.position.set(-1.15, 0.175, 0.06);
  addInkEdges(doormat, 0x111726, 25, 0.6);
  group.add(doormat);

  return { group, animated };
}
