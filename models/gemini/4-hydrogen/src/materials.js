import * as THREE from 'three';

// Shared 4-band anime cel-shading gradient map (soft-stepped for clean anime look)
function createAnimeGradientMap(steps = [72, 145, 215, 255]) {
  const width = 64;
  const data = new Uint8Array(width * 4);
  for (let i = 0; i < width; i++) {
    const t = i / (width - 1);
    const bandIndex = Math.min(steps.length - 1, Math.floor(t * steps.length));
    const val = steps[bandIndex];
    data[i * 4] = val;
    data[i * 4 + 1] = val;
    data[i * 4 + 2] = val;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const ANIME_GRADIENT_4 = createAnimeGradientMap([78, 148, 214, 255]);
export const ANIME_GRADIENT_3 = createAnimeGradientMap([88, 172, 255]);
export const ANIME_GRADIENT_INTERIOR = createAnimeGradientMap([135, 200, 255]);

// Shared outline shader material factory (view-consistent inverted-hull anime outline)
const outlineMaterialCache = new Map();

export function getOutlineMaterial(color = 0x131728, thickness = 0.018) {
  const key = `${color}_${thickness}`;
  if (outlineMaterialCache.has(key)) {
    return outlineMaterialCache.get(key);
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uThickness: { value: thickness },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vec3 mvNormal = normalize(normalMatrix * normal);
        // Scale extrusion slightly by distance so outlines stay crisp at all zoom levels
        float distScale = clamp(-mvPosition.z * 0.055, 0.55, 2.2);
        mvPosition.xyz += mvNormal * (uThickness * distScale);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: true,
  });
  outlineMaterialCache.set(key, mat);
  return mat;
}

/**
 * Attaches an inverted-hull anime outline mesh as a child of the given mesh.
 */
export function addOutline(mesh, thickness = 0.018, color = 0x14182b) {
  if (!mesh || !mesh.geometry) return null;
  const outlineMat = getOutlineMaterial(color, thickness);
  const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
  outlineMesh.name = `${mesh.name || 'mesh'}_outline`;
  outlineMesh.castShadow = false;
  outlineMesh.receiveShadow = false;
  outlineMesh.raycast = () => {};
  mesh.add(outlineMesh);
  return outlineMesh;
}

/**
 * Creates a clean anime cel-shaded MeshToonMaterial with optional rim light.
 */
export function createToonMaterial({
  color = 0xffffff,
  map = null,
  emissive = 0x000000,
  emissiveMap = null,
  emissiveIntensity = 1.0,
  gradientMap = ANIME_GRADIENT_4,
  transparent = false,
  opacity = 1.0,
  side = THREE.FrontSide,
  rimColor = null,
  rimStrength = 0.35,
  rimPower = 3.0,
} = {}) {
  const mat = new THREE.MeshToonMaterial({
    color,
    map,
    emissive,
    emissiveMap,
    emissiveIntensity,
    gradientMap,
    transparent,
    opacity,
    side,
  });

  if (rimColor !== null) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRimColor = { value: new THREE.Color(rimColor) };
      shader.uniforms.uRimStrength = { value: rimStrength };
      shader.uniforms.uRimPower = { value: rimPower };

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uRimColor;
        uniform float uRimStrength;
        uniform float uRimPower;`
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 rimViewDir = normalize(vViewPosition);
        float rimFactor = pow(1.0 - max(dot(normal, rimViewDir), 0.0), uRimPower);
        gl_FragColor.rgb += uRimColor * rimFactor * uRimStrength;
        #include <dithering_fragment>`
      );
    };
  }

  return mat;
}

// ============================================================================
// Procedural Anime Textures
// ============================================================================

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createStoreFasciaTexture() {
  const { canvas, ctx } = makeCanvas(1024, 192);
  // Crisp warm white background
  ctx.fillStyle = '#fff9f0';
  ctx.fillRect(0, 0, 1024, 192);

  // Iconic tri-color convenience store bands
  ctx.fillStyle = '#ff7b29'; // warm orange
  ctx.fillRect(0, 0, 1024, 42);
  ctx.fillStyle = '#27ae60'; // fresh green
  ctx.fillRect(0, 132, 1024, 28);
  ctx.fillStyle = '#e84855'; // coral red
  ctx.fillRect(0, 160, 1024, 32);

  // Logo & Japanese text
  ctx.fillStyle = '#1b2438';
  ctx.font = '900 66px "Segoe UI", "Hiragino Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('NIGHT', 60, 88);

  ctx.fillStyle = '#e84855';
  ctx.font = '900 72px "Segoe UI", sans-serif';
  ctx.fillText('11', 278, 88);

  // 24H pill badge
  ctx.fillStyle = '#1b2438';
  ctx.beginPath();
  ctx.roundRect(390, 56, 120, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fff9f0';
  ctx.font = 'bold 34px "Segoe UI", sans-serif';
  ctx.fillText('24H', 416, 86);

  // Japanese convenience store subtitles
  ctx.fillStyle = '#33415c';
  ctx.font = 'bold 30px "Yu Gothic", "Meiryo", sans-serif';
  ctx.fillText('コンビニエンスストア  ・  お酒  ・  たばこ  ・  ATM', 540, 88);

  return toTexture(canvas);
}

export function createPylonSignTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#fff9f0';
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#ff7b29';
  ctx.fillRect(0, 0, 256, 70);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(0, 380, 256, 66);
  ctx.fillStyle = '#e84855';
  ctx.fillRect(0, 446, 256, 66);

  ctx.fillStyle = '#1b2438';
  ctx.font = '900 72px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('11', 128, 195);

  ctx.fillStyle = '#e84855';
  ctx.font = 'bold 34px "Segoe UI", sans-serif';
  ctx.fillText('OPEN 24H', 128, 258);

  ctx.fillStyle = '#243b55';
  ctx.font = 'bold 28px "Yu Gothic", "Meiryo", sans-serif';
  ctx.fillText('酒・たばこ', 128, 320);
  ctx.fillText('BANK ATM', 128, 355);

  return toTexture(canvas);
}

export function createInteriorTileTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const alt = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = alt ? '#f5ede0' : '#ebe0ce';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.strokeStyle = '#d3c5ae';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  return toTexture(canvas, { repeatX: 4, repeatY: 4 });
}

export function createVendingDisplayTexture(variant = 'blue') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = variant === 'blue' ? '#e8f6ff' : '#fff3e8';
  ctx.fillRect(0, 0, 256, 256);

  const colors = variant === 'blue'
    ? ['#1d84b5', '#53a2be', '#2ecc71', '#f39c12', '#e74c3c', '#3498db']
    : ['#c0392b', '#d35400', '#7f5539', '#e67e22', '#27ae60', '#9b59b6'];

  for (let row = 0; row < 3; row++) {
    const yBase = 18 + row * 78;
    // Shelf bar
    ctx.fillStyle = '#b8c4d0';
    ctx.fillRect(10, yBase + 56, 236, 8);
    // Price strip
    ctx.fillStyle = '#222b3a';
    ctx.fillRect(10, yBase + 64, 236, 7);

    for (let col = 0; col < 7; col++) {
      const x = 18 + col * 32;
      const c = colors[(row * 7 + col) % colors.length];
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x, yBase + 6, 22, 48, 4);
      ctx.fill();
      // Highlight stripe on can
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 4, yBase + 10, 5, 38);
      // Label band
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, yBase + 24, 18, 10);
    }
  }
  return toTexture(canvas);
}

export function createPosterTexture(title, bg = '#ffbe76', accent = '#eb4d4b', subtitle = '') {
  const { canvas, ctx } = makeCanvas(192, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 192, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(10, 10, 172, 236);

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(96, 105, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Yu Gothic", "Meiryo", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 96, 114);

  if (subtitle) {
    ctx.fillStyle = '#1e272e';
    ctx.font = 'bold 20px "Yu Gothic", "Meiryo", sans-serif';
    ctx.fillText(subtitle, 96, 198);
  }
  return toTexture(canvas);
}

export function createNoticeBoardTexture() {
  const { canvas, ctx } = makeCanvas(256, 192);
  ctx.fillStyle = '#c89f72'; // corkboard
  ctx.fillRect(0, 0, 256, 192);

  const flyers = [
    { x: 14, y: 16, w: 68, h: 84, c: '#fff5d6', hColor: '#e17055' },
    { x: 92, y: 12, w: 72, h: 92, c: '#e8f8ff', hColor: '#0984e3' },
    { x: 174, y: 20, w: 66, h: 78, c: '#ffeef2', hColor: '#d63031' },
    { x: 24, y: 108, w: 94, h: 68, c: '#efffe8', hColor: '#00b894' },
    { x: 132, y: 106, w: 104, h: 70, c: '#ffffff', hColor: '#6c5ce7' },
  ];

  for (const f of flyers) {
    ctx.fillStyle = f.c;
    ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.fillStyle = f.hColor;
    ctx.fillRect(f.x + 6, f.y + 6, f.w - 12, 14);
    ctx.fillStyle = '#7f8c8d';
    for (let l = 0; l < 4; l++) {
      ctx.fillRect(f.x + 8, f.y + 28 + l * 10, f.w - 18, 4);
    }
    // Pin
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(canvas);
}

export function createRoadSignTexture(type = 'stop') {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  if (type === 'stop') {
    // Japanese inverted triangle 止まれ
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(118, 18);
    ctx.lineTo(64, 114);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.moveTo(18, 24);
    ctx.lineTo(110, 24);
    ctx.lineTo(64, 104);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Yu Gothic", "Meiryo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('止まれ', 64, 54);
  } else {
    // Blue pedestrian crossing sign
    ctx.fillStyle = '#1e6bd6';
    ctx.fillRect(10, 10, 108, 108);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 100, 100);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(102, 102);
    ctx.lineTo(26, 102);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e6bd6';
    ctx.beginPath();
    ctx.arc(64, 54, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(59, 64, 10, 22);
  }
  return toTexture(canvas);
}

export function createStaffDoorTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.fillStyle = '#dfe6e9';
  ctx.fillRect(0, 0, 128, 256);
  // Porthole window
  ctx.fillStyle = '#2d3436';
  ctx.fillRect(36, 36, 56, 68);
  ctx.fillStyle = '#74b9ff';
  ctx.fillRect(42, 42, 44, 56);
  // Sign
  ctx.fillStyle = '#d63031';
  ctx.fillRect(24, 126, 80, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAFF ONLY', 64, 142);
  return toTexture(canvas);
}

export function createMagazineRackTexture() {
  const { canvas, ctx } = makeCanvas(256, 192);
  ctx.fillStyle = '#e8ecf1';
  ctx.fillRect(0, 0, 256, 192);
  const covers = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fd79a8', '#fab1a0', '#81ecec'];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const x = 10 + c * 60;
      const y = 12 + r * 88;
      ctx.fillStyle = covers[(r * 4 + c) % covers.length];
      ctx.fillRect(x, y, 50, 74);
      ctx.fillStyle = '#2d3436';
      ctx.fillRect(x + 4, y + 6, 42, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 8, y + 24, 34, 34);
    }
  }
  return toTexture(canvas);
}
