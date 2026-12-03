import * as THREE from "three";
import type { GameState } from "./game";
import type { Character } from "./sceneTypes";
export type SceneRefs = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; player: THREE.Group; world: THREE.Group; coins: THREE.Mesh[]; disposed: boolean };
export function makeScene(width: number, height: number, character: Character): SceneRefs {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#72B8D1"); scene.fog = new THREE.Fog("#72B8D1", 26, 95);
  const camera = new THREE.PerspectiveCamera(54, width / Math.max(1, height), 0.1, 130); camera.position.set(0, 5.4, 10.5); camera.lookAt(0, 1.2, -7);
  scene.add(new THREE.HemisphereLight(0xD6F6FF, 0x173321, 2.1)); const sun = new THREE.DirectionalLight(0xFFF1CE, 2.3); sun.position.set(-5, 10, 5); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ color: 0x244D42, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -40; scene.add(floor);
  const world = new THREE.Group(); scene.add(world);
  for (const x of [-2.2, 0, 2.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 120), new THREE.MeshStandardMaterial({ color: 0xBAC3C5, metalness: 0.75, roughness: 0.3 })); rail.position.set(x - 0.4, 0.07, -35); world.add(rail);
    const rail2 = rail.clone(); rail2.position.x = x + 0.4; world.add(rail2);
    for (let z = 4; z > -100; z -= 2.4) { const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0x75573D, roughness: 0.9 })); sleeper.position.set(x, 0.02, z); sleeper.name = "sleeper"; world.add(sleeper); }
  }
  for (let i = 0; i < 12; i++) { const x = i % 2 ? -5.4 : 5.4; const light = new THREE.PointLight(i % 2 ? 0x35D9FF : 0xFF9D38, 45, 13); light.position.set(x, 3.2, -i * 7 - 3); world.add(light); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x334650, metalness: 0.4 })); post.position.set(x, 1.7, -i * 7 - 3); world.add(post); }
  const player = new THREE.Group(); player.position.set(0, 0, 3); scene.add(player);
  const bodyMat = new THREE.MeshStandardMaterial({ color: character.color, roughness: 0.45 }); const skin = new THREE.MeshStandardMaterial({ color: 0xD79565, roughness: 0.6 }); const dark = new THREE.MeshStandardMaterial({ color: 0x18252B, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.65, 4, 8), bodyMat); body.position.y = 1.18; player.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), skin); head.position.y = 1.92; player.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: character.hat })); cap.position.y = 2.13; player.add(cap);
  const limbs: THREE.Mesh[] = [];
  for (const side of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.43, 3, 6), skin); arm.position.set(side * 0.43, 1.28, 0); arm.name = side < 0 ? "armL" : "armR"; player.add(arm); limbs.push(arm); const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 3, 6), dark); leg.position.set(side * 0.2, 0.48, 0); leg.name = side < 0 ? "legL" : "legR"; player.add(leg); limbs.push(leg); }
  const coins: THREE.Mesh[] = [];
  const trainMat = new THREE.MeshStandardMaterial({ color: 0xEA6158, metalness: 0.2, roughness: 0.4 });
  for (let i = 0; i < 6; i++) { const train = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.65, 6.2), trainMat); hull.position.y = 1.38; train.add(hull); const front = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.12), new THREE.MeshStandardMaterial({ color: 0x76D9FF, metalness: 0.6, roughness: 0.2 })); front.position.set(0, 1.65, 3.13); train.add(front); train.position.set([-2.2, 0, 2.2][i % 3]!, 0, -10 - Math.floor(i / 3) * 31); train.name = "train"; world.add(train); }
  for (let i = 0; i < 18; i++) { const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xFFD34A, metalness: 0.85, roughness: 0.2, emissive: 0x6B4300 })); coin.rotation.x = Math.PI / 2; coin.position.set([-2.2, 0, 2.2][i % 3]!, 1.4, -4 - Math.floor(i / 3) * 5); coin.name = "coin"; world.add(coin); coins.push(coin); }
  return { scene, camera, player, world, coins, disposed: false };
}
export function animateScene(refs: SceneRefs, state: GameState, elapsed: number) {
  refs.player.position.x += ((state.lane * 2.2) - refs.player.position.x) * 0.2;
  const airborne = elapsed < state.jumpUntil || elapsed < state.jetpackUntil;
  refs.player.position.y = airborne ? 0.65 + Math.abs(Math.sin(elapsed / 130)) * (elapsed < state.shoesUntil ? 1.4 : 0.8) : 0;
  refs.player.scale.y = elapsed < state.slideUntil ? 0.58 : 1;
  refs.player.rotation.z = (state.lane * -0.08) + Math.sin(elapsed / 90) * 0.025;
  for (const part of refs.player.children) { if (part.name === "armL") part.rotation.z = Math.sin(elapsed / 95) * 0.72; if (part.name === "armR") part.rotation.z = -Math.sin(elapsed / 95) * 0.72; if (part.name === "legL") part.rotation.x = Math.sin(elapsed / 95) * 0.65; if (part.name === "legR") part.rotation.x = -Math.sin(elapsed / 95) * 0.65; }
  for (const obj of refs.world.children) { if (obj.name === "sleeper") { obj.position.z += state.speed * (elapsed % 34) * 0.014; if (obj.position.z > 5) obj.position.z -= 110; } if (obj.name === "train") { obj.position.z += state.speed * (elapsed % 25) * 0.008; if (obj.position.z > 7) obj.position.z = -56 - Math.random() * 20; } }
  for (const coin of refs.coins) { coin.rotation.y += 0.07; coin.position.y = 1.35 + Math.sin(elapsed / 180 + coin.position.z) * 0.12; coin.position.z += state.speed * 0.035; if (coin.position.z > 8) coin.position.z = -85 - Math.random() * 10; }
  refs.camera.position.x += (refs.player.position.x * 0.35 - refs.camera.position.x) * 0.035; refs.camera.lookAt(refs.player.position.x * 0.28, 1.2, -7);
}
