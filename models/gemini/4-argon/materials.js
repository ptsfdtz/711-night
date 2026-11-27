import * as THREE from 'three';

// 1. Anime 4-Step Toon Gradient Map
export function createToonGradientMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(256, 1);
  for (let i = 0; i < 256; i++) {
    let v;
    if (i < 55) v = 68;
    else if (i < 63) v = 68 + ((i - 55) / 8) * (135 - 68);
    else if (i < 138) v = 135;
    else if (i < 146) v = 135 + ((i - 138) / 8) * (205 - 135);
    else if (i < 215) v = 205;
    else if (i < 223) v = 205 + ((i - 215) / 8) * (255 - 205);
    else v = 255;
    imgData.data[i * 4 + 0] = v;
    imgData.data[i * 4 + 1] = v;
    imgData.data[i * 4 + 2] = v;
    imgData.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

const sharedGradientMap = createToonGradientMap();

// Cache materials by key when no unique map is passed
const matCache = new Map();

export function toonMat(color, opts = {}) {
  const {
    emissive = 0x000000,
    emissiveIntensity = 0.0,
    map = null,
    emissiveMap = null,
    transparent = false,
    opacity = 1.0,
    side = THREE.FrontSide,
    noOutline = false
  } = opts;

  if (!map && !emissiveMap) {
    const key = `${color}_${emissive}_${emissiveIntensity}_${transparent}_${opacity}_${side}`;
    if (matCache.has(key)) return matCache.get(key);
  }

  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: sharedGradientMap,
    emissive,
    emissiveIntensity,
    map,
    emissiveMap,
    transparent,
    opacity,
    side
  });
  mat.userData.noOutline = noOutline;

  if (!map && !emissiveMap) {
    const key = `${color}_${emissive}_${emissiveIntensity}_${transparent}_${opacity}_${side}`;
    matCache.set(key, mat);
  }
  return mat;
}

// Inverted Hull Outline Material + Crease Edge helper
const outlineMatCache = new Map();
export function getOutlineMaterial(thickness = 0.022, colorHex = 0x0c1322) {
  const key = `${thickness}_${colorHex}`;
  if (outlineMatCache.has(key)) return outlineMatCache.get(key);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(colorHex) }
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 pos = position + normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: true
  });
  mat.userData.isOutline = true;
  outlineMatCache.set(key, mat);
  return mat;
}

const edgeLineMat = new THREE.LineBasicMaterial({
  color: 0x0e1729,
  transparent: true,
  opacity: 0.62
});

// Apply anime silhouette outline & crease lines to a mesh or hierarchy
export function applyAnimeInk(root, defaultThickness = 0.02, addCrease = true) {
  const meshes = [];
  root.traverse((child) => {
    if (child.isMesh && !child.userData.isOutline && !child.userData.noOutline) {
      if (child.material && child.material.userData && child.material.userData.noOutline) return;
      meshes.push(child);
    }
  });

  for (const mesh of meshes) {
    const t = mesh.userData.outlineThickness !== undefined ? mesh.userData.outlineThickness : defaultThickness;
    const c = mesh.userData.outlineColor !== undefined ? mesh.userData.outlineColor : 0x0b1220;
    if (t > 0) {
      const outlineMesh = new THREE.Mesh(mesh.geometry, getOutlineMaterial(t, c));
      outlineMesh.userData.isOutline = true;
      outlineMesh.castShadow = false;
      outlineMesh.receiveShadow = false;
      mesh.add(outlineMesh);
    }
    if (addCrease && !mesh.userData.noCrease) {
      const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 32);
      const line = new THREE.LineSegments(edgesGeo, edgeLineMat);
      line.userData.isOutline = true;
      mesh.add(line);
    }
  }
}

// ---------------- PROCEDURAL ANIME TEXTURES ---------------- //

// 1. Konbini Main Fascia Sign (7-ELEVEN inspired anime konbini)
export function createKonbiniFasciaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Cream white base
  ctx.fillStyle = '#fff9ee';
  ctx.fillRect(0, 0, 1024, 192);

  // Top & Bottom dark frame border
  ctx.fillStyle = '#1b2638';
  ctx.fillRect(0, 0, 1024, 12);
  ctx.fillRect(0, 180, 1024, 12);

  // Iconic Three Stripes: Orange, Green, Red
  ctx.fillStyle = '#ff6b1a';
  ctx.fillRect(0, 22, 1024, 42);

  ctx.fillStyle = '#009e52';
  ctx.fillRect(0, 72, 1024, 46);

  ctx.fillStyle = '#e62e2d';
  ctx.fillRect(0, 126, 1024, 44);

  // Center badge emblem & Japanese typography on the fascia
  const badgePlates = [190, 520, 830];
  badgePlates.forEach((cx, idx) => {
    ctx.save();
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#142030';
    ctx.lineWidth = 5;
    const w = idx === 1 ? 330 : 210;
    const h = 132;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, 30, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (idx === 1) {
      ctx.fillStyle = '#e62e2d';
      ctx.font = '900 56px "Segoe UI", "Hiragino Kaku Gothic Pro", sans-serif';
      ctx.fillText('7-NIGHT', cx - 45, 84);

      ctx.fillStyle = '#009e52';
      ctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
      ctx.fillText('24H', cx + 108, 84);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
      ctx.fillText('コンビニ・マート 雨夜店', cx, 134);
    } else {
      ctx.fillStyle = '#ff6b1a';
      ctx.font = '900 66px "Segoe UI", sans-serif';
      ctx.fillText('7', cx - 44, 96);
      ctx.fillStyle = '#009e52';
      ctx.font = 'bold 32px "Microsoft YaHei", sans-serif';
      ctx.fillText('ATM', cx + 28, 76);
      ctx.fillStyle = '#e62e2d';
      ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
      ctx.fillText('酒・たばこ', cx + 28, 118);
    }
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 2. Roadside Tall Pole Sign Texture
export function createPoleLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = '#182234';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 310);

  // Top trapezoidal / emblem graphic
  ctx.fillStyle = '#009e52';
  ctx.fillRect(18, 18, 220, 175);

  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.roundRect(32, 30, 192, 150, 14);
  ctx.fill();

  // Big "7"
  ctx.fillStyle = '#ff6b1a';
  ctx.font = '900 120px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('7', 128, 142);

  // Stripe across the 7
  ctx.fillStyle = '#e62e2d';
  ctx.fillRect(42, 102, 172, 26);
  ctx.fillStyle = '#fffdf8';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.fillText('ELEVEN NIGHT', 128, 121);

  // Bottom services bars
  ctx.fillStyle = '#e62e2d';
  ctx.fillRect(18, 206, 220, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
  ctx.fillText('年中無休 24時間', 128, 237);

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(18, 258, 220, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
  ctx.fillText('ATM・おでん・珈琲', 128, 288);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 3. Exterior Tile Wall Texture (Japanese ceramic wall tile with subtle rain streak)
export function createWallTileTexture(baseColor = '#d6cfc2', groutColor = '#9b968d') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = groutColor;
  ctx.lineWidth = 2;
  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = (r % 2) * (cw / 2);
    for (let c = 0; c <= cols; c++) {
      const x = (c * cw + offset) % 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rh);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 4. Interior Bright Checkered Floor + Floor Guide Decals
export function createInteriorFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8f2e4';
  ctx.fillRect(0, 0, 512, 512);

  const grid = 16;
  const step = 512 / grid;
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#efe6d2';
        ctx.fillRect(x * step, y * step, step, step);
      }
      ctx.strokeStyle = '#dfd4be';
      ctx.lineWidth = 1;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 5. Promotional Poster / Bulletin Board / Magazine Cover Textures
export function createPosterTexture(type = 'oden') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  if (type === 'oden') {
    ctx.fillStyle = '#ffedd5';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#d9480f';
    ctx.fillRect(12, 12, 232, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('あつあつ', 128, 62);

    ctx.fillStyle = '#b45309';
    ctx.font = '900 58px "Microsoft YaHei", sans-serif';
    ctx.fillText('おでん', 128, 148);

    // Cute anime oden bowl graphic
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(128, 240, 74, 0, Math.PI, false);
    ctx.fill();
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(105, 225, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(135, 195);
    ctx.lineTo(175, 235);
    ctx.lineTo(120, 235);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('全品 98円〜', 128, 336);
  } else if (type === 'coffee') {
    ctx.fillStyle = '#271c19';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(14, 16, 228, 60);
    ctx.fillStyle = '#1c1311';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAFE LATTE', 128, 56);

    // Coffee cup
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(82, 130, 92, 125);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(78, 165, 100, 48);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
    ctx.fillText('挽きたて珈琲', 128, 305);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('HOT / ICE ¥110', 128, 340);
  } else if (type === 'bento') {
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(12, 12, 232, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('特製お弁当', 128, 56);

    // Onigiri triangle
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 105);
    ctx.lineTo(195, 225);
    ctx.lineTo(61, 225);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.fillRect(98, 175, 60, 52);

    ctx.fillStyle = '#dc2626';
    ctx.font = '900 34px "Microsoft YaHei", sans-serif';
    ctx.fillText('おにぎり 100円', 128, 285);
    ctx.fillStyle = '#166534';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('夜食・新作入荷！', 128, 330);
  } else {
    // Community notice board / neighborhood map & anime flyers
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14, 14, 108, 150);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(134, 14, 108, 150);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(14, 178, 228, 168);

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('町内会案内', 24, 44);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('雨夜祭 開催', 142, 44);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('街角案内マップ', 45, 210);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 225, 196, 105);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(110, 275, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 352);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Vending Machine Front Graphic Texture
export function createVendingMachineTexture(accent = '#2563eb') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 512);

  // Header brand bar
  ctx.fillStyle = accent;
  ctx.fillRect(12, 12, 232, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRINK 24H', 128, 49);

  // Display showcase cabinet with glowing cans
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(18, 76, 220, 225);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 76, 220, 225);

  const canColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  for (let row = 0; row < 3; row++) {
    const sy = 92 + row * 72;
    // Shelf plate
    ctx.fillStyle = '#334155';
    ctx.fillRect(22, sy + 46, 212, 14);
    for (let col = 0; col < 6; col++) {
      const sx = 30 + col * 34;
      ctx.fillStyle = canColors[(row * 2 + col) % canColors.length];
      ctx.fillRect(sx, sy + 6, 24, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 3, sy + 14, 18, 10);
      // Button light below
      ctx.fillStyle = row === 2 ? '#f97316' : '#38bdf8';
      ctx.fillRect(sx + 2, sy + 49, 20, 8);
    }
  }

  // Coin slot + digital LED panel
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(18, 316, 220, 82);
  ctx.fillStyle = '#00ff88';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('¥130  販売中', 95, 355);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(182, 332, 40, 48);

  // Dispenser flap
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(28, 416, 200, 72);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PUSH / とりだし口', 128, 458);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 7. Traffic / Street Sign Texture
export function createRoadSignTexture(type = 'crosswalk') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  if (type === 'crosswalk') {
    ctx.beginPath();
    ctx.moveTo(128, 36);
    ctx.lineTo(220, 206);
    ctx.lineTo(36, 206);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(72 + i * 30, 165, 18, 32);
    }
    ctx.beginPath();
    ctx.arc(128, 105, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(118, 122, 20, 36);
  } else {
    ctx.font = 'bold 40px "Microsoft YaHei", sans-serif';
    ctx.fillText('止まれ', 128, 110);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('月見町 3丁目', 128, 168);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('TSUKIMI-CHO', 128, 205);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
