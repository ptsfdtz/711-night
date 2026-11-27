import * as THREE from 'three';

// Shared 4-band crisp anime cel-shading gradient map
let _toonGradientMap = null;
export function getToonGradientMap() {
  if (_toonGradientMap) return _toonGradientMap;
  const colors = new Uint8Array([
    72, 72, 72, 255,
    132, 132, 132, 255,
    205, 205, 205, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _toonGradientMap = tex;
  return tex;
}

// Softer 3-band toon gradient for warm interior surfaces
let _softToonGradientMap = null;
export function getSoftToonGradientMap() {
  if (_softToonGradientMap) return _softToonGradientMap;
  const colors = new Uint8Array([
    115, 115, 115, 255,
    190, 190, 190, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _softToonGradientMap = tex;
  return tex;
}

export function createToonMat(color, opts = {}) {
  const { soft = false, ...rest } = opts;
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: soft ? getSoftToonGradientMap() : getToonGradientMap(),
    ...rest,
  });
}

export function createEmissiveMat(color, intensity = 1.0, opts = {}) {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    ...opts,
  });
}

// Crisp anime ink line edges for architectural & box geometry
const _edgeMatCache = new Map();
export function addInkEdges(mesh, color = 0x11182c, thresholdAngle = 22, opacity = 0.72) {
  const key = `${color}_${opacity}`;
  let mat = _edgeMatCache.get(key);
  if (!mat) {
    mat = new THREE.LineBasicMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      depthWrite: false,
    });
    _edgeMatCache.set(key, mat);
  }
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, mat);
  line.renderOrder = 2;
  mesh.add(line);
  return line;
}

// Inverted-hull anime outline for rounded/organic silhouettes
const _hullMatCache = new Map();
export function addHullOutline(mesh, scale = 1.035, color = 0x0e1426) {
  let mat = _hullMatCache.get(color);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.BackSide,
    });
    _hullMatCache.set(color, mat);
  }
  const outline = new THREE.Mesh(mesh.geometry, mat);
  outline.scale.setScalar(scale);
  mesh.add(outline);
  return outline;
}

function makeCanvasTexture(width, height, drawFn, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  return tex;
}

// 1. Convenience Store Front Fascia Sign Texture (classic 3-stripe konbini)
export function createFasciaTexture() {
  return makeCanvasTexture(1024, 256, (ctx, w, h) => {
    // Warm luminous ivory-white backdrop
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, w, h);

    // Subtle cel top shadow
    ctx.fillStyle = '#e8eef5';
    ctx.fillRect(0, 0, w, 18);

    // Classic triple konbini horizontal stripes: Orange, Emerald Green, Crimson Red
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(0, 26, w, 34);

    ctx.fillStyle = '#129954';
    ctx.fillRect(0, 68, w, 38);

    ctx.fillStyle = '#e6333c';
    ctx.fillRect(0, 114, w, 30);

    // Lower white band with store logo badge
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 144, w, h - 144);

    // Center emblem box
    const bx = w * 0.5 - 210;
    const by = 18;
    const bw = 420;
    const bh = 216;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#19223a';
    ctx.lineWidth = 7;
    ctx.strokeRect(bx, by, bw, bh);

    // Emblem inner stripes
    ctx.fillStyle = '#129954';
    ctx.fillRect(bx + 12, by + 12, 74, bh - 24);
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(bx + 22, by + 26, 54, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('7', bx + 49, by + 54);
    ctx.fillStyle = '#ffdf6b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('24H', bx + 49, by + 148);

    // Store name text
    ctx.fillStyle = '#128a4b';
    ctx.font = '900 54px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('NIGHT', bx + 104, by + 84);
    ctx.fillStyle = '#e6333c';
    ctx.font = '900 46px "Segoe UI", sans-serif';
    ctx.fillText('MART', bx + 278, by + 84);

    // Japanese subtitle
    ctx.fillStyle = '#26324d';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('いつでも開いてる街角コンビニ', bx + 104, by + 150);

    // Right small icon badges (ATM / 酒 / たばこ)
    const tags = [
      { label: '酒', bg: '#2176d2' },
      { label: 'ATM', bg: '#129954' },
      { label: '24H', bg: '#ff7a1f' },
    ];
    tags.forEach((t, i) => {
      const tx = w - 210 + i * 64;
      const ty = 166;
      ctx.fillStyle = t.bg;
      ctx.fillRect(tx, ty, 54, 54);
      ctx.strokeStyle = '#19223a';
      ctx.lineWidth = 3;
      ctx.strokeRect(tx, ty, 54, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, tx + 27, ty + 29);
    });
  });
}

// 2. Side Fascia Stripes Texture
export function createSideFasciaTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8eef5';
    ctx.fillRect(0, 0, w, 18);
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(0, 26, w, 34);
    ctx.fillStyle = '#129954';
    ctx.fillRect(0, 68, w, 38);
    ctx.fillStyle = '#e6333c';
    ctx.fillRect(0, 114, w, 30);

    ctx.fillStyle = '#1d2a44';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OPEN 24 HOURS  •  酒・たばこ・ATM', w / 2, 198);
  });
}

// 3. Protruding Vertical Corner Neon Sign
export function createVerticalSignTexture() {
  return makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#fffef8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#19223a';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Top green emblem
    ctx.fillStyle = '#129954';
    ctx.fillRect(24, 24, w - 48, 130);
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(42, 40, w - 84, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('24H', w / 2, 68);
    ctx.fillStyle = '#fff4c2';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('MART', w / 2, 126);

    // Vertical Japanese katakana "コンビニ"
    const chars = ['コ', 'ン', 'ビ', 'ニ'];
    ctx.fillStyle = '#e6333c';
    ctx.font = '900 58px sans-serif';
    chars.forEach((c, idx) => {
      ctx.fillText(c, w / 2, 205 + idx * 66);
    });

    // Bottom badges
    ctx.fillStyle = '#2176d2';
    ctx.fillRect(28, 444, 92, 42);
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(136, 444, 92, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('酒・ATM', 74, 466);
    ctx.fillText('駐車場', 182, 466);
  });
}

// 4. Exterior Wall Tile Texture (clean cream-gray Japanese konbini ceramic tiles)
export function createWallTileTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d7dce5';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 8;
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = (r + c) % 2 === 0 ? '#e3e7ee' : '#d5dbe6';
        ctx.fillStyle = shade;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = '#9aa6ba';
    ctx.lineWidth = 2;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rh);
      ctx.lineTo(w, r * rh);
      ctx.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cw, 0);
      ctx.lineTo(c * cw, h);
      ctx.stroke();
    }
  }, { repeat: [3, 2] });
}

// 5. Interior Floor Tile + Queue Guide Markings
export function createInteriorFloorTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f6efe2';
    ctx.fillRect(0, 0, w, h);
    const n = 10;
    const step = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#faf4e8' : '#efe7d8';
        ctx.fillRect(x * step + 1, y * step + 1, step - 2, step - 2);
      }
    }
    ctx.strokeStyle = '#d9ceb9';
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(w, i * step);
      ctx.stroke();
    }

    // Queue guide arrows leading toward checkout counter (back-left)
    ctx.fillStyle = '#129954';
    for (let i = 0; i < 3; i++) {
      const gx = 148;
      const gy = 330 - i * 68;
      ctx.fillRect(gx - 28, gy - 10, 56, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('レジ待ち', gx, gy);
      ctx.fillStyle = '#129954';
    }

    // Entrance footstep guide
    ctx.fillStyle = '#ff7a1f';
    ctx.fillRect(280, 446, 90, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WELCOME', 325, 458);
  });
}

// 6. Sidewalk Paving Tiles Texture
export function createSidewalkTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#485266';
    ctx.fillRect(0, 0, w, h);
    const n = 8;
    const s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = ((x * 7 + y * 13) % 3);
        ctx.fillStyle = v === 0 ? '#556078' : v === 1 ? '#4d586e' : '#5a667d';
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
    ctx.strokeStyle = '#333b4d';
    ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, { repeat: [4, 4] });
}

// 7. Promotional Poster Generator
export function createPosterTexture(title, subtitle, bg, accent) {
  return makeCanvasTexture(256, 360, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1b2236';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = accent;
    ctx.fillRect(18, 22, w - 36, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, 62);

    // Stylized food/drink circle illustration
    ctx.fillStyle = '#fff8e8';
    ctx.beginPath();
    ctx.arc(w / 2, 195, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b2236';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w / 2, 195, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1d2438';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(subtitle, w / 2, 312);
  });
}

// 8. Vending Machine Front Display Texture
export function createVendingMachineTexture() {
  return makeCanvasTexture(256, 512, (ctx, w, h) => {
    // Clean white/light-blue vending body
    ctx.fillStyle = '#f2f7ff';
    ctx.fillRect(0, 0, w, h);

    // Illuminated showcase window (top 55%)
    ctx.fillStyle = '#d9f2ff';
    ctx.fillRect(18, 22, w - 36, 265);
    ctx.strokeStyle = '#1a253d';
    ctx.lineWidth = 5;
    ctx.strokeRect(18, 22, w - 36, 265);

    // 3 shelves of colorful Japanese drinks
    const drinkColors = [
      ['#2ec4b6', '#ff595e', '#ffca3a', '#1982c4', '#8ac926', '#ff924c'],
      ['#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#e9c46a', '#6a4c93'],
      ['#ff6b6b', '#4ecdc4', '#ffe66d', '#3a86ff', '#fb5607', '#8338ec'],
    ];
    for (let row = 0; row < 3; row++) {
      const sy = 44 + row * 82;
      // Shelf bar
      ctx.fillStyle = '#eef5ff';
      ctx.fillRect(22, sy + 50, w - 44, 14);
      // Cold/hot strip (blue / red)
      ctx.fillStyle = row === 2 ? '#e63946' : '#1d84e8';
      ctx.fillRect(22, sy + 52, w - 44, 8);

      for (let col = 0; col < 6; col++) {
        const dx = 30 + col * 34;
        ctx.fillStyle = drinkColors[row][col];
        ctx.fillRect(dx, sy + 8, 22, 42);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(dx + 4, sy + 14, 5, 28);
        ctx.strokeStyle = '#1b2438';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, sy + 8, 22, 42);
      }
    }

    // Coin slot + digital price display
    ctx.fillStyle = '#27324a';
    ctx.fillRect(156, 304, 78, 66);
    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('¥130', 195, 332);

    // Pickup chute
    ctx.fillStyle = '#1b2234';
    ctx.fillRect(22, 392, w - 44, 86);
    ctx.strokeStyle = '#5c6b8a';
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 392, w - 44, 86);

    // Promotional side sticker
    ctx.fillStyle = '#1d84e8';
    ctx.fillRect(24, 306, 118, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('つめた〜い', 83, 344);
  });
}

// 9. Community Bulletin Board Texture (小型公告栏)
export function createBulletinBoardTexture() {
  return makeCanvasTexture(256, 192, (ctx, w, h) => {
    // Corkboard backing
    ctx.fillStyle = '#8b684c';
    ctx.fillRect(0, 0, w, h);

    // Header strip
    ctx.fillStyle = '#1c5d47';
    ctx.fillRect(0, 0, w, 30);
    ctx.fillStyle = '#fff9e6';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('町内会 お知らせ', w / 2, 16);

    // Colorful pinned flyers
    const flyers = [
      { x: 14, y: 42, w: 66, h: 86, bg: '#fff8dc', bar: '#e63946' },
      { x: 92, y: 46, w: 72, h: 92, bg: '#e8f6ff', bar: '#2176d2' },
      { x: 176, y: 40, w: 66, h: 76, bg: '#fff0f5', bar: '#ff7a1f' },
      { x: 20, y: 136, w: 94, h: 44, bg: '#eefbe8', bar: '#129954' },
      { x: 132, y: 126, w: 108, h: 52, bg: '#fffbe6', bar: '#d97706' },
    ];
    flyers.forEach((f) => {
      ctx.fillStyle = f.bg;
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = f.bar;
      ctx.fillRect(f.x, f.y, f.w, 14);
      ctx.strokeStyle = '#3c3028';
      ctx.lineWidth = 2;
      ctx.strokeRect(f.x, f.y, f.w, f.h);
      // Tiny text lines
      ctx.fillStyle = '#6c7385';
      for (let l = 0; l < 3; l++) {
        if (f.y + 24 + l * 14 < f.y + f.h - 6) {
          ctx.fillRect(f.x + 8, f.y + 24 + l * 14, f.w - 16, 4);
        }
      }
      // Red/yellow pushpin
      ctx.fillStyle = '#e6333c';
      ctx.beginPath();
      ctx.arc(f.x + f.w / 2, f.y + 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

// 10. Japanese Stop Sign ("止まれ" inverted red triangle)
export function createStopSignTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(20, 26);
    ctx.lineTo(w - 20, 26);
    ctx.lineTo(w / 2, h - 22);
    ctx.closePath();
    ctx.fillStyle = '#d9262e';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('止まれ', w / 2, 96);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('STOP', w / 2, 148);
  });
}

// 11. Doormat Texture
export function createDoormatTexture() {
  return makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#253238';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#129954';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#e5ece9';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('いらっしゃいませ', w / 2, h / 2);
  });
}

// 12. Magazine Cover Atlas (colorful anime magazines)
export function createMagazineTexture(bg, accent, title) {
  return makeCanvasTexture(128, 176, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(w / 2, 104, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(16, 144, w - 32, 18);
  });
}
