import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildStoreExterior } from './storeExterior.js';
import { buildStoreInterior } from './storeInterior.js';
import { buildStreetProps } from './streetProps.js';
import { buildEffects } from './effects.js';

// =========================================================================
// RENDERER & SCENE SETUP (ZERO UI — PURE 3D COLLECTIBLE DIORAMA)
// =========================================================================
const canvas = document.getElementById('diorama-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1222);
scene.fog = new THREE.FogExp2(0x0b1222, 0.011);

// Subtle night-sky gradient backdrop sphere so the diorama floats in a serene rainy night
const skyGeo = new THREE.SphereGeometry(65, 24, 16);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uTopColor: { value: new THREE.Color(0x070c18) },
    uHorizonColor: { value: new THREE.Color(0x162440) },
    uBottomColor: { value: new THREE.Color(0x090e1a) },
  },
  vertexShader: /* glsl */ `
    varying vec3 vPos;
    void main() {
      vPos = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uTopColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uBottomColor;
    varying vec3 vPos;
    void main() {
      float h = vPos.y;
      vec3 col = h >= 0.0
        ? mix(uHorizonColor, uTopColor, pow(h, 0.55))
        : mix(uHorizonColor, uBottomColor, pow(-h, 0.45));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(skyGeo, skyMat));

// =========================================================================
// CAMERA & ORBIT CONTROLS (FREE DRAG, ROTATE, ZOOM, PAN)
// =========================================================================
const camera = new THREE.PerspectiveCamera(
  36,
  window.innerWidth / window.innerHeight,
  0.1,
  160
);
camera.position.set(13.6, 10.4, 14.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-0.4, 1.35, -0.35);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6.5;
controls.maxDistance = 36.0;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.18;
controls.update();

// =========================================================================
// LIGHTING RIG: COOL RAINY NIGHT VS. WARM INVITING KONBINI INTERIOR
// =========================================================================
// Cool rainy night ambient bounce
const hemiLight = new THREE.HemisphereLight(0x4b6ea8, 0x131a2c, 0.95);
scene.add(hemiLight);

// Soft cool moonlight directional key light
const moonLight = new THREE.DirectionalLight(0x7aa4e8, 1.15);
moonLight.position.set(11, 18, 9);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 42;
const d = 10.5;
moonLight.shadow.camera.left = -d;
moonLight.shadow.camera.right = d;
moonLight.shadow.camera.top = d;
moonLight.shadow.camera.bottom = -d;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

// Subtle cool rim light from back-left to separate silhouette
const rimLight = new THREE.DirectionalLight(0x4f78c4, 0.55);
rimLight.position.set(-12, 9, -10);
scene.add(rimLight);

// Warm interior convenience store lights (bright, cozy, unmistakable contrast!)
const intLight1 = new THREE.PointLight(0xfff0d2, 6.2, 10.5, 1.35);
intLight1.position.set(-3.4, 2.85, -2.5);
scene.add(intLight1);

const intLight2 = new THREE.PointLight(0xffe8bd, 5.8, 10.0, 1.35);
intLight2.position.set(-0.6, 2.85, -2.4);
scene.add(intLight2);

const intLight3 = new THREE.PointLight(0xfff3de, 4.6, 9.0, 1.4);
intLight3.position.set(-2.2, 2.75, -4.4);
scene.add(intLight3);

// Warm under-canopy entrance spill light
const canopySpill = new THREE.PointLight(0xffe9c2, 3.2, 7.2, 1.5);
canopySpill.position.set(-1.3, 2.65, 0.45);
scene.add(canopySpill);

// =========================================================================
// ASSEMBLE DIORAMA MODULES
// =========================================================================
const dioramaRoot = new THREE.Group();
scene.add(dioramaRoot);

const exterior = buildStoreExterior();
const interior = buildStoreInterior();
const props = buildStreetProps();
const effects = buildEffects({
  exteriorAnim: exterior.animated,
  interiorAnim: interior.animated,
  propsAnim: props.animated,
});

dioramaRoot.add(exterior.group);
dioramaRoot.add(interior.group);
dioramaRoot.add(props.group);
dioramaRoot.add(effects.group);

// =========================================================================
// RESIZE HANDLER & ANIMATION LOOP
// =========================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  effects.update(dt, elapsed);
  controls.update();
  renderer.render(scene, camera);
}

animate();
