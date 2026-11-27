import * as THREE from 'three';

export function createLivingAnimations(scene, storeRefs, streetRefs, baseUniforms) {
  const animGroup = new THREE.Group();
  animGroup.name = 'LivingAnimations';
  scene.add(animGroup);

  // --------------------------------------------------------------------------
  // 1. Continuous Anime Rain Streaks (持续降雨)
  // --------------------------------------------------------------------------
  const rainCount = 950;
  const rainPositions = new Float32Array(rainCount * 6);
  const rainSpeeds = new Float32Array(rainCount);

  const resetDrop = (i, randomY = false) => {
    const x = (Math.random() - 0.5) * 24.0;
    const z = (Math.random() - 0.5) * 24.0;
    const y = randomY ? Math.random() * 14.0 : 12.0 + Math.random() * 2.5;
    const len = 0.55 + Math.random() * 0.35;
    const idx = i * 6;
    rainPositions[idx] = x;
    rainPositions[idx + 1] = y;
    rainPositions[idx + 2] = z;
    rainPositions[idx + 3] = x - 0.07 * len;
    rainPositions[idx + 4] = y - len;
    rainPositions[idx + 5] = z + 0.03 * len;
    rainSpeeds[i] = 15.0 + Math.random() * 6.0;
  };

  for (let i = 0; i < rainCount; i++) {
    resetDrop(i, true);
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xaed4ff,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  animGroup.add(rainLines);

  // --------------------------------------------------------------------------
  // 2. Eaves Dripping Water (屋檐滴水)
  // --------------------------------------------------------------------------
  const dripCount = 14;
  const drips = [];
  const dripGeo = new THREE.SphereGeometry(0.032, 6, 6);
  dripGeo.scale(0.8, 1.5, 0.8);
  const dripMat = new THREE.MeshBasicMaterial({
    color: 0xcbe7ff,
    transparent: true,
    opacity: 0.78,
  });

  for (let i = 0; i < dripCount; i++) {
    const mesh = new THREE.Mesh(dripGeo, dripMat);
    const x = -6.3 + (i / (dripCount - 1)) * 8.8;
    const z = 3.43;
    mesh.position.set(x, 3.18, z);
    animGroup.add(mesh);
    drips.push({
      mesh,
      baseX: x,
      baseZ: z,
      phase: Math.random() * 3.0,
      speed: 1.3 + Math.random() * 0.6,
    });
  }

  // --------------------------------------------------------------------------
  // 3. Expanding 3D Puddle Ripples on Sidewalk & Road (地面积水波纹)
  // --------------------------------------------------------------------------
  const rippleSpots = [
    [-2.5, 0.02, 7.2],
    [2.4, 0.02, 7.6],
    [7.2, 0.02, 2.4],
    [7.6, 0.02, -3.5],
    [-8.8, 0.02, 3.2],
    [0.5, 0.21, 3.45],
    [-3.8, 0.21, 3.45],
    [3.9, 0.21, 1.8],
  ];
  const ripples = [];
  const rippleGeo = new THREE.RingGeometry(0.08, 0.11, 20);
  rippleGeo.rotateX(-Math.PI / 2);

  for (let i = 0; i < rippleSpots.length; i++) {
    const [rx, ry, rz] = rippleSpots[i];
    const mat = new THREE.MeshBasicMaterial({
      color: 0x9ecbff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.position.set(rx, ry, rz);
    animGroup.add(mesh);
    ripples.push({
      mesh,
      mat,
      phase: (i / rippleSpots.length) * 1.4,
    });
  }

  // --------------------------------------------------------------------------
  // 4. Subtle Oden Steam Wisps Inside Store
  // --------------------------------------------------------------------------
  const steamPuffs = [];
  const steamGeo = new THREE.SphereGeometry(0.07, 8, 8);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfff5e4,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(steamGeo, mat);
    animGroup.add(mesh);
    steamPuffs.push({ mesh, mat, phase: i * 0.25 });
  }

  // --------------------------------------------------------------------------
  // Per-Frame Update
  // --------------------------------------------------------------------------
  const colorRed = new THREE.Color(0xff4757);
  const colorGreen = new THREE.Color(0x2ed573);
  const colorYellow = new THREE.Color(0xffa502);
  const colorOffRed = new THREE.Color(0x2e1014);
  const colorOffGreen = new THREE.Color(0x102c1c);
  const colorOffYellow = new THREE.Color(0x2c2210);

  return function update(dt, elapsed) {
    baseUniforms.uTime.value = elapsed;

    // 1. Rain streaks
    const posArr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      const idx = i * 6;
      const dy = rainSpeeds[i] * dt;
      const dx = -0.07 * dy;
      const dz = 0.03 * dy;
      posArr[idx] += dx;
      posArr[idx + 1] -= dy;
      posArr[idx + 2] += dz;
      posArr[idx + 3] += dx;
      posArr[idx + 4] -= dy;
      posArr[idx + 5] += dz;
      if (posArr[idx + 4] < 0.0) {
        resetDrop(i, false);
      }
    }
    rainGeo.attributes.position.needsUpdate = true;

    // 2. Eaves drips
    for (const d of drips) {
      const t = (elapsed * d.speed + d.phase) % 1.0;
      if (t < 0.25) {
        // Forming droplet at eaves edge
        const s = 0.4 + (t / 0.25) * 0.7;
        d.mesh.scale.setScalar(s);
        d.mesh.position.set(d.baseX, 3.16, d.baseZ);
      } else {
        // Falling with gravity
        const ft = (t - 0.25) / 0.75;
        d.mesh.scale.setScalar(1.0);
        d.mesh.position.set(d.baseX, 3.16 - ft * ft * 2.95, d.baseZ);
      }
    }

    // 3. Puddle ripples
    for (const r of ripples) {
      const t = (elapsed * 0.85 + r.phase) % 1.0;
      const scale = 0.4 + t * 3.8;
      r.mesh.scale.set(scale, 1, scale);
      r.mat.opacity = (1.0 - t) * 0.42;
    }

    // 4. Signboard micro-flicker (subtle fluorescent flutter every ~7s)
    const flickerCycle = elapsed % 7.5;
    let flicker = 1.0;
    if (flickerCycle > 6.8 && flickerCycle < 7.25) {
      flicker = 0.55 + 0.45 * Math.sin(elapsed * 58.0);
    }
    storeRefs.flickerSignMat.emissiveIntensity = 1.25 * flicker;
    baseUniforms.uSignFlicker.value = flicker;

    // 5. Automatic door occasional open/close (9.5s cycle)
    const doorCycle = elapsed % 9.5;
    let openAmount = 0.0;
    if (doorCycle > 2.0 && doorCycle < 3.0) {
      openAmount = THREE.MathUtils.smoothstep(doorCycle, 2.0, 3.0);
    } else if (doorCycle >= 3.0 && doorCycle <= 5.2) {
      openAmount = 1.0;
    } else if (doorCycle > 5.2 && doorCycle < 6.2) {
      openAmount = 1.0 - THREE.MathUtils.smoothstep(doorCycle, 5.2, 6.2);
    }
    storeRefs.doorLeft.position.x = storeRefs.doorClosedLeftX - openAmount * 0.92;
    storeRefs.doorRight.position.x = storeRefs.doorClosedRightX + openAmount * 0.92;
    storeRefs.sensorLedMat.color.setHex(openAmount > 0.05 ? 0x55efc4 : 0x1e6b45);

    // 6. Distant traffic signal subtle cycle (16s cycle: Green -> Yellow -> Red)
    const tCycle = elapsed % 16.0;
    if (tCycle < 7.0) {
      streetRefs.greenLightMat.color.copy(colorGreen);
      streetRefs.yellowLightMat.color.copy(colorOffYellow);
      streetRefs.redLightMat.color.copy(colorOffRed);
      streetRefs.trafficPointLight.color.copy(colorGreen);
      baseUniforms.uTrafficColor.value.copy(colorGreen);
    } else if (tCycle < 9.0) {
      streetRefs.greenLightMat.color.copy(colorOffGreen);
      streetRefs.yellowLightMat.color.copy(colorYellow);
      streetRefs.redLightMat.color.copy(colorOffRed);
      streetRefs.trafficPointLight.color.copy(colorYellow);
      baseUniforms.uTrafficColor.value.copy(colorYellow);
    } else {
      streetRefs.greenLightMat.color.copy(colorOffGreen);
      streetRefs.yellowLightMat.color.copy(colorOffYellow);
      streetRefs.redLightMat.color.copy(colorRed);
      streetRefs.trafficPointLight.color.copy(colorRed);
      baseUniforms.uTrafficColor.value.copy(colorRed);
    }
    streetRefs.trafficPointLight.intensity = 3.0 + 0.5 * Math.sin(elapsed * 2.5);

    // 7. Oden steam wisps
    for (const s of steamPuffs) {
      const t = (elapsed * 0.45 + s.phase) % 1.0;
      s.mesh.position.set(
        storeRefs.odenPos.x + Math.sin(elapsed * 2.0 + s.phase * 6.0) * 0.08,
        storeRefs.odenPos.y + t * 0.45,
        storeRefs.odenPos.z + Math.cos(elapsed * 1.7 + s.phase * 5.0) * 0.08
      );
      const sc = 0.6 + t * 1.1;
      s.mesh.scale.setScalar(sc);
      s.mat.opacity = Math.sin(t * Math.PI) * 0.22;
    }
  };
}
