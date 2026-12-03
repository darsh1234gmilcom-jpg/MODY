import * as THREE from "three";
import { TextureLoader } from "expo-three";
import type { GameState } from "./game";
import type { Character } from "./sceneTypes";

export type SceneRefs = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; player: THREE.Group; world: THREE.Group; coins: THREE.Mesh[]; disposed: boolean };
const mat = (color: number, metalness = 0, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, metalness, roughness });

export function makeScene(width: number, height: number, character: Character): SceneRefs {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#72B8D1"); scene.fog = new THREE.Fog("#72B8D1", 26, 95);
  const camera = new THREE.PerspectiveCamera(54, width / Math.max(1, height), 0.1, 130); camera.position.set(0, 5.4, 10.5); camera.lookAt(0, 1.2, -7);
  scene.add(new THREE.HemisphereLight(0xD6F6FF, 0x173321, 2.1)); const sun = new THREE.DirectionalLight(0xFFF1CE, 2.3); sun.position.set(-5, 10, 5); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), mat(0x244D42, 0, 1)); floor.rotation.x = -Math.PI / 2; floor.position.z = -40; scene.add(floor);
  const world = new THREE.Group(); scene.add(world);
  for (const x of [-2.2, 0, 2.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 120), mat(0xBAC3C5, 0.75, 0.3)); rail.position.set(x - 0.4, 0.07, -35); world.add(rail);
    const rail2 = rail.clone(); rail2.position.x = x + 0.4; world.add(rail2);
    for (let z = 4; z > -100; z -= 2.4) { const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.22), mat(0x75573D, 0, 0.9)); sleeper.position.set(x, 0.02, z); sleeper.name = "sleeper"; world.add(sleeper); }
  }
  for (let i = 0; i < 12; i++) { const x = i % 2 ? -5.4 : 5.4; const light = new THREE.PointLight(i % 2 ? 0x35D9FF : 0xFF9D38, 45, 13); light.position.set(x, 3.2, -i * 7 - 3); world.add(light); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), mat(0x334650, 0.4)); post.position.set(x, 1.7, -i * 7 - 3); world.add(post); }

  const player = new THREE.Group(); player.position.set(0, 0, 3); scene.add(player);
  if (character.id === "mody") {
    const texture = new TextureLoader().load(require("../assets/images/player.png"));
    texture.colorSpace = THREE.SRGBColorSpace;
    const figure = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 3.38), new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false }));
    figure.position.y = 1.68; figure.name = "playerArtwork"; player.add(figure);
  } else {
    const bodyMat = mat(Number(`0x${character.color.slice(1)}`), 0, 0.45); const skin = mat(0xD79565, 0, 0.6); const dark = mat(0x18252B, 0, 0.7);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.65, 4, 8), bodyMat); body.position.y = 1.18; player.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), skin); head.position.y = 1.92; player.add(head);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(Number(`0x${character.hat.slice(1)}`))); cap.position.y = 2.13; player.add(cap);
    for (const side of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.43, 3, 6), skin); arm.position.set(side * 0.43, 1.28, 0); arm.name = side < 0 ? "armL" : "armR"; player.add(arm); const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 3, 6), dark); leg.position.set(side * 0.2, 0.48, 0); leg.name = side < 0 ? "legL" : "legR"; player.add(leg); }
  }

  const coins: THREE.Mesh[] = [];
  const orange = mat(0xF29A42, 0.12, 0.38); const roofMat = mat(0x777A83, 0.12, 0.42); const glass = new THREE.MeshStandardMaterial({ color: 0x78CFFF, metalness: 0.35, roughness: 0.16, emissive: 0x102D4B }); const trim = mat(0x313744, 0.25, 0.45); const red = mat(0xD8444B, 0.08, 0.4); const gold = new THREE.MeshStandardMaterial({ color: 0xFFE59A, emissive: 0xFFAA42, emissiveIntensity: 0.7 });
  for (let i = 0; i < 6; i++) {
    const train = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.02, 6.0), orange); body.position.y = 1.12; train.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.42, 6.16), roofMat); roof.position.y = 2.32; train.add(roof);
    const frontBand = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 0.08), trim); frontBand.position.set(0, 2.02, 3.04); train.add(frontBand);
    for (const side of [-1, 1]) { const window = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.92, 0.09), glass); window.position.set(side * 0.37, 1.55, 3.04); train.add(window); }
    const lowerNose = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.18), red); lowerNose.position.set(0, 0.75, 3.06); train.add(lowerNose);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.28), trim); bumper.position.set(0, 0.35, 3.08); train.add(bumper);
    for (const side of [-1, 1]) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), gold); lamp.position.set(side * 0.62, 0.68, 3.17); train.add(lamp); }
    for (const side of [-1, 1]) for (const z of [-1.85, 1.85]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.18, 14), trim); wheel.rotation.z = Math.PI / 2; wheel.position.set(side * 0.87, 0.42, z); train.add(wheel); }
    for (let j = -2; j <= 2; j++) { const vent = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.38), mat(0x41444D, 0.15, 0.5)); vent.position.set(0, 2.55, j * 0.9); train.add(vent); }
    train.position.set([-2.2, 0, 2.2][i % 3]!, 0, -10 - Math.floor(i / 3) * 31); train.name = "train"; world.add(train);
  }
  for (let i = 0; i < 18; i++) { const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xFFD34A, metalness: 0.85, roughness: 0.2, emissive: 0x6B4300 })); coin.rotation.x = Math.PI / 2; coin.position.set([-2.2, 0, 2.2][i % 3]!, 1.4, -4 - Math.floor(i / 3) * 5); coin.name = "coin"; world.add(coin); coins.push(coin); }
  return { scene, camera, player, world, coins, disposed: false };
}

export function animateScene(refs: SceneRefs, state: GameState, elapsed: number) {
  refs.player.position.x += ((state.lane * 2.2) - refs.player.position.x) * 0.2;
  const airborne = elapsed < state.jumpUntil || elapsed < state.jetpackUntil;
  refs.player.position.y = airborne ? 0.65 + Math.abs(Math.sin(elapsed / 130)) * (elapsed < state.shoesUntil ? 1.4 : 0.8) : Math.abs(Math.sin(elapsed / 95)) * 0.035;
  refs.player.scale.y = elapsed < state.slideUntil ? 0.58 : 1;
  refs.player.rotation.z = (state.lane * -0.08) + Math.sin(elapsed / 90) * 0.025;
  for (const part of refs.player.children) { if (part.name === "armL") part.rotation.z = Math.sin(elapsed / 95) * 0.72; if (part.name === "armR") part.rotation.z = -Math.sin(elapsed / 95) * 0.72; if (part.name === "legL") part.rotation.x = Math.sin(elapsed / 95) * 0.65; if (part.name === "legR") part.rotation.x = -Math.sin(elapsed / 95) * 0.65; }
  for (const obj of refs.world.children) { if (obj.name === "sleeper") { obj.position.z += state.speed * (elapsed % 34) * 0.014; if (obj.position.z > 5) obj.position.z -= 110; } if (obj.name === "train") { obj.position.z += state.speed * (elapsed % 25) * 0.008; if (obj.position.z > 7) obj.position.z = -56 - Math.random() * 20; } }
  for (const coin of refs.coins) { coin.rotation.y += 0.07; coin.position.y = 1.35 + Math.sin(elapsed / 180 + coin.position.z) * 0.12; coin.position.z += state.speed * 0.035; if (coin.position.z > 8) coin.position.z = -85 - Math.random() * 10; }
  refs.camera.position.x += (refs.player.position.x * 0.35 - refs.camera.position.x) * 0.035; refs.camera.lookAt(refs.player.position.x * 0.28, 1.2, -7);
}
