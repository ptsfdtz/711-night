import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createDioramaBase } from './dioramaBase.js';
import { createConvenienceStore } from './convenienceStore.js';
import { createStreetProps } from './streetProps.js';
import { createLivingAnimations } from './animations.js';

// ----------------------------------------------------------------------------
// 1. Renderer & Scene Setup (Zero UI, Full Viewport)
// ----------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1021);
scene.fog = new THREE.FogExp2(0x0b1021, 0.0115);

// ----------------------------------------------------------------------------
// 2. Third-Person Miniature Diorama Camera & OrbitControls
// ----------------------------------------------------------------------------
const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.2,
  120
);
camera.position.set(16.5, 11.8, 18.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-0.5, 1.45, -0.5);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.minDistance = 7.5;
controls.maxDistance = 42.0;
controls.minPolarAngle = 0.15;
controls.maxPolarAngle = Math.PI * 0.485; // Prevent clipping under the square plinth
controls.update();

// ----------------------------------------------------------------------------
// 3. Rainy Night Anime Lighting Rig
// ----------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0x5273a8, 0x161d33, 1.05);
scene.add(hemiLight);

// Cool rainy-night rim/moonlight
const moonLight = new THREE.DirectionalLight(0x8bb6ff, 1.35);
moonLight.position.set(12, 19, 10);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 50;
moonLight.shadow.camera.left = -15;
moonLight.shadow.camera.right = 15;
moonLight.shadow.camera.top = 15;
moonLight.shadow.camera.bottom = -15;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

// Subtle cool indigo back-rim fill
const backRimLight = new THREE.DirectionalLight(0x4a77b5, 0.65);
backRimLight.position.set(-14, 10, -14);
scene.add(backRimLight);

// ----------------------------------------------------------------------------
// 4. Assemble Diorama Components
// ----------------------------------------------------------------------------
const { group: baseGroup, uniforms: baseUniforms } = createDioramaBase();
scene.add(baseGroup);

const { group: storeGroup, refs: storeRefs } = createConvenienceStore(baseUniforms);
scene.add(storeGroup);

const { group: streetGroup, refs: streetRefs } = createStreetProps();
scene.add(streetGroup);

const updateAnimations = createLivingAnimations(scene, storeRefs, streetRefs, baseUniforms);

// ----------------------------------------------------------------------------
// 5. Resize & Render Loop
// ----------------------------------------------------------------------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  updateAnimations(dt, elapsed);
  controls.update();
  renderer.render(scene, camera);
}

animate();
