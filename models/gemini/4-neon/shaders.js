import * as THREE from 'three';

/**
 * Wet Night Asphalt & Puddle Shader
 * Features:
 * - Stylized anime dark wet asphalt with crosswalk stripes & road lines
 * - Organic puddle mask with expanding animated raindrop ripple rings
 * - Luminous blurred reflections of the convenience store, neon stripes,
 *   vending machine, streetlamp, and cycling traffic light!
 */
export function createWetRoadMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTrafficColor: { value: new THREE.Color(0x28e88a) },
      uTrafficPos: { value: new THREE.Vector2(5.7, 5.5) },
      uSignFlicker: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uTrafficColor;
      uniform vec2 uTrafficPos;
      uniform float uSignFlicker;

      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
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

      // Animated raindrop ripple rings in puddles
      float ripples(vec2 p, float t) {
        float acc = 0.0;
        for (int i = 0; i < 3; i++) {
          float fi = float(i);
          vec2 cell = floor(p * (1.35 + fi * 0.45) + fi * 3.7);
          vec2 local = fract(p * (1.35 + fi * 0.45) + fi * 3.7) - 0.5;
          float rnd = hash21(cell + fi * 17.0);
          float phase = fract(t * (0.68 + rnd * 0.35) + rnd);
          vec2 center = (vec2(hash21(cell + 1.3), hash21(cell + 7.9)) - 0.5) * 0.55;
          float d = length(local - center);
          float radius = phase * 0.44;
          float ring = smoothstep(0.032, 0.0, abs(d - radius)) * (1.0 - phase);
          acc += ring;
        }
        return clamp(acc, 0.0, 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz;

        // Base cool indigo-slate night asphalt with subtle anime grain
        float grain = noise(p * 14.0) * 0.04;
        vec3 baseAsphalt = vec3(0.085, 0.105, 0.165) + grain;

        // Puddle mask (more puddles along gutters & intersection)
        float puddleField = fbm(p * 0.55 + vec2(2.4, -1.7));
        float gutterBoost = smoothstep(1.1, 0.0, abs(p.y - 2.45)) * 0.25
                          + smoothstep(1.1, 0.0, abs(p.x - 2.85)) * 0.25;
        float puddle = smoothstep(0.46, 0.62, puddleField + gutterBoost);

        // Road markings: Front crosswalk (z in [2.75, 6.25], x in [-0.2, 2.0])
        float zebraFront = 0.0;
        if (p.x > -0.25 && p.x < 1.95 && p.y > 2.75 && p.y < 6.25) {
          float stripe = step(0.45, fract((p.y - 2.75) * 1.42));
          zebraFront = stripe;
        }

        // Right street crosswalk (x in [3.15, 6.35], z in [-0.4, 1.75])
        float zebraRight = 0.0;
        if (p.x > 3.15 && p.x < 6.35 && p.y > -0.45 && p.y < 1.75) {
          float stripe = step(0.45, fract((p.x - 3.15) * 1.42));
          zebraRight = stripe;
        }

        // Stop lines & dashed center lane dividers
        float stopLineFront = (p.x > -0.85 && p.x < -0.58 && p.y > 2.55 && p.y < 4.55) ? 1.0 : 0.0;
        float stopLineRight = (p.y > -1.05 && p.y < -0.78 && p.x > 2.95 && p.x < 4.85) ? 1.0 : 0.0;
        float dashLineFront = (p.x < -1.1 && abs(p.y - 4.65) < 0.065 && fract(p.x * 0.7) > 0.45) ? 0.85 : 0.0;
        float dashLineRight = (p.y < -1.3 && abs(p.x - 4.85) < 0.065 && fract(p.y * 0.7) > 0.45) ? 0.85 : 0.0;

        float roadPaint = clamp(zebraFront + zebraRight + stopLineFront + stopLineRight + dashLineFront + dashLineRight, 0.0, 1.0);
        // Slightly weathered cel-shaded paint
        vec3 paintColor = vec3(0.76, 0.81, 0.89);
        vec3 col = mix(baseAsphalt, paintColor, roadPaint * (0.82 - puddle * 0.25));

        // Animated ripple distortion for reflections
        float rip = ripples(p, uTime);
        vec2 distort = vec2(sin(uTime * 2.5 + p.x * 4.0), cos(uTime * 2.1 + p.y * 4.0)) * 0.06 * puddle;
        vec2 rp = p + distort;

        // 1. Warm Convenience Store interior glow spilling across front road
        float dStoreFront = length((rp - vec2(-1.6, 2.35)) * vec2(0.32, 0.58));
        float storeGlow = exp(-dStoreFront * 1.45);
        vec3 warmGlow = vec3(1.0, 0.78, 0.48) * storeGlow * (0.48 + puddle * 0.65);

        // 2. Iconic Neon Tri-Stripe reflection (orange / green / red) in wet front puddles
        float stripeMask = exp(-length((rp - vec2(-1.8, 3.6)) * vec2(0.30, 0.55)) * 1.6);
        vec3 neonBand = mix(
          vec3(0.08, 0.78, 0.42),
          vec3(1.0, 0.48, 0.14),
          smoothstep(2.9, 4.1, rp.y)
        );
        vec3 neonReflect = neonBand * stripeMask * (0.14 + puddle * 0.42) * uSignFlicker;

        // 3. Right-side Vending Machine cool cyan-white glow reflection
        float dVend = length((rp - vec2(3.1, -3.7)) * vec2(0.55, 0.42));
        vec3 vendGlow = vec3(0.45, 0.84, 1.0) * exp(-dVend * 1.65) * (0.28 + puddle * 0.62);

        // 4. Right-side Store Window warm reflection
        float dSideWin = length((rp - vec2(3.2, -1.5)) * vec2(0.48, 0.48));
        vec3 sideWinGlow = vec3(1.0, 0.76, 0.46) * exp(-dSideWin * 1.6) * (0.25 + puddle * 0.52);

        // 5. Corner Streetlamp soft warm-white pool
        float dLamp = length((rp - vec2(2.7, 2.3)) * vec2(0.55, 0.55));
        vec3 lampGlow = vec3(0.95, 0.88, 0.72) * exp(-dLamp * 1.3) * (0.22 + puddle * 0.45);

        // 6. Traffic Light subtle colored reflection on wet intersection
        float dTraffic = length((rp - uTrafficPos) * vec2(0.48, 0.48));
        vec3 trafficGlow = uTrafficColor * exp(-dTraffic * 1.5) * (0.18 + puddle * 0.55);

        // Combine wet reflections
        col += warmGlow + neonReflect + vendGlow + sideWinGlow + lampGlow + trafficGlow;

        // Crisp anime ripple highlights in puddles
        vec3 rippleTint = vec3(0.75, 0.86, 1.0) + warmGlow * 0.9 + trafficGlow * 0.8;
        col += rippleTint * rip * puddle * 0.34;

        // Subtle cool night sky sheen in puddles
        col += vec3(0.08, 0.14, 0.26) * puddle * 0.45;

        // Subtle cel-style quantization on base shading while keeping smooth glows
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Rain-streaked Storefront Glass Shader
 * Transparent enough to see the entire bright interior clearly,
 * with animated sliding raindrops & subtle cool-blue anime glass edge reflection.
 */
export function createRainGlassMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        // Fresnel edge sheen (clean anime glass look)
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.6);

        // Diagonal anime reflection streak
        float diag = smoothstep(0.06, 0.0, abs((vUv.x + vUv.y * 0.7) - 0.82)) * 0.09
                   + smoothstep(0.03, 0.0, abs((vUv.x + vUv.y * 0.7) - 0.95)) * 0.06;

        // Animated raindrops sliding down glass columns
        vec2 grid = vec2(22.0, 5.5);
        vec2 uv = vUv * grid;
        float colId = floor(uv.x);
        float speed = 0.55 + hash(vec2(colId, 1.7)) * 0.65;
        float offset = hash(vec2(colId, 9.3)) * 10.0;
        uv.y += uTime * speed + offset;

        vec2 cell = floor(uv);
        vec2 f = fract(uv);
        float r = hash(cell);

        // Wiggle horizontally as drop slides
        float xPos = 0.5 + (r - 0.5) * 0.45 + sin(uv.y * 2.4 + colId) * 0.06;
        float yPos = fract(r * 7.13);

        // Droplet head
        vec2 d = vec2((f.x - xPos) * 1.4, (f.y - yPos) * 4.2);
        float drop = smoothstep(0.24, 0.06, length(d));

        // Vertical wet trail behind the droplet
        float trailMask = smoothstep(0.09, 0.0, abs(f.x - xPos)) * smoothstep(yPos - 0.02, yPos + 0.55, f.y) * smoothstep(yPos + 0.62, yPos + 0.25, f.y);

        float rainFX = (drop * 0.65 + trailMask * 0.28) * step(0.32, r);

        vec3 glassColor = vec3(0.72, 0.88, 1.0);
        vec3 dropColor = vec3(0.95, 0.98, 1.0);

        vec3 finalCol = mix(glassColor, dropColor, clamp(rainFX * 1.5, 0.0, 1.0));
        float alpha = 0.075 + fresnel * 0.22 + diag + rainFX * 0.38;

        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.78));
      }
    `,
  });
}

/**
 * Soft Volumetric Light Cone Material for Streetlamp & Alley Lamp in the Rain
 */
export function createLightConeMaterial(color = 0xffe4b0, opacity = 0.16) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float verticalFade = pow(vUv.y, 1.5) * smoothstep(1.0, 0.82, vUv.y);
        float edgeFade = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.2);
        float a = verticalFade * edgeFade * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
}
