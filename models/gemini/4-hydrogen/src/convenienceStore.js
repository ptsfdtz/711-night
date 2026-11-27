import * as THREE from 'three';
import {
  createToonMaterial,
  addOutline,
  ANIME_GRADIENT_4,
  ANIME_GRADIENT_INTERIOR,
  createStoreFasciaTexture,
  createPylonSignTexture,
  createInteriorTileTexture,
  createPosterTexture,
  createStaffDoorTexture,
  createMagazineRackTexture,
} from './materials.js';

function createRainGlassMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        // Subtle cool-blue glass tint + fresnel reflection
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - abs(dot(viewDir, normalize(vNormal))), 2.5);

        // Animated downward rain streaks on glass
        vec2 gridUv = vUv * vec2(26.0, 6.0);
        vec2 cell = floor(gridUv);
        vec2 local = fract(gridUv);
        float h = hash(vec2(cell.x, 1.0));
        float speed = 0.65 + h * 0.65;
        float dropY = fract(uTime * speed + h * 7.3);

        float dx = abs(local.x - (0.25 + 0.5 * hash(cell + 2.1)));
        float dy = local.y - (1.0 - dropY);
        float trail = smoothstep(0.08, 0.0, dx) * smoothstep(0.45, 0.0, dy) * step(0.0, dy);
        float head = smoothstep(0.09, 0.02, length(vec2(dx * 1.4, dy)));

        float rainAlpha = clamp(trail * 0.28 + head * 0.48, 0.0, 0.65);
        vec3 glassCol = mix(vec3(0.55, 0.78, 0.96), vec3(0.85, 0.94, 1.0), rainAlpha);

        float alpha = 0.11 + fresnel * 0.22 + rainAlpha * 0.42;
        gl_FragColor = vec4(glassCol, clamp(alpha, 0.08, 0.65));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createConvenienceStore(sharedUniforms) {
  const group = new THREE.Group();
  group.name = 'ConvenienceStore';

  const yFloor = 0.26;
  const wallH = 3.32;
  const yCeil = yFloor + wallH; // 3.58

  const glassMat = createRainGlassMaterial(sharedUniforms);

  const wallExtMat = createToonMaterial({
    color: 0xf4efe6,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x6c8ebf,
    rimStrength: 0.22,
  });

  const wallIntMat = createToonMaterial({
    color: 0xfff8ec,
    gradientMap: ANIME_GRADIENT_INTERIOR,
    emissive: 0x2b2012,
    emissiveIntensity: 0.35,
  });

  const frameMat = createToonMaterial({
    color: 0x262d3d,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x546e96,
    rimStrength: 0.25,
  });

  const roofMat = createToonMaterial({
    color: 0x454e63,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x6b84ad,
    rimStrength: 0.22,
  });

  // --------------------------------------------------------------------------
  // 1. Store Floor Slab & Interior Tiled Floor
  // --------------------------------------------------------------------------
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 0.1, 8.6),
    createToonMaterial({ color: 0xd5dce6, gradientMap: ANIME_GRADIENT_4 })
  );
  slab.position.set(-1.9, 0.21, -2.3);
  slab.receiveShadow = true;
  group.add(slab);

  const floorTex = createInteriorTileTexture();
  const intFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 8.2),
    createToonMaterial({
      color: 0xffffff,
      map: floorTex,
      gradientMap: ANIME_GRADIENT_INTERIOR,
      emissive: 0x332615,
      emissiveIntensity: 0.32,
    })
  );
  intFloor.rotation.x = -Math.PI / 2;
  intFloor.position.set(-1.9, yFloor + 0.005, -2.3);
  intFloor.receiveShadow = true;
  group.add(intFloor);

  // Queue directional footprints on floor in front of cashier
  const footMat = createToonMaterial({
    color: 0x27ae60,
    emissive: 0x165e34,
    emissiveIntensity: 0.4,
    gradientMap: ANIME_GRADIENT_INTERIOR,
  });
  for (let i = 0; i < 3; i++) {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.008, 0.22), footMat);
    marker.position.set(-0.05 - i * 0.65, yFloor + 0.01, -0.75);
    group.add(marker);
  }

  // --------------------------------------------------------------------------
  // 2. Exterior & Interior Walls
  // --------------------------------------------------------------------------
  // Back wall (z = -6.5)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.8, wallH, 0.22), wallExtMat);
  backWall.position.set(-1.9, yFloor + wallH / 2, -6.5);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  addOutline(backWall, 0.018);
  group.add(backWall);

  // Left wall (x = -6.7, facing alley)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, 8.6), wallExtMat);
  leftWall.position.set(-6.7, yFloor + wallH / 2, -2.3);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  addOutline(leftWall, 0.018);
  group.add(leftWall);

  // Right wall back half (x = 2.9, z in [-6.5, -1.8]) - solid for vending machines outside
  const rightBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, 4.7), wallExtMat);
  rightBackWall.position.set(2.9, yFloor + wallH / 2, -4.15);
  rightBackWall.castShadow = true;
  rightBackWall.receiveShadow = true;
  addOutline(rightBackWall, 0.018);
  group.add(rightBackWall);

  // Low knee-wall under front & corner windows
  const frontKnee = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 0.2), frameMat);
  frontKnee.position.set(-3.7, yFloor + 0.175, 1.9);
  group.add(frontKnee);

  const cornerKnee = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 3.8), frameMat);
  cornerKnee.position.set(2.9, yFloor + 0.175, 0.1);
  group.add(cornerKnee);

  // Storefront corner & window mullions
  const mullionPositions = [
    [-6.65, 1.9], [-4.5, 1.9], [-2.5, 1.9], [-0.6, 1.9],
    [1.85, 1.9], [2.9, 1.9], [2.9, 0.0], [2.9, -1.8],
  ];
  for (const [mx, mz] of mullionPositions) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallH, 0.14), frameMat);
    col.position.set(mx, yFloor + wallH / 2, mz);
    addOutline(col, 0.012);
    group.add(col);
  }

  // Transom beam above front window & doors
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.45, 0.22), frameMat);
  frontHeader.position.set(-1.9, yCeil - 0.225, 1.9);
  group.add(frontHeader);

  const rightHeader = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 3.8), frameMat);
  rightHeader.position.set(2.9, yCeil - 0.225, 0.1);
  group.add(rightHeader);

  // Front glass window (x in [-6.6, -0.6])
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.95, 2.55), glassMat);
  frontGlass.position.set(-3.62, yFloor + 1.62, 1.9);
  group.add(frontGlass);

  // Right corner glass window (x = 2.9, z in [-1.8, 1.85])
  const cornerGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.65, 2.55), glassMat);
  cornerGlass.rotation.y = Math.PI / 2;
  cornerGlass.position.set(2.9, yFloor + 1.62, 0.02);
  group.add(cornerGlass);

  // --------------------------------------------------------------------------
  // 3. Automatic Sliding Glass Doors (Animated!)
  // --------------------------------------------------------------------------
  const doorLeft = new THREE.Group();
  const doorRight = new THREE.Group();

  const buildDoorLeaf = (targetGroup) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 2.68), glassMat);
    targetGroup.add(pane);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.06), frameMat);
    frameTop.position.y = 1.32;
    targetGroup.add(frameTop);

    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.06), frameMat);
    frameBot.position.y = -1.3;
    targetGroup.add(frameBot);

    // Safety decal stripes (orange & green)
    const stripeO = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.06, 0.03),
      createToonMaterial({ color: 0xff7b29, emissive: 0x803505, emissiveIntensity: 0.4 })
    );
    stripeO.position.y = -0.15;
    targetGroup.add(stripeO);

    const stripeG = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.06, 0.03),
      createToonMaterial({ color: 0x27ae60, emissive: 0x10552c, emissiveIntensity: 0.4 })
    );
    stripeG.position.y = -0.23;
    targetGroup.add(stripeG);
  };

  buildDoorLeaf(doorLeft);
  buildDoorLeaf(doorRight);

  const doorClosedLeftX = 0.02;
  const doorClosedRightX = 1.22;
  doorLeft.position.set(doorClosedLeftX, yFloor + 1.38, 1.9);
  doorRight.position.set(doorClosedRightX, yFloor + 1.38, 1.9);
  group.add(doorLeft, doorRight);

  // Door motion sensor box above entrance
  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.18), frameMat);
  sensorBox.position.set(0.62, yFloor + 2.95, 2.04);
  group.add(sensorBox);

  const sensorLedMat = new THREE.MeshBasicMaterial({ color: 0x2ecc71 });
  const sensorLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), sensorLedMat);
  sensorLed.position.set(0.62, yFloor + 2.95, 2.13);
  group.add(sensorLed);

  // --------------------------------------------------------------------------
  // 4. Roof, Parapet, Fascia Signboard & Entrance Canopy
  // --------------------------------------------------------------------------
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.25, 8.8), roofMat);
  roofSlab.position.set(-1.9, yCeil + 0.12, -2.3);
  roofSlab.castShadow = true;
  addOutline(roofSlab, 0.02);
  group.add(roofSlab);

  // Illuminated Fascia Signboard wrapping front & right corner
  const fasciaTex = createStoreFasciaTexture();
  const fasciaMat = new THREE.MeshStandardMaterial({
    map: fasciaTex,
    emissive: new THREE.Color(0xfff1d6),
    emissiveMap: fasciaTex,
    emissiveIntensity: 1.15,
    roughness: 0.35,
  });

  const fasciaFront = new THREE.Mesh(new THREE.BoxGeometry(9.95, 0.92, 0.18), fasciaMat);
  fasciaFront.position.set(-1.9, yCeil + 0.56, 2.12);
  addOutline(fasciaFront, 0.016);
  group.add(fasciaFront);

  const fasciaRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 8.75), fasciaMat);
  fasciaRight.position.set(3.05, yCeil + 0.56, -2.3);
  addOutline(fasciaRight, 0.016);
  group.add(fasciaRight);

  // Secondary flickering side lightbox sign ("24H / 11") projecting from corner
  const pylonTex = createPylonSignTexture();
  const flickerSignMat = new THREE.MeshStandardMaterial({
    map: pylonTex,
    emissive: new THREE.Color(0xffe9c7),
    emissiveMap: pylonTex,
    emissiveIntensity: 1.25,
    roughness: 0.3,
  });
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.12), frameMat);
  bracket.position.set(3.25, yCeil + 0.5, 1.55);
  group.add(bracket);

  const cornerSignBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.85), flickerSignMat);
  cornerSignBox.position.set(3.55, yCeil + 0.45, 1.55);
  addOutline(cornerSignBox, 0.015);
  group.add(cornerSignBox);

  // Entrance Rain Canopy / Awning (屋檐雨棚)
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(9.7, 0.14, 1.45),
    createToonMaterial({ color: 0x2c364c, gradientMap: ANIME_GRADIENT_4, rimColor: 0x5c7ca8, rimStrength: 0.3 })
  );
  canopy.position.set(-1.9, yFloor + 3.05, 2.72);
  canopy.castShadow = true;
  addOutline(canopy, 0.016);
  group.add(canopy);

  // Canopy warm recessed downlights
  const downlightMat = new THREE.MeshBasicMaterial({ color: 0xfff0c9 });
  for (const dx of [-5.0, -2.2, 0.62, 2.3]) {
    const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 12), downlightMat);
    dl.position.set(dx, yFloor + 2.97, 2.72);
    group.add(dl);
  }

  // Rooftop mechanical details (exhaust vent, HVAC box, parapet cap)
  const hvacRoof = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.75, 1.3),
    createToonMaterial({ color: 0x8b98ad, gradientMap: ANIME_GRADIENT_4 })
  );
  hvacRoof.position.set(-4.8, yCeil + 0.62, -4.5);
  addOutline(hvacRoof, 0.016);
  group.add(hvacRoof);

  const ventPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.7, 12),
    createToonMaterial({ color: 0x738099, gradientMap: ANIME_GRADIENT_4 })
  );
  ventPipe.position.set(-2.4, yCeil + 0.6, -5.2);
  addOutline(ventPipe, 0.014);
  group.add(ventPipe);

  // --------------------------------------------------------------------------
  // 5. Window Promotional Posters (facing outward)
  // --------------------------------------------------------------------------
  const posterOden = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.95),
    new THREE.MeshBasicMaterial({ map: createPosterTexture('おでん', '#ffeaa7', '#e17055', 'アツアツ!'), side: THREE.DoubleSide })
  );
  posterOden.position.set(-1.1, yFloor + 1.45, 1.84);
  group.add(posterOden);

  const posterCoffee = new THREE.Mesh(
    new THREE.PlaneGeometry(0.65, 0.88),
    new THREE.MeshBasicMaterial({ map: createPosterTexture('COFFEE', '#dfe6e9', '#6c5ce7', '¥120'), side: THREE.DoubleSide })
  );
  posterCoffee.rotation.y = Math.PI / 2;
  posterCoffee.position.set(2.84, yFloor + 1.45, 1.25);
  group.add(posterCoffee);

  // --------------------------------------------------------------------------
  // 6. RICH INTERIOR (Bright, Warm, Stocked, Zero People)
  // --------------------------------------------------------------------------

  // 6a. Ceiling warm LED light strips
  const ceilLightMat = new THREE.MeshBasicMaterial({ color: 0xfff5de });
  for (const lz of [-4.5, -2.0, 0.5]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.06, 0.24), ceilLightMat);
    strip.position.set(-1.9, yCeil - 0.05, lz);
    group.add(strip);
  }

  // 6b. Back-wall Beverage Cooler (飲料柜: z = -6.05, x in [-4.0, 2.4])
  const coolerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 2.45, 0.75),
    createToonMaterial({ color: 0xe6edf5, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  coolerFrame.position.set(-0.8, yFloor + 1.225, -6.02);
  addOutline(coolerFrame, 0.014);
  group.add(coolerFrame);

  const coolerGlowBack = new THREE.Mesh(
    new THREE.PlaneGeometry(6.1, 2.0),
    new THREE.MeshBasicMaterial({ color: 0xe8f7ff })
  );
  coolerGlowBack.position.set(-0.8, yFloor + 1.22, -5.63);
  group.add(coolerGlowBack);

  // Drink bottles/cans inside cooler
  const drinkColors = [0x2ecc71, 0xe74c3c, 0x3498db, 0xf39c12, 0x9b59b6, 0x1abc9c, 0xff7675];
  const canGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.18, 8);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = yFloor + 0.42 + shelf * 0.46;
    const shelfBar = new THREE.Mesh(
      new THREE.BoxGeometry(6.1, 0.04, 0.5),
      createToonMaterial({ color: 0xc8d6e5, gradientMap: ANIME_GRADIENT_INTERIOR })
    );
    shelfBar.position.set(-0.8, sy - 0.1, -5.8);
    group.add(shelfBar);

    for (let c = 0; c < 22; c++) {
      const cx = -3.65 + c * 0.27;
      const col = drinkColors[(shelf * 5 + c) % drinkColors.length];
      const can = new THREE.Mesh(
        canGeo,
        createToonMaterial({ color: col, emissive: col, emissiveIntensity: 0.2, gradientMap: ANIME_GRADIENT_INTERIOR })
      );
      can.position.set(cx, sy, -5.75);
      group.add(can);
    }
  }

  // Cooler header lightbox
  const coolerHeader = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.26, 0.78),
    new THREE.MeshBasicMaterial({ color: 0x4fc3f7 })
  );
  coolerHeader.position.set(-0.8, yFloor + 2.55, -6.02);
  group.add(coolerHeader);

  // 6c. Backroom STAFF ONLY door & Locker Cabinet (left-back corner)
  const staffDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.25, 0.1),
    new THREE.MeshStandardMaterial({
      map: createStaffDoorTexture(),
      emissive: 0x222222,
      roughness: 0.5,
    })
  );
  staffDoor.position.set(-5.6, yFloor + 1.125, -6.34);
  group.add(staffDoor);

  const locker = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 2.1, 0.6),
    createToonMaterial({ color: 0xa4b0be, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  locker.position.set(-4.5, yFloor + 1.05, -6.05);
  addOutline(locker, 0.012);
  group.add(locker);

  // 6d. Bento & Onigiri Open Refrigerated Case (left wall: x = -6.15, z in [-5.0, -1.0])
  const bentoCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.95, 4.0),
    createToonMaterial({ color: 0x353b48, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  bentoCase.position.set(-6.1, yFloor + 0.975, -3.0);
  addOutline(bentoCase, 0.014);
  group.add(bentoCase);

  const bentoBackGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.45),
    new THREE.MeshBasicMaterial({ color: 0xfff5db })
  );
  bentoBackGlow.rotation.y = Math.PI / 2;
  bentoBackGlow.position.set(-5.61, yFloor + 1.1, -3.0);
  group.add(bentoBackGlow);

  // Onigiri triangles & Bento trays
  const onigiriGeo = new THREE.ConeGeometry(0.08, 0.14, 3);
  const bentoMatList = [
    createToonMaterial({ color: 0xff7675, gradientMap: ANIME_GRADIENT_INTERIOR }),
    createToonMaterial({ color: 0xfdcb6e, gradientMap: ANIME_GRADIENT_INTERIOR }),
    createToonMaterial({ color: 0x55efc4, gradientMap: ANIME_GRADIENT_INTERIOR }),
  ];
  for (let row = 0; row < 3; row++) {
    const ry = yFloor + 0.65 + row * 0.42;
    for (let k = 0; k < 10; k++) {
      const rz = -4.65 + k * 0.36;
      if (row === 2) {
        const onigiri = new THREE.Mesh(
          onigiriGeo,
          createToonMaterial({ color: 0x2d3436, gradientMap: ANIME_GRADIENT_INTERIOR })
        );
        onigiri.position.set(-5.78, ry, rz);
        group.add(onigiri);
      } else {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.09, 0.24),
          bentoMatList[(row + k) % bentoMatList.length]
        );
        box.position.set(-5.78, ry, rz);
        group.add(box);
      }
    }
  }

  // 6e. 3 Double-Sided Gondola Shelves (整齐排列的货架)
  const shelfFrameMat = createToonMaterial({ color: 0xf1ece1, gradientMap: ANIME_GRADIENT_INTERIOR });
  const itemColors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0xff9f43, 0x54a0ff, 0x5f27cd, 0x1dd1a1];

  const gondolaXs = [-4.0, -2.35, -0.7];
  for (let g = 0; g < gondolaXs.length; g++) {
    const gx = gondolaXs[g];
    const gondola = new THREE.Group();
    gondola.position.set(gx, yFloor, -2.5);

    // Center spine
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 2.8), shelfFrameMat);
    spine.position.y = 0.775;
    addOutline(spine, 0.01);
    gondola.add(spine);

    // 3 shelf levels
    for (let lvl = 0; lvl < 3; lvl++) {
      const ly = 0.32 + lvl * 0.46;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 2.78), shelfFrameMat);
      tray.position.y = ly;
      gondola.add(tray);

      // Stocked miniature snack boxes & cup noodles on both sides
      for (let side of [-0.2, 0.2]) {
        for (let idx = 0; idx < 9; idx++) {
          const iz = -1.2 + idx * 0.3;
          const c = itemColors[(g * 7 + lvl * 3 + idx) % itemColors.length];
          const itemMat = createToonMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: 0.12,
            gradientMap: ANIME_GRADIENT_INTERIOR,
          });
          const item = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), itemMat);
          item.position.set(side, ly + 0.13, iz);
          gondola.add(item);
        }
      }
    }

    // Hanging aisle category tag above each gondola
    const aisleTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.18, 0.05),
      new THREE.MeshBasicMaterial({ color: g === 0 ? 0xff9f43 : g === 1 ? 0x2ecc71 : 0x54a0ff })
    );
    aisleTag.position.set(0, 2.55, 0.6);
    gondola.add(aisleTag);

    group.add(gondola);
  }

  // 6f. L-Shaped Cashier Counter, POS, Coffee Machine & Oden Pot (x in [0.7, 2.45], z in [-2.6, -0.1])
  const counterMat = createToonMaterial({ color: 0xe8d5b7, gradientMap: ANIME_GRADIENT_INTERIOR });
  const counterTopMat = createToonMaterial({ color: 0x3b3a36, gradientMap: ANIME_GRADIENT_INTERIOR });

  const counterMain = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 2.6), counterMat);
  counterMain.position.set(1.25, yFloor + 0.46, -1.4);
  addOutline(counterMain, 0.012);
  group.add(counterMain);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 2.66), counterTopMat);
  counterTop.position.set(1.25, yFloor + 0.94, -1.4);
  group.add(counterTop);

  // Counter return wing
  const counterWing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 0.7), counterMat);
  counterWing.position.set(2.05, yFloor + 0.46, -2.35);
  addOutline(counterWing, 0.012);
  group.add(counterWing);

  // POS Register + glowing screen
  const posBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.36), frameMat);
  posBase.position.set(1.25, yFloor + 1.05, -1.85);
  group.add(posBase);

  const posScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.24, 0.32),
    new THREE.MeshBasicMaterial({ color: 0x81ecec })
  );
  posScreen.position.set(1.16, yFloor + 1.24, -1.85);
  posScreen.rotation.z = -0.2;
  group.add(posScreen);

  // Oden Counter (关东煮柜台) — warm glowing amber broth pot!
  const odenBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.18, 0.56),
    createToonMaterial({ color: 0xc8d6e5, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  odenBox.position.set(1.25, yFloor + 1.06, -0.55);
  addOutline(odenBox, 0.01);
  group.add(odenBox);

  const odenBroth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.48),
    new THREE.MeshBasicMaterial({ color: 0xffbe42 })
  );
  odenBroth.rotation.x = -Math.PI / 2;
  odenBroth.position.set(1.25, yFloor + 1.155, -0.55);
  group.add(odenBroth);

  // Coffee Machine (咖啡机)
  const coffeeBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.56, 0.36),
    createToonMaterial({ color: 0x22262e, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  coffeeBody.position.set(2.1, yFloor + 1.25, -2.35);
  addOutline(coffeeBody, 0.01);
  group.add(coffeeBody);

  const coffeePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x74b9ff })
  );
  coffeePanel.position.set(2.1, yFloor + 1.36, -2.165);
  group.add(coffeePanel);

  // Shopping baskets stack near entrance
  const basketMat = createToonMaterial({ color: 0x27ae60, gradientMap: ANIME_GRADIENT_INTERIOR });
  for (let b = 0; b < 4; b++) {
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.28), basketMat);
    basket.position.set(2.35, yFloor + 0.08 + b * 0.08, 1.35);
    group.add(basket);
  }

  // 6g. Window-facing Magazine Rack (杂志架) at x in [-5.6, -3.2], z = 1.45
  const magRack = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.05, 0.42),
    createToonMaterial({ color: 0xdfe4ea, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  magRack.position.set(-4.4, yFloor + 0.525, 1.42);
  addOutline(magRack, 0.012);
  group.add(magRack);

  const magDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 0.95),
    new THREE.MeshBasicMaterial({ map: createMagazineRackTexture() })
  );
  magDisplay.position.set(-4.4, yFloor + 0.56, 1.2);
  magDisplay.rotation.y = Math.PI;
  group.add(magDisplay);

  const magDisplayOut = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 0.95),
    new THREE.MeshBasicMaterial({ map: createMagazineRackTexture() })
  );
  magDisplayOut.position.set(-4.4, yFloor + 0.56, 1.64);
  group.add(magDisplayOut);

  // 6h. Glass-top Ice Cream Freezer (冰柜) at x = -1.9, z = 0.85
  const freezer = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.78, 0.72),
    createToonMaterial({ color: 0xf5f6fa, gradientMap: ANIME_GRADIENT_INTERIOR })
  );
  freezer.position.set(-1.9, yFloor + 0.39, 0.85);
  addOutline(freezer, 0.012);
  group.add(freezer);

  const freezerTop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.56),
    new THREE.MeshBasicMaterial({ color: 0xa5e4ff })
  );
  freezerTop.rotation.x = -Math.PI / 2;
  freezerTop.position.set(-1.9, yFloor + 0.785, 0.85);
  group.add(freezerTop);

  // --------------------------------------------------------------------------
  // 7. Interior Warm Lighting (Bright, Cozy Contrast vs Rainy Night)
  // --------------------------------------------------------------------------
  const storeMainLight = new THREE.PointLight(0xffdfb0, 22, 16, 1.4);
  storeMainLight.position.set(-1.8, yCeil - 0.5, -2.0);
  group.add(storeMainLight);

  const storeFrontLight = new THREE.PointLight(0xffe6bd, 15, 12, 1.5);
  storeFrontLight.position.set(0.4, yCeil - 0.6, 0.8);
  group.add(storeFrontLight);

  const odenWarmLight = new THREE.PointLight(0xffa93a, 3.5, 4.5, 1.6);
  odenWarmLight.position.set(1.25, yFloor + 1.45, -0.55);
  group.add(odenWarmLight);

  return {
    group,
    refs: {
      doorLeft,
      doorRight,
      doorClosedLeftX,
      doorClosedRightX,
      sensorLedMat,
      flickerSignMat,
      odenPos: new THREE.Vector3(1.25, yFloor + 1.18, -0.55),
    },
  };
}
