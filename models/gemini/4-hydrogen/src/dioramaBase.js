import * as THREE from 'three';
import { createToonMaterial, addOutline, ANIME_GRADIENT_4 } from './materials.js';

function createRoadMarkingsTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Clear transparent (only markings are drawn; shader blends over asphalt)
  ctx.clearRect(0, 0, size, size);

  // Map world [-12, 12] -> [0, 1024]
  const toPx = (v) => ((v + 12) / 24) * size;
  const toLen = (len) => (len / 24) * size;

  ctx.fillStyle = 'rgba(235, 240, 248, 0.92)';

  // 1. Zebra Crosswalk across main road (front: x in [1.0, 4.4], z in [5.8, 9.6])
  for (let i = 0; i < 6; i++) {
    const x = 1.05 + i * 0.58;
    ctx.fillRect(toPx(x), toPx(5.9), toLen(0.32), toLen(3.5));
  }

  // 2. Zebra Crosswalk across side street (right: x in [5.9, 9.5], z in [0.8, 4.2])
  for (let i = 0; i < 6; i++) {
    const z = 0.85 + i * 0.58;
    ctx.fillRect(toPx(5.9), toPx(z), toLen(3.5), toLen(0.32));
  }

  // 3. Stop lines (white bars)
  ctx.fillRect(toPx(-3.5), toPx(5.5), toLen(0.24), toLen(4.4)); // Main road stop line
  ctx.fillRect(toPx(5.5), toPx(-2.8), toLen(4.4), toLen(0.24)); // Side street stop line

  // 4. Center dashed road lines
  ctx.fillStyle = 'rgba(245, 195, 85, 0.88)';
  for (let x = -11.4; x < -4.2; x += 1.6) {
    ctx.fillRect(toPx(x), toPx(8.2), toLen(0.9), toLen(0.14));
  }
  for (let z = -11.4; z < -3.6; z += 1.6) {
    ctx.fillRect(toPx(8.2), toPx(z), toLen(0.14), toLen(0.9));
  }

  // 5. Convenience Store Parking Bay (left-front: x in [-11.3, -7.5], z in [1.5, 4.9])
  ctx.strokeStyle = 'rgba(235, 240, 248, 0.9)';
  ctx.lineWidth = 6;
  ctx.strokeRect(toPx(-11.2), toPx(1.6), toLen(3.6), toLen(3.2));

  // 'P' symbol inside parking bay
  ctx.fillStyle = 'rgba(235, 240, 248, 0.72)';
  ctx.font = 'bold 44px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', toPx(-9.4), toPx(3.2));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createDioramaBase() {
  const group = new THREE.Group();
  group.name = 'DioramaBase';

  const uniforms = {
    uTime: { value: 0 },
    uMarkingsMap: { value: createRoadMarkingsTexture() },
    uTrafficColor: { value: new THREE.Color(0xff4757) },
    uSignFlicker: { value: 1.0 },
  };

  // --------------------------------------------------------------------------
  // 1. Collectible Square Plinth (24.4 x 1.35 x 24.4)
  // --------------------------------------------------------------------------
  const plinthMat = createToonMaterial({
    color: 0x161b2e,
    gradientMap: ANIME_GRADIENT_4,
  });
  const plinthGeo = new THREE.BoxGeometry(24.4, 1.3, 24.4);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.set(0, -0.68, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  addOutline(plinth, 0.025, 0x090c17);

  // Subtle architectural trim band around the top of the plinth
  const trimMat = createToonMaterial({
    color: 0x2a334d,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x4b6584,
    rimStrength: 0.25,
  });
  const trimGeo = new THREE.BoxGeometry(24.52, 0.14, 24.52);
  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.set(0, -0.07, 0);
  group.add(trim);

  // --------------------------------------------------------------------------
  // 2. Wet Asphalt Road with Puddle & Light Reflection Shader (24 x 24)
  // --------------------------------------------------------------------------
  const roadGeo = new THREE.PlaneGeometry(24, 24, 1, 1);
  roadGeo.rotateX(-Math.PI / 2);

  const roadMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uMarkingsMap;
      uniform vec3 uTrafficColor;
      uniform float uSignFlicker;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      // Concentric raindrop ripples in puddles
      float puddleRipples(vec2 pos, float time) {
        float r = 0.0;
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          vec2 cell = floor(pos * 1.15 + fi * 1.73);
          vec2 local = fract(pos * 1.15 + fi * 1.73) - 0.5;
          float h = hash(cell + fi * 11.3);
          float t = fract(time * 0.85 + h);
          vec2 center = (vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5) * 0.45;
          float d = length(local - center);
          float ring = smoothstep(0.035, 0.0, abs(d - t * 0.42));
          r += ring * (1.0 - t);
        }
        return clamp(r, 0.0, 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz;

        // Base wet anime asphalt
        float grain = noise(p * 14.0) * 0.04;
        vec3 baseAsphalt = vec3(0.085, 0.105, 0.175) + grain * vec3(0.6, 0.7, 1.0);

        // Road markings
        vec4 markings = texture2D(uMarkingsMap, vec2(vUv.x, 1.0 - vUv.y));
        vec3 surface = mix(baseAsphalt, markings.rgb * 0.86, markings.a);

        // Puddle mask (more puddles along road, crosswalks, gutter)
        float n = fbm(p * 0.42 + vec2(3.2, -1.7));
        float puddle = smoothstep(0.47, 0.58, n);

        // Ripples inside puddles
        float ripple = puddleRipples(p, uTime) * puddle;

        // View vector for fresnel wet reflection
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 puddleNormal = normalize(vec3(
          (noise(p * 6.0 + uTime * 0.5) - 0.5) * 0.06 + ripple * 0.18,
          1.0,
          (noise(p * 6.0 - uTime * 0.4) - 0.5) * 0.06 + ripple * 0.18
        ));
        float fresnel = pow(1.0 - max(dot(viewDir, puddleNormal), 0.0), 2.4);

        // Analytical colored night reflections on wet asphalt & puddles
        // 1. Convenience store warm storefront glow (-1.5, 2.2)
        float dStore = length(p - vec2(-1.5, 3.6));
        float storeGlow = exp(-dStore * 0.24) * (0.45 + 0.55 * puddle);
        vec3 storeCol = vec3(1.0, 0.78, 0.45) * storeGlow;

        // 2. Store tri-color fascia subtle reflection
        float dSign = length(p - vec2(-1.8, 5.8));
        vec3 signCol = mix(vec3(1.0, 0.45, 0.18), vec3(0.2, 0.85, 0.5), smoothstep(-4.0, 2.0, p.x))
                     * exp(-dSign * 0.35) * (0.25 + 0.75 * puddle) * uSignFlicker;

        // 3. Vending machines cool cyan/warm glow (4.8, -1.6)
        float dVend = length(p - vec2(5.8, -1.6));
        vec3 vendCol = vec3(0.35, 0.82, 1.0) * exp(-dVend * 0.36) * (0.3 + 0.7 * puddle);

        // 4. Streetlight warm amber pool (5.4, 5.4)
        float dLamp = length(p - vec2(5.8, 5.8));
        vec3 lampCol = vec3(1.0, 0.72, 0.35) * exp(-dLamp * 0.28) * (0.3 + 0.7 * puddle);

        // 5. Traffic signal subtle colored reflection (7.6, 6.2)
        float dTraffic = length(p - vec2(7.6, 6.4));
        vec3 trafficCol = uTrafficColor * exp(-dTraffic * 0.34) * (0.35 + 0.65 * puddle);

        vec3 reflections = (storeCol * 0.95 + signCol * 0.55 + vendCol * 0.85 + lampCol * 0.7 + trafficCol * 0.75);
        reflections *= (0.45 + 0.55 * fresnel);

        // Puddle darkens underlying asphalt slightly while boosting mirror reflection & ripple highlights
        vec3 wetDark = mix(surface, surface * 0.58, puddle * 0.75);
        vec3 finalCol = wetDark + reflections + vec3(0.55, 0.72, 0.95) * ripple * 0.22;

        // Subtle anime sky ambient bounce on puddles
        finalCol += vec3(0.11, 0.18, 0.34) * puddle * fresnel * 0.65;

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });

  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.position.y = 0.005;
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // --------------------------------------------------------------------------
  // 3. Raised L-Shaped Sidewalk & Curved Corner (y = 0 to 0.18)
  // --------------------------------------------------------------------------
  const sidewalkShape = new THREE.Shape();
  // Build sidewalk polygon in XY (which becomes X, -Z after rotateX(-PI/2))
  // World coords: x from -7.2 to 5.0, z from -11.8 to 5.0, with rounded corner at (5.0, 5.0)
  // Using shape in (x, y) where y = -z:
  // x: [-7.2, 5.0], y: [-5.0, 11.8]
  sidewalkShape.moveTo(-7.2, -5.0);
  sidewalkShape.lineTo(3.4, -5.0);
  sidewalkShape.quadraticCurveTo(5.0, -5.0, 5.0, -3.4); // Rounded street corner at (5.0, 5.0)
  sidewalkShape.lineTo(5.0, 11.8);
  sidewalkShape.lineTo(-11.8, 11.8);
  sidewalkShape.lineTo(-11.8, -1.6);
  sidewalkShape.lineTo(-7.2, -1.6);
  sidewalkShape.closePath();

  const sidewalkGeo = new THREE.ExtrudeGeometry(sidewalkShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.02,
  });
  sidewalkGeo.rotateX(-Math.PI / 2);

  const sidewalkMat = createToonMaterial({
    color: 0x5c6882,
    gradientMap: ANIME_GRADIENT_4,
    rimColor: 0x748cab,
    rimStrength: 0.2,
  });
  const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
  sidewalk.position.y = 0.0;
  sidewalk.receiveShadow = true;
  group.add(sidewalk);
  addOutline(sidewalk, 0.018, 0x151a2e);

  // Tactile yellow paving blocks (点字ブロック) near the crosswalk corner
  const tactileMat = createToonMaterial({
    color: 0xe6b83a,
    gradientMap: ANIME_GRADIENT_4,
  });
  const tactile1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.36), tactileMat);
  tactile1.position.set(2.4, 0.2, 4.45);
  group.add(tactile1);

  const tactile2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 2.6), tactileMat);
  tactile2.position.set(4.45, 0.2, 2.4);
  group.add(tactile2);

  // --------------------------------------------------------------------------
  // 4. Drainage Gutters & Metal Grates along the Curb
  // --------------------------------------------------------------------------
  const gutterMat = createToonMaterial({
    color: 0x353f54,
    gradientMap: ANIME_GRADIENT_4,
  });
  const grateMat = createToonMaterial({
    color: 0x4c5a73,
    gradientMap: ANIME_GRADIENT_4,
  });

  // Front curb gutter
  for (let i = 0; i < 6; i++) {
    const gx = -6.2 + i * 1.65;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 0.38), gutterMat);
    plate.position.set(gx, 0.015, 5.22);
    group.add(plate);
    if (i % 2 === 1) {
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.035, 0.32), grateMat);
      grate.position.set(gx, 0.018, 5.22);
      group.add(grate);
    }
  }
  // Side curb gutter
  for (let i = 0; i < 7; i++) {
    const gz = -10.5 + i * 1.9;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 1.7), gutterMat);
    plate.position.set(5.22, 0.015, gz);
    group.add(plate);
    if (i % 2 === 0) {
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.75), grateMat);
      grate.position.set(5.22, 0.018, gz);
      group.add(grate);
    }
  }

  // --------------------------------------------------------------------------
  // 5. Parking Wheel Stoppers (車止め) inside the parking bay
  // --------------------------------------------------------------------------
  const stopperMat = createToonMaterial({
    color: 0xd9dee8,
    gradientMap: ANIME_GRADIENT_4,
  });
  const stopperStripeMat = createToonMaterial({
    color: 0xf6b93b,
    gradientMap: ANIME_GRADIENT_4,
  });
  for (const sx of [-10.2, -8.6]) {
    const stopper = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.22), stopperMat);
    stopper.position.set(sx, 0.07, 1.95);
    addOutline(stopper, 0.012);
    group.add(stopper);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.145, 0.23), stopperStripeMat);
    stripe.position.set(sx, 0.07, 1.95);
    group.add(stripe);
  }

  return { group, uniforms };
}
