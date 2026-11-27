import * as THREE from 'three';
import {
  toonMat,
  applyAnimeInk,
  createKonbiniFasciaTexture,
  createWallTileTexture,
  createInteriorFloorTexture,
  createPosterTexture
} from './materials.js';

// 1. DIORAMA COLLECTIBLE SQUARE BASE + WET CORNER STREETS + PUDDLES + DRAINS + CROSSWALK
export function buildDioramaBase(animatedRefs) {
  const group = new THREE.Group();

  // Collectible outer plinth frame (17.2 x 1.3 x 17.2)
  const plinthMat = toonMat(0x161f30);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(17.2, 1.3, 17.2), plinthMat);
  plinth.position.set(0, -0.75, 0);
  plinth.receiveShadow = true;
  plinth.userData.outlineThickness = 0.045;
  group.add(plinth);

  // Decorative warm brass/dark rim trim around the diorama base
  const trimMat = toonMat(0x2a3954);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(16.9, 0.25, 16.9), trimMat);
  trim.position.set(0, -0.05, 0);
  group.add(trim);

  // Wet dark-blue asphalt street surface (16.6 x 0.22 x 16.6)
  const asphaltMat = toonMat(0x1d273b);
  const asphalt = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.22, 16.6), asphaltMat);
  asphalt.position.set(0, -0.01, 0);
  asphalt.receiveShadow = true;
  group.add(asphalt);

  // Raised corner sidewalk platform for Konbini & Alley (X: -8.3 to +3.4, Z: -8.3 to +3.4)
  // Leaves an L-shaped street on South (Z: +3.4 to +8.3) and East (X: +3.4 to +8.3)
  const sidewalkMat = toonMat(0x4b5870);
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.18, 11.7), sidewalkMat);
  sidewalk.position.set(-2.45, 0.14, -2.45);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Sidewalk curb stones along South (Z = 3.4) and East (X = 3.4) edges
  const curbMat = toonMat(0x74849e);
  for (let i = 0; i < 12; i++) {
    const curbS = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.21, 0.18), curbMat);
    curbS.position.set(-7.8 + i * 0.97, 0.145, 3.38);
    group.add(curbS);

    const curbE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.21, 0.94), curbMat);
    curbE.position.set(3.38, 0.145, -7.8 + i * 0.97);
    group.add(curbE);
  }

  // Yellow Japanese tactile paving (tenji blocks) along the sidewalk edges
  const tactileMat = toonMat(0xeab308);
  for (let i = 0; i < 20; i++) {
    const tacS = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.34), tactileMat);
    tacS.position.set(-7.4 + i * 0.52, 0.24, 2.85);
    tacS.userData.noCrease = true;
    group.add(tacS);
  }
  for (let i = 0; i < 18; i++) {
    const tacE = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.46), tactileMat);
    tacE.position.set(2.85, 0.24, -6.8 + i * 0.52);
    tacE.userData.noCrease = true;
    group.add(tacE);
  }

  // Drainage gutters & metallic grates along the street curb
  const gutterMat = toonMat(0x131a29);
  const grateMat = toonMat(0x64748b);
  const gratePositions = [
    { x: -5.2, z: 3.62, rot: 0 },
    { x: -0.4, z: 3.62, rot: 0 },
    { x: 3.62, z: -4.2, rot: Math.PI / 2 },
    { x: 3.62, z: 0.8, rot: Math.PI / 2 }
  ];
  gratePositions.forEach((gp) => {
    const gGroup = new THREE.Group();
    const pit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.36), gutterMat);
    gGroup.add(pit);
    for (let s = -3; s <= 3; s++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.32), grateMat);
      bar.position.x = s * 0.11;
      gGroup.add(bar);
    }
    gGroup.position.set(gp.x, 0.11, gp.z);
    gGroup.rotation.y = gp.rot;
    group.add(gGroup);
  });

  // Reflective Wet Crosswalk Stripes (South road & East road intersection)
  const stripeMat = toonMat(0xdbeafe, {
    emissive: 0x3b82f6,
    emissiveIntensity: 0.16
  });
  // East-West crosswalk across the East road (at Z = 4.2 to 7.4, X = 2.8)
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.02, 0.36), stripeMat);
    stripe.position.set(2.4, 0.11, 4.15 + i * 0.68);
    stripe.userData.noOutline = true;
    group.add(stripe);
  }
  // North-South crosswalk across the North-East road (at X = 4.2 to 7.6, Z = 2.6)
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 1.75), stripeMat);
    stripe.position.set(4.15 + i * 0.68, 0.11, 2.4);
    stripe.userData.noOutline = true;
    group.add(stripe);
  }

  // Stop lines & road lane markings
  const lineMat = toonMat(0xcbd5e1);
  const stopLine1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 3.8), lineMat);
  stopLine1.position.set(0.8, 0.11, 5.8);
  stopLine1.userData.noOutline = true;
  group.add(stopLine1);

  const centerDashMat = toonMat(0xf59e0b, { emissive: 0xd97706, emissiveIntensity: 0.2 });
  for (let i = 0; i < 4; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.018, 0.16), centerDashMat);
    dash.position.set(-7.2 + i * 1.9, 0.11, 5.95);
    dash.userData.noOutline = true;
    group.add(dash);
  }

  // Dedicated Konbini Parking Space ("P" + wheel stops on East side X: 4.0..7.7, Z: -7.5..-1.5)
  const parkingZone = new THREE.Group();
  const parkLineMat = toonMat(0xe2e8f0, { emissive: 0x38bdf8, emissiveIntensity: 0.12 });
  const bayZ = [-5.8, -3.1];
  bayZ.forEach((bz) => {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.018, 0.12), parkLineMat);
    topBar.position.set(5.7, 0.11, bz - 1.15);
    topBar.userData.noOutline = true;
    parkingZone.add(topBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.018, 0.12), parkLineMat);
    botBar.position.set(5.7, 0.11, bz + 1.15);
    botBar.userData.noOutline = true;
    parkingZone.add(botBar);

    // Concrete wheel chocks / wheel stops with yellow reflective strips
    const chockA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.65), curbMat);
    chockA.position.set(4.35, 0.16, bz - 0.55);
    parkingZone.add(chockA);

    const chockB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.65), curbMat);
    chockB.position.set(4.35, 0.16, bz + 0.55);
    parkingZone.add(chockB);

    const reflA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.25), tactileMat);
    reflA.position.set(4.35, 0.18, bz - 0.55);
    parkingZone.add(reflA);

    const reflB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.25), tactileMat);
    reflB.position.set(4.35, 0.18, bz + 0.55);
    parkingZone.add(reflB);
  });
  group.add(parkingZone);

  // Alleyway pavement stones (West side X: -7.8..-4.2, Z: -7.8..2.6)
  const alleySlabMat = toonMat(0x364156);
  for (let r = 0; r < 8; r++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.92), alleySlabMat);
    slab.position.set(-6.05, 0.235, -5.8 + r * 1.18);
    group.add(slab);
  }

  // Animated Neon-Reflective Rain Puddles on Asphalt & Sidewalk
  const puddleUniforms = {
    uTime: { value: 0 }
  };
  animatedRefs.puddleUniforms = puddleUniforms;

  const puddleShaderMat = new THREE.ShaderMaterial({
    uniforms: puddleUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vec2 c = vUv * 2.0 - 1.0;
        float dist = length(c);
        if (dist > 1.0) discard;
        float edge = smoothstep(1.0, 0.68, dist);

        // Concentric raindrop ripple interference inside puddle
        float r1 = sin(length(vWorldPos.xz * 4.5 - vec2(0.5, 1.2)) * 12.0 - uTime * 7.5);
        float r2 = sin(length(vWorldPos.xz * 5.2 + vec2(2.1, -1.7)) * 14.0 - uTime * 8.2);
        float ripple = (r1 + r2) * 0.5;

        // Warm konbini neon reflection + cool night cyan reflection
        vec3 warmNeon = vec3(1.0, 0.62, 0.24);
        vec3 greenNeon = vec3(0.1, 0.85, 0.52);
        vec3 coolNight = vec3(0.22, 0.48, 0.88);

        float warmMask = smoothstep(5.5, -1.5, length(vWorldPos.xz - vec2(-0.5, 2.2)));
        float greenMask = smoothstep(6.0, 0.0, length(vWorldPos.xz - vec2(2.5, 3.2)));

        vec3 col = mix(coolNight, warmNeon, warmMask * 0.85);
        col = mix(col, greenNeon, greenMask * 0.35);
        col += vec3(0.28, 0.42, 0.65) * step(0.68, ripple) * 0.45;

        gl_FragColor = vec4(col, edge * 0.62);
      }
    `
  });
  puddleShaderMat.userData.noOutline = true;

  const puddleConfigs = [
    { x: -1.2, z: 4.55, y: 0.115, sx: 3.6, sz: 1.85 },
    { x: -5.3, z: 6.45, y: 0.115, sx: 2.9, sz: 1.55 },
    { x: 5.4, z: 5.25, y: 0.115, sx: 2.8, sz: 2.1 },
    { x: 5.6, z: -1.4, y: 0.115, sx: 2.4, sz: 2.6 },
    { x: -0.4, z: 2.15, y: 0.242, sx: 2.4, sz: 1.15 },
    { x: -5.9, z: 0.8, y: 0.252, sx: 1.5, sz: 1.8 }
  ];
  puddleConfigs.forEach((p) => {
    const puddle = new THREE.Mesh(new THREE.PlaneGeometry(p.sx, p.sz), puddleShaderMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(p.x, p.y, p.z);
    puddle.userData.noOutline = true;
    group.add(puddle);
  });

  applyAnimeInk(group, 0.022, true);
  return group;
}

// 2. KONBINI BUILDING + FULL BRIGHT WARM INTERIOR + SLIDING DOORS + RAINY WINDOWS
export function buildKonbini(animatedRefs) {
  const konbini = new THREE.Group();
  // Position konbini at visual center of the corner platform
  // Building footprint: X from -4.3 to +2.5 (width 6.8), Z from -5.4 to +1.0 (depth 6.4), height 4.1
  const bx = -0.9;
  const bz = -2.2;
  konbini.position.set(bx, 0.23, bz);

  const wallTileTex = createWallTileTexture('#dfd7c8', '#a39b8b');
  const wallMat = toonMat(0xe5dec9, { map: wallTileTex });
  const darkFrameMat = toonMat(0x1f293d);
  const interiorWallMat = toonMat(0xfff5e1, {
    emissive: 0xffd28a,
    emissiveIntensity: 0.25
  });

  // 2.1 Bright checkered interior floor
  const floorTex = createInteriorFloorTexture();
  const intFloorMat = toonMat(0xfff8eb, {
    map: floorTex,
    emissive: 0xffcf7d,
    emissiveIntensity: 0.28
  });
  const intFloor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 6.2), intFloorMat);
  intFloor.position.set(0, 0.04, 0);
  intFloor.receiveShadow = true;
  konbini.add(intFloor);

  // 2.2 Back Wall (North, Z = -3.05) & West Wall (Left, X = -3.35)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 0.22), wallMat);
  backWall.position.set(0, 1.9, -3.05);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  konbini.add(backWall);

  const backWallInner = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.6, 0.05), interiorWallMat);
  backWallInner.position.set(0, 1.85, -2.91);
  backWallInner.userData.noOutline = true;
  konbini.add(backWallInner);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 6.3), wallMat);
  westWall.position.set(-3.3, 1.9, 0);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  konbini.add(westWall);

  const westWallInner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.6, 6.0), interiorWallMat);
  westWallInner.position.set(-3.15, 1.85, 0);
  westWallInner.userData.noOutline = true;
  konbini.add(westWallInner);

  // 2.3 Front (South, Z = +3.05) and Right (East, X = +3.3) Large Glass Curtain Wall Structure
  // Low knee wall under the display windows + pillars
  const kneeWallFrontL = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 0.22), wallMat);
  kneeWallFrontL.position.set(-2.32, 0.275, 3.05);
  konbini.add(kneeWallFrontL);

  const kneeWallFrontR = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 0.22), wallMat);
  kneeWallFrontR.position.set(2.32, 0.275, 3.05);
  konbini.add(kneeWallFrontR);

  const kneeWallEast = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 6.2), wallMat);
  kneeWallEast.position.set(3.3, 0.275, 0);
  konbini.add(kneeWallEast);

  // Corner & Window Mullion Pillars
  const pillarPositions = [
    [-3.3, 3.05],
    [-1.25, 3.05],
    [1.25, 3.05],
    [3.3, 3.05],
    [3.3, 0.95],
    [3.3, -1.05],
    [3.3, -3.05]
  ];
  pillarPositions.forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), darkFrameMat);
    col.position.set(px, 1.9, pz);
    konbini.add(col);
  });

  // Upper lintel beams above windows
  const lintelFront = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.65, 0.24), wallMat);
  lintelFront.position.set(0, 3.48, 3.05);
  konbini.add(lintelFront);

  const lintelEast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 6.3), wallMat);
  lintelEast.position.set(3.3, 3.48, 0);
  konbini.add(lintelEast);

  // 2.4 Roof Slab, Parapet & Glowing Konbini Fascia Signboard (South & East wrap-around)
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.28, 6.65), toonMat(0x334155));
  roofSlab.position.set(0, 3.92, 0);
  roofSlab.castShadow = true;
  konbini.add(roofSlab);

  const fasciaTex = createKonbiniFasciaTexture();
  const fasciaMat = toonMat(0xffffff, {
    map: fasciaTex,
    emissiveMap: fasciaTex,
    emissive: 0xfff3d6,
    emissiveIntensity: 0.92
  });
  animatedRefs.fasciaMat = fasciaMat;

  // Front Fascia Lightbox
  const fasciaFront = new THREE.Mesh(new THREE.BoxGeometry(7.16, 0.86, 0.18), fasciaMat);
  fasciaFront.position.set(0, 3.72, 3.32);
  konbini.add(fasciaFront);

  // East Fascia Lightbox
  const fasciaEast = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.86, 6.72), fasciaMat);
  fasciaEast.position.set(3.52, 3.72, 0);
  konbini.add(fasciaEast);

  // West & North Parapet Trim
  const parapetWest = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 6.7), darkFrameMat);
  parapetWest.position.set(-3.45, 3.7, 0);
  konbini.add(parapetWest);

  // 2.5 Eaves Awning / Rain Canopy over Front & East Windows + Dripping Edge
  const awningGroup = new THREE.Group();
  const awningStripeColors = [0x0f766e, 0xf8fafc];
  for (let i = 0; i < 14; i++) {
    const stripeMat = toonMat(awningStripeColors[i % 2]);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.08, 0.95), stripeMat);
    seg.position.set(-3.3 + i * 0.51, 2.98, 3.62);
    seg.rotation.x = 0.24;
    awningGroup.add(seg);
  }
  for (let i = 0; i < 12; i++) {
    const stripeMat = toonMat(awningStripeColors[i % 2]);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.52), stripeMat);
    seg.position.set(3.82, 2.98, -2.85 + i * 0.52);
    seg.rotation.z = -0.24;
    awningGroup.add(seg);
  }
  konbini.add(awningGroup);

  // Entrance Doormat in front of Automatic Doors
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.03, 0.92),
    toonMat(0x1e3a5f)
  );
  matMesh.position.set(0, 0.02, 3.65);
  konbini.add(matMesh);
  const matBorder = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.035, 0.74),
    toonMat(0x047857)
  );
  matBorder.position.set(0, 0.022, 3.65);
  konbini.add(matBorder);

  // ---------------- 3. RICH KONBINI INTERIOR FURNISHINGS ---------------- //
  const interior = new THREE.Group();

  // 3.1 Glowing Ceiling Light Boxes & Hanging Category Signs
  const ceilingLightMat = toonMat(0xffffff, {
    emissive: 0xfff0c2,
    emissiveIntensity: 1.2,
    noOutline: true
  });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.42), ceilingLightMat);
      tube.position.set(-1.5 + c * 3.0, 3.68, -1.8 + r * 1.8);
      tube.userData.noOutline = true;
      interior.add(tube);
    }
  }

  // Hanging Aisle Lightboxes inside the store
  const signColors = [0x16a34a, 0xea580c, 0x2563eb];
  for (let i = 0; i < 3; i++) {
    const hSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.34, 0.08),
      toonMat(signColors[i], { emissive: signColors[i], emissiveIntensity: 0.55 })
    );
    hSign.position.set(-0.6 + i * 1.35, 3.15, -0.3 + (i % 2) * 0.9);
    interior.add(hSign);
  }

  // 3.2 Back Wall Walk-in Illuminated Beverage Coolers (Chilled Drinks Cabinet)
  const coolerGroup = new THREE.Group();
  const coolerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 2.75, 0.65),
    toonMat(0x1e293b)
  );
  coolerFrame.position.set(0.85, 1.4, -2.55);
  coolerGroup.add(coolerFrame);

  const coolerBackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(4.25, 2.48, 0.08),
    toonMat(0xe0f2fe, { emissive: 0xbae6fd, emissiveIntensity: 0.85, noOutline: true })
  );
  coolerBackGlow.position.set(0.85, 1.42, -2.76);
  coolerGroup.add(coolerBackGlow);

  const bottlePalette = [0x22c55e, 0xef4444, 0x3b82f6, 0xf59e0b, 0xa855f7, 0xec4899, 0x14b8a6];
  for (let shelfIdx = 0; shelfIdx < 5; shelfIdx++) {
    const sy = 0.42 + shelfIdx * 0.48;
    const shelfBoard = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.04, 0.48),
      toonMat(0xcbd5e1)
    );
    shelfBoard.position.set(0.85, sy, -2.52);
    coolerGroup.add(shelfBoard);

    for (let b = 0; b < 18; b++) {
      const bColor = bottlePalette[(shelfIdx * 3 + b) % bottlePalette.length];
      const bottle = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.32, 0.16),
        toonMat(bColor, { emissive: bColor, emissiveIntensity: 0.25 })
      );
      bottle.position.set(-1.12 + b * 0.23, sy + 0.18, -2.46);
      bottle.userData.noCrease = true;
      coolerGroup.add(bottle);
    }
  }
  interior.add(coolerGroup);

  // 3.3 Back-Left Staff Room Door & Parcel Storage Lockers (储物柜与后场门)
  const backDoorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.35, 0.12),
    toonMat(0x475569)
  );
  backDoorFrame.position.set(-2.35, 1.2, -2.85);
  interior.add(backDoorFrame);

  const backDoorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 2.2, 0.14),
    toonMat(0xe2e8f0)
  );
  backDoorPanel.position.set(-2.35, 1.18, -2.84);
  interior.add(backDoorPanel);

  const doorWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.55, 0.16),
    toonMat(0x93c5fd, { emissive: 0x60a5fa, emissiveIntensity: 0.4 })
  );
  doorWin.position.set(-2.35, 1.65, -2.83);
  interior.add(doorWin);

  // Delivery / Customer Storage Lockers next to back door
  const lockerCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.1, 1.15),
    toonMat(0x0284c7)
  );
  lockerCabinet.position.set(-2.85, 1.08, -1.95);
  interior.add(lockerCabinet);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.42, 0.48),
        toonMat(0xe0f2fe)
      );
      cell.position.set(-2.56, 0.35 + r * 0.48, -2.22 + c * 0.54);
      interior.add(cell);
    }
  }

  // 3.4 East Window Open-Front Bento, Onigiri & Sandwich Showcase (便当与饭团陈列柜)
  const bentoRack = new THREE.Group();
  const bentoBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.82, 3.3),
    toonMat(0xfef3c7)
  );
  bentoBody.position.set(2.62, 0.94, -0.55);
  bentoRack.add(bentoBody);

  const bentoColors = [0xdc2626, 0x16a34a, 0xd97706, 0x2563eb, 0x9333ea];
  for (let tier = 0; tier < 4; tier++) {
    const ty = 0.38 + tier * 0.39;
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.05, 3.12),
      toonMat(0x1e293b)
    );
    tray.position.set(2.55, ty, -0.55);
    bentoRack.add(tray);

    for (let item = 0; item < 9; item++) {
      const iz = -1.95 + item * 0.35;
      if (tier === 2) {
        // Triangular Onigiri rice balls!
        const onigiri = new THREE.Mesh(
          new THREE.ConeGeometry(0.13, 0.2, 3),
          toonMat(0xffffff)
        );
        onigiri.position.set(2.48, ty + 0.12, iz);
        onigiri.rotation.y = Math.PI / 2;
        onigiri.userData.noCrease = true;
        bentoRack.add(onigiri);
      } else {
        // Bento boxes
        const bBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.14, 0.26),
          toonMat(bentoColors[(tier + item) % bentoColors.length])
        );
        bBox.position.set(2.48, ty + 0.1, iz);
        bBox.userData.noCrease = true;
        bentoRack.add(bBox);
      }
    }
  }
  interior.add(bentoRack);

  // 3.5 Two Double-Sided Central Gondola Shelves (整齐排列的货架、零食、日用品)
  const aisleX = [-0.25, 1.25];
  aisleX.forEach((ax, aIdx) => {
    const gondola = new THREE.Group();
    const centerBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.55, 2.75),
      toonMat(0xf8fafc)
    );
    centerBoard.position.set(ax, 0.82, -0.35);
    gondola.add(centerBoard);

    // Top gondola price sign strip
    const topBanner = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.14, 2.78),
      toonMat(aIdx === 0 ? 0xf97316 : 0x10b981)
    );
    topBanner.position.set(ax, 1.62, -0.35);
    gondola.add(topBanner);

    for (let level = 0; level < 4; level++) {
      const ly = 0.25 + level * 0.36;
      const shelfPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.04, 2.72),
        toonMat(0xe2e8f0)
      );
      shelfPlate.position.set(ax, ly, -0.35);
      gondola.add(shelfPlate);

      // Snack boxes & cup noodles on both sides of gondola
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 8; k++) {
          const pColor = bottlePalette[(aIdx * 5 + level * 2 + k) % bottlePalette.length];
          const prod = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.24, 0.25),
            toonMat(pColor)
          );
          prod.position.set(ax + side * 0.19, ly + 0.14, -1.52 + k * 0.33);
          prod.userData.noCrease = true;
          gondola.add(prod);
        }
      }
    }
    interior.add(gondola);
  });

  // 3.6 Ice Cream Chest Freezer near Front-East Window (冰柜)
  const freezerGroup = new THREE.Group();
  const freezerBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.88, 0.92),
    toonMat(0xf8fafc)
  );
  freezerBody.position.set(2.15, 0.46, 1.95);
  freezerGroup.add(freezerBody);

  const freezerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.12, 0.96),
    toonMat(0x0284c7)
  );
  freezerTrim.position.set(2.15, 0.88, 1.95);
  freezerGroup.add(freezerTrim);

  const freezerGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.05, 0.78),
    toonMat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 0.5 })
  );
  freezerGlass.position.set(2.15, 0.95, 1.95);
  freezerGroup.add(freezerGlass);
  interior.add(freezerGroup);

  // 3.7 Magazine Rack along Front-Left Window (杂志架，面朝店内与橱窗)
  const magRack = new THREE.Group();
  const magStand = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.25, 0.48),
    toonMat(0x334155)
  );
  magStand.position.set(-2.22, 0.65, 2.58);
  magRack.add(magStand);

  const magCoverColors = [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899, 0x22c55e, 0xa855f7];
  for (let tier = 0; tier < 3; tier++) {
    for (let m = 0; m < 6; m++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.32, 0.05),
        toonMat(magCoverColors[(tier * 2 + m) % magCoverColors.length])
      );
      book.position.set(-2.9 + m * 0.27, 0.48 + tier * 0.32, 2.32 - tier * 0.08);
      book.rotation.x = 0.22;
      book.userData.noCrease = true;
      magRack.add(book);
    }
  }
  interior.add(magRack);

  // 3.8 Checkout Counter + POS Registers + Fresh Coffee Machine + Steaming Oden Counter
  // Positioned on West side (X = -2.1, Z = -0.7 to +1.6) clearly visible through front door & window
  const counterGroup = new THREE.Group();
  const counterBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.98, 2.65),
    toonMat(0xfef3c7)
  );
  counterBase.position.set(-2.05, 0.5, 0.42);
  counterGroup.add(counterBase);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.08, 2.74),
    toonMat(0xd97706)
  );
  counterTop.position.set(-2.05, 1.02, 0.42);
  counterGroup.add(counterTop);

  // Dual Cash Registers (POS screens facing customer & clerk)
  [-0.35, 0.55].forEach((rz) => {
    const posBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.38),
      toonMat(0x1e293b)
    );
    posBody.position.set(-1.95, 1.22, rz);
    counterGroup.add(posBody);

    const posScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.24, 0.32),
      toonMat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.85 })
    );
    posScreen.position.set(-1.75, 1.25, rz);
    counterGroup.add(posScreen);
  });

  // Self-Serve Konbini Coffee Machine (咖啡机) at South end of counter
  const coffeeMachine = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.68, 0.48),
    toonMat(0x271c19)
  );
  coffeeMachine.position.set(-2.0, 1.38, 1.42);
  counterGroup.add(coffeeMachine);

  const coffeePanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.32, 0.36),
    toonMat(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.65 })
  );
  coffeePanel.position.set(-1.72, 1.48, 1.42);
  counterGroup.add(coffeePanel);

  // Steaming Oden Counter & Hot Snack Warmer (关东煮柜台与炸物保温柜)
  const odenPot = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.22, 0.58),
    toonMat(0x78350f)
  );
  odenPot.position.set(-1.92, 1.15, 0.08);
  counterGroup.add(odenPot);

  const odenBroth = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.24, 0.5),
    toonMat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 0.65 })
  );
  odenBroth.position.set(-1.92, 1.16, 0.08);
  counterGroup.add(odenBroth);

  // Hot snack glass case (Nikuman / Karaage showcase)
  const hotCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.52, 0.46),
    toonMat(0xfef08a, { emissive: 0xf97316, emissiveIntensity: 0.75, transparent: true, opacity: 0.85 })
  );
  hotCase.position.set(-1.92, 1.32, -0.78);
  counterGroup.add(hotCase);

  interior.add(counterGroup);

  // 3.9 Floor Guidance Decals (地面导视：排队脚印与收银引导线)
  const guideMat = toonMat(0x16a34a, { emissive: 0x16a34a, emissiveIntensity: 0.35 });
  const waitLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 1.65), guideMat);
  waitLine.position.set(-1.15, 0.09, 0.42);
  waitLine.userData.noOutline = true;
  interior.add(waitLine);

  const arrowColors = [0xf97316, 0x0ea5e9];
  for (let f = 0; f < 3; f++) {
    const footstep = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.015, 0.28),
      toonMat(arrowColors[f % 2], { emissive: arrowColors[f % 2], emissiveIntensity: 0.3 })
    );
    footstep.position.set(-0.95, 0.09, -0.25 + f * 0.65);
    footstep.userData.noOutline = true;
    interior.add(footstep);
  }

  // 3.10 Promotional Posters in Windows & Interior Wall (宣传海报)
  const odenPosterTex = createPosterTexture('oden');
  const coffeePosterTex = createPosterTexture('coffee');
  const bentoPosterTex = createPosterTexture('bento');

  const posterOden = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.95),
    new THREE.MeshBasicMaterial({ map: odenPosterTex, side: THREE.DoubleSide })
  );
  posterOden.position.set(-2.35, 1.95, 2.91);
  posterOden.userData.noOutline = true;
  interior.add(posterOden);

  const posterCoffee = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.95),
    new THREE.MeshBasicMaterial({ map: coffeePosterTex, side: THREE.DoubleSide })
  );
  posterCoffee.position.set(2.35, 1.95, 2.91);
  posterCoffee.userData.noOutline = true;
  interior.add(posterCoffee);

  const posterBento = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.95),
    new THREE.MeshBasicMaterial({ map: bentoPosterTex, side: THREE.DoubleSide })
  );
  posterBento.position.set(3.16, 1.95, 1.95);
  posterBento.rotation.y = Math.PI / 2;
  posterBento.userData.noOutline = true;
  interior.add(posterBento);

  konbini.add(interior);

  // ---------------- 4. AUTOMATIC SLIDING DOORS + RAIN-STREAKED GLASS WINDOWS ---------------- //
  const glassUniforms = {
    uTime: { value: 0 }
  };
  animatedRefs.glassUniforms = glassUniforms;

  const rainGlassMat = new THREE.ShaderMaterial({
    uniforms: glassUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        // Subtle warm glass tint
        vec3 baseTint = vec3(0.75, 0.9, 1.0);

        // Multiple columns of rain droplets sliding down the glass
        vec2 uv = vUv;
        float cols = 18.0;
        float colId = floor(uv.x * cols);
        float colX = fract(uv.x * cols) - 0.5;

        float speed = 0.35 + hash(vec2(colId, 1.0)) * 0.45;
        float offset = hash(vec2(colId, 2.0)) * 10.0;
        float yFlow = fract(uv.y * 2.2 + uTime * speed + offset);

        // Teardrop shape along vertical column
        float drop = smoothstep(0.24, 0.04, abs(colX)) * smoothstep(0.0, 0.15, yFlow) * smoothstep(0.65, 0.15, yFlow);
        // Secondary finer rain trail
        float colId2 = floor(uv.x * 34.0);
        float colX2 = fract(uv.x * 34.0) - 0.5;
        float yFlow2 = fract(uv.y * 3.5 + uTime * (0.55 + hash(vec2(colId2, 4.0)) * 0.4));
        float drop2 = smoothstep(0.22, 0.05, abs(colX2)) * smoothstep(0.0, 0.2, yFlow2) * smoothstep(0.5, 0.2, yFlow2);

        float streak = clamp(drop + drop2 * 0.7, 0.0, 1.0);
        vec3 col = mix(baseTint, vec3(1.0, 0.97, 0.88), streak * 0.85);
        float alpha = 0.13 + streak * 0.36;

        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  rainGlassMat.userData.noOutline = true;

  // Front Left & Front Right Display Windows
  const winFrontL = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 2.55), rainGlassMat);
  winFrontL.position.set(-2.28, 1.82, 3.06);
  winFrontL.userData.noOutline = true;
  konbini.add(winFrontL);

  const winFrontR = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 2.55), rainGlassMat);
  winFrontR.position.set(2.28, 1.82, 3.06);
  winFrontR.userData.noOutline = true;
  konbini.add(winFrontR);

  // East Side 3 Display Windows
  [-2.05, -0.05, 1.98].forEach((wz) => {
    const winE = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.55), rainGlassMat);
    winE.position.set(3.32, 1.82, wz);
    winE.rotation.y = Math.PI / 2;
    winE.userData.noOutline = true;
    konbini.add(winE);
  });

  // Animated Automatic Sliding Glass Doors (自动门)
  const doorLeftGroup = new THREE.Group();
  const doorRightGroup = new THREE.Group();

  const doorFrameMat = toonMat(0x1e293b);
  const doorDecalMat = toonMat(0x10b981, { emissive: 0x10b981, emissiveIntensity: 0.4 });

  function createDoorLeaf() {
    const leaf = new THREE.Group();
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.07), doorFrameMat);
    topRail.position.y = 2.45;
    leaf.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 0.07), doorFrameMat);
    botRail.position.y = 0.08;
    leaf.add(botRail);

    const sideA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.07), doorFrameMat);
    sideA.position.set(-0.52, 1.25, 0);
    leaf.add(sideA);

    const sideB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.07), doorFrameMat);
    sideB.position.set(0.52, 1.25, 0);
    leaf.add(sideB);

    // Safety waist band stripe ("自動ドア")
    const safetyBar = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.09, 0.08), doorDecalMat);
    safetyBar.position.set(0, 1.15, 0);
    leaf.add(safetyBar);

    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.3), rainGlassMat);
    pane.position.set(0, 1.26, 0);
    pane.userData.noOutline = true;
    leaf.add(pane);

    return leaf;
  }

  const leftLeaf = createDoorLeaf();
  doorLeftGroup.add(leftLeaf);
  doorLeftGroup.position.set(-0.58, 0.05, 3.04);
  konbini.add(doorLeftGroup);

  const rightLeaf = createDoorLeaf();
  doorRightGroup.add(rightLeaf);
  doorRightGroup.position.set(0.58, 0.05, 3.04);
  konbini.add(doorRightGroup);

  animatedRefs.doorLeft = doorLeftGroup;
  animatedRefs.doorRight = doorRightGroup;

  // Apply anime silhouette ink outlines to konbini
  applyAnimeInk(konbini, 0.018, true);
  return konbini;
}
