import * as THREE from 'three';

export function buildEffects({ exteriorAnim, interiorAnim, propsAnim }) {
  const group = new THREE.Group();

  // =========================================================================
  // 1. CONTINUOUS FALLING ANIME RAIN STREAKS (持续降雨)
  // =========================================================================
  const RAIN_COUNT = 540;
  const rainGeo = new THREE.CylinderGeometry(0.005, 0.003, 0.52, 4);
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0xcbe3ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const rainInst = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
  const rainData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < RAIN_COUNT; i++) {
    const x = (Math.random() - 0.5) * 14.2;
    const z = (Math.random() - 0.5) * 14.2;
    const y = Math.random() * 8.2 + 0.3;
    const speed = 9.5 + Math.random() * 4.5;
    const lenScale = 0.75 + Math.random() * 0.7;
    rainData.push({ x, y, z, speed, lenScale });
    dummy.position.set(x, y, z);
    dummy.rotation.set(0.04, 0, 0.11); // Gentle wind tilt
    dummy.scale.set(1, lenScale, 1);
    dummy.updateMatrix();
    rainInst.setMatrixAt(i, dummy.matrix);
  }
  rainInst.instanceMatrix.needsUpdate = true;
  group.add(rainInst);

  // =========================================================================
  // 2. EAVES DRIPPING WATER & SIDEWALK SPLASH RINGS (屋檐滴水)
  // =========================================================================
  const DRIP_COUNT = 26;
  const dripGeo = new THREE.SphereGeometry(0.022, 6, 6);
  const dripMat = new THREE.MeshBasicMaterial({
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.85,
  });
  const dripInst = new THREE.InstancedMesh(dripGeo, dripMat, DRIP_COUNT);

  const splashGeo = new THREE.RingGeometry(0.03, 0.055, 16);
  splashGeo.rotateX(-Math.PI / 2);
  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xd8ecff,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const splashMeshes = [];

  const bounds = exteriorAnim.eaveDripBounds;
  const drips = [];
  for (let i = 0; i < DRIP_COUNT; i++) {
    const isFront = i < 16;
    const x = isFront
      ? bounds.frontXMin + Math.random() * (bounds.frontXMax - bounds.frontXMin)
      : bounds.rightX;
    const z = isFront
      ? bounds.frontZ
      : bounds.rightZMin + Math.random() * (bounds.rightZMax - bounds.rightZMin);
    drips.push({
      x,
      z,
      y: bounds.eaveY,
      vy: 0,
      wait: Math.random() * 2.4,
      splashAge: 1.0,
    });

    const ring = new THREE.Mesh(splashGeo, splashMat.clone());
    ring.position.set(x, 0.185, z);
    ring.scale.setScalar(0.01);
    ring.material.opacity = 0;
    group.add(ring);
    splashMeshes.push(ring);
  }
  group.add(dripInst);

  // =========================================================================
  // 3. 3D PUDDLE RIPPLE RINGS ON WET ROAD (地面积水波纹)
  // =========================================================================
  const RIPPLE_COUNT = 22;
  const roadRippleGeo = new THREE.RingGeometry(0.06, 0.082, 20);
  roadRippleGeo.rotateX(-Math.PI / 2);
  const roadRipples = [];

  for (let i = 0; i < RIPPLE_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xc8e4ff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(roadRippleGeo, mat);
    // Place on the wet road region (z > 2.4 or x > 2.8)
    const onFront = i % 2 === 0;
    const rx = onFront ? -6.4 + Math.random() * 12.8 : 2.95 + Math.random() * 3.6;
    const rz = onFront ? 2.55 + Math.random() * 4.0 : -6.4 + Math.random() * 12.4;
    mesh.position.set(rx, 0.018, rz);
    group.add(mesh);
    roadRipples.push({
      mesh,
      phase: Math.random(),
      speed: 0.55 + Math.random() * 0.45,
      maxScale: 1.8 + Math.random() * 1.6,
    });
  }

  // =========================================================================
  // 4. ODEN COUNTER GENTLE RISING STEAM (关东煮热气)
  // =========================================================================
  const STEAM_COUNT = 10;
  const steamGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const steamPuffs = [];
  const odenOrigin = interiorAnim.odenSteamOrigin;

  for (let i = 0; i < STEAM_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfff8eb,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(steamGeo, mat);
    group.add(puff);
    steamPuffs.push({
      mesh: puff,
      phase: i / STEAM_COUNT,
      ox: (Math.random() - 0.5) * 0.24,
      oz: (Math.random() - 0.5) * 0.16,
    });
  }

  // =========================================================================
  // ANIMATION UPDATE LOOP
  // =========================================================================
  const colorGreen = new THREE.Color(0x28e88a);
  const colorYellow = new THREE.Color(0xffc933);
  const colorRed = new THREE.Color(0xff3844);
  const colorOff = new THREE.Color(0x1f242c);
  const tmpCol = new THREE.Color();

  function update(dt, elapsed) {
    // 1. Update custom shader times
    if (exteriorAnim.wetRoadMat) {
      exteriorAnim.wetRoadMat.uniforms.uTime.value = elapsed;
    }
    if (exteriorAnim.rainGlassMat) {
      exteriorAnim.rainGlassMat.uniforms.uTime.value = elapsed;
    }

    // 2. Continuous falling rain
    for (let i = 0; i < RAIN_COUNT; i++) {
      const r = rainData[i];
      r.y -= r.speed * dt;
      r.x -= r.speed * 0.11 * dt;
      if (r.y < 0.05) {
        r.y = 7.8 + Math.random() * 1.4;
        r.x = (Math.random() - 0.5) * 14.2;
        r.z = (Math.random() - 0.5) * 14.2;
      }
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(0.04, 0, 0.11);
      dummy.scale.set(1, r.lenScale, 1);
      dummy.updateMatrix();
      rainInst.setMatrixAt(i, dummy.matrix);
    }
    rainInst.instanceMatrix.needsUpdate = true;

    // 3. Eaves dripping water & impact splashes
    for (let i = 0; i < DRIP_COUNT; i++) {
      const d = drips[i];
      if (d.wait > 0) {
        d.wait -= dt;
        dummy.position.set(d.x, bounds.eaveY, d.z);
        const swell = Math.max(0.01, 1.0 - d.wait * 0.5);
        dummy.scale.set(swell * 0.85, swell * 1.25, swell * 0.85);
      } else {
        d.vy += 12.5 * dt;
        d.y -= d.vy * dt;
        if (d.y <= 0.18) {
          d.y = bounds.eaveY;
          d.vy = 0;
          d.wait = 0.8 + Math.random() * 2.2;
          d.splashAge = 0.0;
        }
        dummy.position.set(d.x, d.y, d.z);
        dummy.scale.set(0.65, 2.2, 0.65);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      dripInst.setMatrixAt(i, dummy.matrix);

      // Splash ring expansion
      const ring = splashMeshes[i];
      if (d.splashAge < 1.0) {
        d.splashAge = Math.min(1.0, d.splashAge + dt * 2.4);
        const s = 0.4 + d.splashAge * 2.2;
        ring.scale.setScalar(s);
        ring.material.opacity = (1.0 - d.splashAge) * 0.55;
      } else {
        ring.material.opacity = 0;
      }
    }
    dripInst.instanceMatrix.needsUpdate = true;

    // 4. 3D puddle ripple rings on wet road
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      const rp = roadRipples[i];
      rp.phase += dt * rp.speed;
      if (rp.phase >= 1.0) {
        rp.phase -= 1.0;
        const onFront = i % 2 === 0;
        rp.mesh.position.x = onFront ? -6.2 + Math.random() * 12.4 : 3.0 + Math.random() * 3.5;
        rp.mesh.position.z = onFront ? 2.6 + Math.random() * 3.9 : -6.2 + Math.random() * 12.0;
      }
      const s = 0.35 + rp.phase * rp.maxScale;
      rp.mesh.scale.setScalar(s);
      rp.mesh.material.opacity = Math.sin(rp.phase * Math.PI) * 0.36;
    }

    // 5. Oden rising steam wisps
    for (let i = 0; i < STEAM_COUNT; i++) {
      const st = steamPuffs[i];
      st.phase = (st.phase + dt * 0.38) % 1.0;
      st.mesh.position.set(
        odenOrigin.x + st.ox + Math.sin(elapsed * 1.8 + i) * 0.04,
        odenOrigin.y + st.phase * 0.62,
        odenOrigin.z + st.oz
      );
      const scale = 0.55 + st.phase * 1.45;
      st.mesh.scale.setScalar(scale);
      st.mesh.material.opacity = Math.sin(st.phase * Math.PI) * 0.24;
    }

    // 6. Automatic sliding glass doors (occasional smooth open/close every 11s)
    if (exteriorAnim.doorLeft && exteriorAnim.doorRight) {
      const cycle = elapsed % 11.5;
      let openFactor = 0;
      if (cycle > 2.5 && cycle < 3.6) {
        // Smooth open
        const t = (cycle - 2.5) / 1.1;
        openFactor = t * t * (3 - 2 * t);
      } else if (cycle >= 3.6 && cycle < 5.6) {
        openFactor = 1.0;
      } else if (cycle >= 5.6 && cycle < 6.8) {
        // Smooth close
        const t = 1.0 - (cycle - 5.6) / 1.2;
        openFactor = t * t * (3 - 2 * t);
      }
      const slideDist = openFactor * 0.72;
      exteriorAnim.doorLeft.position.x = -1.63 - slideDist;
      exteriorAnim.doorRight.position.x = -0.67 + slideDist;
    }

    // 7. Subtle neon sign & alley lamp flicker
    const flickerWave =
      Math.sin(elapsed * 23.0) * Math.sin(elapsed * 7.3) * Math.sin(elapsed * 3.1);
    const flicker = flickerWave > 0.86 ? 0.62 : 1.0;
    if (exteriorAnim.verticalSignMat) {
      exteriorAnim.verticalSignMat.color.setScalar(flicker);
    }
    if (exteriorAnim.wetRoadMat) {
      exteriorAnim.wetRoadMat.uniforms.uSignFlicker.value = 0.85 + 0.15 * flicker;
    }
    if (propsAnim.alleyLampMat) {
      const alleyPulse = 0.94 + Math.sin(elapsed * 4.2) * 0.06;
      propsAnim.alleyLampMat.color.setRGB(1.4 * alleyPulse, 1.16 * alleyPulse, 0.74 * alleyPulse);
    }

    // 8. Spin outdoor AC unit fans gently
    propsAnim.acFans.forEach((fan, idx) => {
      fan.rotation.x += dt * (4.5 + idx * 1.1);
    });

    // 9. Far-corner traffic signal subtle cycle (Green 7s -> Yellow 2s -> Red 6s)
    const tf = propsAnim.trafficLights;
    if (tf && tf.greenMat) {
      const tCycle = elapsed % 15.0;
      let activeCol = colorGreen;
      if (tCycle < 7.0) {
        tf.greenMat.color.copy(colorGreen).multiplyScalar(1.45);
        tf.yellowMat.color.copy(colorOff);
        tf.redMat.color.copy(colorOff);
        activeCol = colorGreen;
      } else if (tCycle < 9.0) {
        tf.greenMat.color.copy(colorOff);
        tf.yellowMat.color.copy(colorYellow).multiplyScalar(1.45);
        tf.redMat.color.copy(colorOff);
        activeCol = colorYellow;
      } else {
        tf.greenMat.color.copy(colorOff);
        tf.yellowMat.color.copy(colorOff);
        tf.redMat.color.copy(colorRed).multiplyScalar(1.45);
        activeCol = colorRed;
      }
      if (tf.pointLight) {
        tf.pointLight.color.lerp(activeCol, Math.min(1, dt * 6));
      }
      if (exteriorAnim.wetRoadMat) {
        tmpCol.copy(exteriorAnim.wetRoadMat.uniforms.uTrafficColor.value);
        tmpCol.lerp(activeCol, Math.min(1, dt * 5));
        exteriorAnim.wetRoadMat.uniforms.uTrafficColor.value.copy(tmpCol);
      }
    }
  }

  return { group, update };
}
