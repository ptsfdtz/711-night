import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildDioramaBase, buildKonbini } from './konbini.js';
import { buildStreetCornerProps, buildRainAndRipples } from './street.js';

// 1. Scene, Camera & Renderer Setup (Zero UI elements, pure interactive 3D miniature diorama)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1222);
scene.fog = new THREE.FogExp2(0x0b1222, 0.015);

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
// Elevated 3/4 isometric-style angle looking directly into the corner konbini & wet intersection
camera.position.set(13.8, 10.6, 15.6);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

// 2. Smooth OrbitControls for Free Dragging, Rotating & Zooming of the Miniature Model
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-0.3, 1.85, -0.3);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 7.5;
controls.maxDistance = 36.0;
controls.maxPolarAngle = Math.PI / 2 - 0.04; // Prevent clipping below the table plane
controls.update();

// 3. Contrast Lighting: Cool Rainy Night Exterior vs. Warm Glowing Konbini Interior
const ambientLight = new THREE.AmbientLight(0x283e66, 1.35);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x3b5998, 0x162035, 1.1);
scene.add(hemiLight);

// Cool moonlight directional light casting clean anime shadows across the diorama
const moonLight = new THREE.DirectionalLight(0x7ca7eb, 1.35);
moonLight.position.set(-11, 18, 12);
moonLight.castShadow = true;
moonLight.shadow.mapSize.width = 2048;
moonLight.shadow.mapSize.height = 2048;
moonLight.shadow.camera.near = 1;
moonLight.shadow.camera.far = 45;
const d = 12;
moonLight.shadow.camera.left = -d;
moonLight.shadow.camera.right = d;
moonLight.shadow.camera.top = d;
moonLight.shadow.camera.bottom = -d;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

// Warm Interior Konbini Lights (creating rich golden spillover onto the wet sidewalk & puddles)
const interiorMainLight = new THREE.PointLight(0xffb85c, 7.5, 13, 1.4);
interiorMainLight.position.set(-0.6, 2.8, -1.5);
interiorMainLight.castShadow = true;
scene.add(interiorMainLight);

const interiorWindowSpillFront = new THREE.PointLight(0xffaa44, 5.2, 9.5, 1.5);
interiorWindowSpillFront.position.set(-0.8, 2.1, 1.6);
scene.add(interiorWindowSpillFront);

const interiorWindowSpillEast = new THREE.PointLight(0xffb454, 4.8, 9.0, 1.5);
interiorWindowSpillEast.position.set(2.8, 2.1, -1.8);
scene.add(interiorWindowSpillEast);

// Street Lamp Cool Cyan Light & Vending Machine Neon Glow
const streetLampLight = new THREE.PointLight(0x7dd3fc, 4.5, 11, 1.5);
streetLampLight.position.set(-3.5, 4.7, 3.7);
scene.add(streetLampLight);

const vendingGlowLight = new THREE.PointLight(0x60a5fa, 2.8, 6.5, 1.6);
vendingGlowLight.position.set(-5.4, 1.5, 1.5);
scene.add(vendingGlowLight);

// Alleyway Red Chochin Lantern Warm Glow
const lanternLight = new THREE.PointLight(0xf87171, 3.2, 6.5, 1.6);
lanternLight.position.set(-5.6, 2.4, -0.6);
scene.add(lanternLight);

// 4. Assemble Complete Miniature Corner Scene
const animatedRefs = {};

const dioramaBase = buildDioramaBase(animatedRefs);
scene.add(dioramaBase);

const konbini = buildKonbini(animatedRefs);
scene.add(konbini);

const streetProps = buildStreetCornerProps(animatedRefs);
scene.add(streetProps);

const rainAndRipples = buildRainAndRipples(animatedRefs);
scene.add(rainAndRipples);

// 5. Animation Loop (Rain, Eaves Drips, Puddle Ripples, Glass Droplets, Sliding Doors, Sign Flicker, Traffic Lights)
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // 5.1 Update Puddle Neon Reflection Ripples & Window Rain Streak Shaders
  if (animatedRefs.puddleUniforms) {
    animatedRefs.puddleUniforms.uTime.value = elapsed;
  }
  if (animatedRefs.glassUniforms) {
    animatedRefs.glassUniforms.uTime.value = elapsed;
  }

  // 5.2 Update Falling Rain, Eaves Water Drops & Expanding Puddle Ripple Rings
  if (animatedRefs.updateRainAndRipples) {
    animatedRefs.updateRainAndRipples(dt);
  }

  // 5.3 Subtle Neon Flicker on Konbini Fascia & Pylon Signboard
  const flickerWave =
    0.92 +
    0.05 * Math.sin(elapsed * 3.2) +
    (Math.sin(elapsed * 19.7) > 0.96 ? -0.14 : 0.0);
  if (animatedRefs.fasciaMat) {
    animatedRefs.fasciaMat.emissiveIntensity = flickerWave;
  }
  if (animatedRefs.pylonSignMat) {
    animatedRefs.pylonSignMat.emissiveIntensity = flickerWave * 1.03;
  }
  interiorMainLight.intensity = 7.2 + Math.sin(elapsed * 2.5) * 0.25;

  // 5.4 Occasional Automatic Sliding Door Opening & Closing Cycle (every 10 seconds)
  if (animatedRefs.doorLeft && animatedRefs.doorRight) {
    const cycle = elapsed % 10.5;
    let openAmount = 0;
    if (cycle > 1.5 && cycle < 2.4) {
      openAmount = THREE.MathUtils.smoothstep(cycle, 1.5, 2.4);
    } else if (cycle >= 2.4 && cycle <= 5.2) {
      openAmount = 1.0;
    } else if (cycle > 5.2 && cycle < 6.2) {
      openAmount = 1.0 - THREE.MathUtils.smoothstep(cycle, 5.2, 6.2);
    }
    const slideOffset = openAmount * 0.92;
    animatedRefs.doorLeft.position.x = -0.58 - slideOffset;
    animatedRefs.doorRight.position.x = 0.58 + slideOffset;
  }

  // 5.5 Subtle Traffic Signal Phase Change (Green -> Amber -> Red -> Green)
  if (animatedRefs.trafficLights) {
    const tCycle = elapsed % 15.0;
    const { red, yellow, green } = animatedRefs.trafficLights;
    if (tCycle < 7.5) {
      green.emissiveIntensity = 1.35;
      yellow.emissiveIntensity = 0.12;
      red.emissiveIntensity = 0.12;
    } else if (tCycle < 9.5) {
      green.emissiveIntensity = 0.12;
      yellow.emissiveIntensity = 1.35;
      red.emissiveIntensity = 0.12;
    } else {
      green.emissiveIntensity = 0.12;
      yellow.emissiveIntensity = 0.12;
      red.emissiveIntensity = 1.35;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

// 6. Responsive Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
