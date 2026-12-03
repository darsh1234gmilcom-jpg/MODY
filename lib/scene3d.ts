import * as THREE from "three";
import { TextureLoader } from "expo-three";
import type { GameState } from "./game";
import type { Character } from "./sceneTypes";

export type SceneRefs = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; player: THREE.Group; world: THREE.Group; coins: THREE.Mesh[]; disposed: boolean };
const mat = (color: number, metalness = 0, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, metalness, roughness });

function addCity(world: THREE.Group) {
  const glass = new THREE.MeshStandardMaterial({ color: 0x8BD7FF, metalness: 0.2, roughness: 0.22, emissive: 0x16374C });
  const frame = mat(0xEADAC5, 0, 0.7); const dark = mat(0x352E32, 0.1, 0.65);
  const facadeColors = [0xB45B4E, 0x627FA0, 0xC17B48, 0x77915A, 0xA94D49, 0xD0A36F, 0x596E84];
  const awningColors = [0xD94B45, 0xEABF51, 0x338A9A, 0xC85C47, 0x5D7AAB];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const group = new THREE.Group(); const width = i % 3 === 0 ? 4.4 : 3.9; const depth = 5.8; const floors = 3 + (i % 2); const height = floors * 2.35;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat(facadeColors[(i + (side < 0 ? 2 : 0)) % facadeColors.length]!, 0, 0.82)); wall.position.y = height / 2; group.add(wall);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.18, depth + 0.12), mat(0x554B46)); trim.position.y = height + 0.08; group.add(trim);
      for (let level = 0; level < floors; level++) {
        for (const wx of [-1, 1]) {
          const y = 1.25 + level * 2.3; const z = depth / 2 + 0.08;
          const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.93, 1.35, 0.12), frame); windowFrame.position.set(wx * 0.97, y, z); group.add(windowFrame);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.08), glass); pane.position.set(wx * 0.97, y + 0.02, z + 0.08); group.add(pane);
          const divider = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.1, 0.06), dark); divider.position.set(wx * 0.97, y + 0.02, z + 0.13); group.add(divider);
        }
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.65, 0.14), dark); door.position.set(side > 0 ? -0.82 : 0.82, 0.84, depth / 2 + 0.12); group.add(door);
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.06), glass); doorGlass.position.set(door.position.x, 1.1, depth / 2 + 0.21); group.add(doorGlass);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.18, 0.8), mat(awningColors[i % awningColors.length]!, 0, 0.55)); awning.position.set(0, 2.1, depth / 2 + 0.35); group.add(awning);
      for (let stripe = -2; stripe <= 2; stripe++) { const valance = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.08), mat(stripe % 2 ? 0xFFF0D2 : awningColors[(i + 1) % awningColors.length]!, 0, 0.7)); valance.position.set(stripe * 0.72, 1.91, depth / 2 + 0.74); group.add(valance); }
      group.position.set(side * 7.4, 0, 8 - i * 17); group.name = "cityProp"; world.add(group);
    }
  }
  // Concrete walkways and painted curbs frame the rail corridor.
  for (const side of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 120), mat(0xAAA39A, 0, 0.95)); walk.position.set(side * 4.45, 0.01, -35); world.add(walk);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 120), mat(0xE7C052, 0, 0.7)); curb.position.set(side * 3.22, 0.1, -35); world.add(curb);
  }
  // Overhead street cables and occasional cross-beams create a city-street canopy.
  const cable = mat(0x252C35, 0.15, 0.6);
  for (const x of [-4.1, -1.4, 1.4, 4.1]) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 120), cable); line.position.set(x, 9.2, -39); world.add(line); }
  for (let i = 0; i < 4; i++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.3, 0.38), mat(i % 2 ? 0x705444 : 0x39475B, 0.05, 0.75)); beam.position.set(0, 9.35, 5 - i * 34); beam.name = "crossbeam"; world.add(beam); }
  // Warm streetlamps and occasional colored lanterns along both sidewalks.
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? -1 : 1; const x = side * 5.35; const z = -i * 12 - 4; const lampGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.4, 8), mat(0x39434C, 0.35, 0.5)); pole.position.y = 2.2; lampGroup.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.08), mat(0x39434C, 0.35, 0.5)); arm.position.set(-side * 0.27, 4.25, 0); lampGroup.add(arm);
    const shade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.36), mat(i % 3 === 0 ? 0xE8A84A : 0x3F5059, 0.12, 0.42)); shade.position.set(-side * 0.5, 4.18, 0); lampGroup.add(shade);
    const point = new THREE.PointLight(i % 3 === 0 ? 0xFFB15C : 0x77D8FF, 25, 10); point.position.set(-side * 0.5, 3.95, 0); lampGroup.add(point);
    lampGroup.position.set(x, 0, z); lampGroup.name = "cityProp"; world.add(lampGroup);
  }
}

export function makeScene(width: number, height: number, character: Character): SceneRefs {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#64B9E9"); scene.fog = new THREE.Fog("#64B9E9", 42, 125);
  const camera = new THREE.PerspectiveCamera(54, width / Math.max(1, height), 0.1, 150); camera.position.set(0, 5.4, 10.5); camera.lookAt(0, 1.5, camera.aspect < 0.65 ? -4 : -7);
  scene.add(new THREE.HemisphereLight(0xE3F5FF, 0x51433A, 2.2)); const sun = new THREE.DirectionalLight(0xFFF0D5, 2.5); sun.position.set(-5, 12, 7); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), mat(0x55585A, 0, 1)); floor.rotation.x = -Math.PI / 2; floor.position.z = -40; scene.add(floor);
  const world = new THREE.Group(); scene.add(world);
  for (const x of [-2.2, 0, 2.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 120), mat(0xBAC3C5, 0.75, 0.3)); rail.position.set(x - 0.4, 0.13, -35); world.add(rail);
    const rail2 = rail.clone(); rail2.position.x = x + 0.4; world.add(rail2);
    for (let z = 4; z > -100; z -= 2.4) { const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.22), mat(0x75573D, 0, 0.9)); sleeper.position.set(x, 0.04, z); sleeper.name = "sleeper"; world.add(sleeper); }
  }
  addCity(world);

  const player = new THREE.Group(); player.position.set(0, 0, 3); scene.add(player);
  if (character.id === "mody") {
    const texture = new TextureLoader().load(require("../assets/images/player.png")); texture.colorSpace = THREE.SRGBColorSpace;
    const figure = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 3.38), new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false })); figure.position.y = 1.68; figure.name = "playerArtwork"; player.add(figure);
  } else {
    const bodyMat = mat(Number(`0x${character.color.slice(1)}`), 0, 0.45); const skin = mat(0xD79565, 0, 0.6); const dark = mat(0x18252B, 0, 0.7);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.65, 4, 8), bodyMat); body.position.y = 1.18; player.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), skin); head.position.y = 1.92; player.add(head);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(Number(`0x${character.hat.slice(1)}`))); cap.position.y = 2.13; player.add(cap);
    for (const side of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.43, 3, 6), skin); arm.position.set(side * 0.43, 1.28, 0); arm.name = side < 0 ? "armL" : "armR"; player.add(arm); const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 3, 6), dark); leg.position.set(side * 0.2, 0.48, 0); leg.name = side < 0 ? "legL" : "legR"; player.add(leg); }
  }

  const coins: THREE.Mesh[] = [];
  const bodyMaterials = [mat(0xE8EBE6, 0.08, 0.38), mat(0xEAA147, 0.12, 0.38), mat(0xBD514A, 0.08, 0.48), mat(0x526D85, 0.18, 0.38)];
  const roofMat = mat(0x737983, 0.2, 0.4); const glass = new THREE.MeshStandardMaterial({ color: 0x78CFFF, metalness: 0.35, roughness: 0.16, emissive: 0x102D4B }); const trim = mat(0x313744, 0.25, 0.45); const red = mat(0xD8444B, 0.08, 0.4); const gold = new THREE.MeshStandardMaterial({ color: 0xFFE59A, emissive: 0xFFAA42, emissiveIntensity: 0.7 });
  for (let i = 0; i < 6; i++) {
    const train = new THREE.Group(); const cargo = i % 3 === 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, cargo ? 2.35 : 2.02, 6.0), cargo ? mat(0xA9473F, 0.08, 0.55) : bodyMaterials[i % bodyMaterials.length]!); body.position.y = cargo ? 1.26 : 1.12; train.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.42, 6.16), roofMat); roof.position.y = cargo ? 2.55 : 2.32; train.add(roof);
    if (cargo) {
      const openLoad = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 5.5), mat(0x4C4541, 0, 0.95)); openLoad.position.set(0, 2.15, 0); train.add(openLoad);
      for (const side of [-1, 1]) for (let z = -2.55; z <= 2.56; z += 0.45) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.15, 0.09), mat(0xD26B55, 0, 0.6)); rib.position.set(side * 0.88, 1.25, z); train.add(rib); }
    } else {
      const frontBand = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 0.08), trim); frontBand.position.set(0, 2.02, 3.04); train.add(frontBand);
      for (const side of [-1, 1]) { const window = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.92, 0.09), glass); window.position.set(side * 0.37, 1.55, 3.04); train.add(window); }
      const lowerNose = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.18), red); lowerNose.position.set(0, 0.75, 3.06); train.add(lowerNose);
      for (const side of [-1, 1]) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), gold); lamp.position.set(side * 0.62, 0.68, 3.17); train.add(lamp); }
    }
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.28), trim); bumper.position.set(0, 0.35, 3.08); train.add(bumper);
    for (const side of [-1, 1]) for (const z of [-1.85, 1.85]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.18, 14), trim); wheel.rotation.z = Math.PI / 2; wheel.position.set(side * 0.87, 0.42, z); train.add(wheel); }
    if (!cargo) for (let j = -2; j <= 2; j++) { const vent = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.38), mat(0x41444D, 0.15, 0.5)); vent.position.set(0, 2.55, j * 0.9); train.add(vent); }
    train.position.set([-2.2, 0, 2.2][i % 3]!, 0, -10 - i * 14); train.name = "train"; world.add(train);
  }
  for (let i = 0; i < 18; i++) { const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0xFFE161, metalness: 0.65, roughness: 0.18, emissive: 0xC87900, emissiveIntensity: 0.8 })); coin.rotation.x = Math.PI / 2; coin.position.set([-2.2, 0, 2.2][i % 3]!, 1.4, -4 - Math.floor(i / 3) * 5); coin.name = "coin"; world.add(coin); coins.push(coin); }
  return { scene, camera, player, world, coins, disposed: false };
}

export function animateScene(refs: SceneRefs, state: GameState, elapsed: number) {
  refs.player.position.x += ((state.lane * 2.2) - refs.player.position.x) * 0.2;
  const airborne = elapsed < state.jumpUntil || elapsed < state.jetpackUntil;
  refs.player.position.y = airborne ? 0.65 + Math.abs(Math.sin(elapsed / 130)) * (elapsed < state.shoesUntil ? 1.4 : 0.8) : Math.abs(Math.sin(elapsed / 95)) * 0.035;
  refs.player.scale.y = elapsed < state.slideUntil ? 0.58 : 1;
  refs.player.rotation.z = (state.lane * -0.08) + Math.sin(elapsed / 90) * 0.025;
  for (const part of refs.player.children) { if (part.name === "armL") part.rotation.z = Math.sin(elapsed / 95) * 0.72; if (part.name === "armR") part.rotation.z = -Math.sin(elapsed / 95) * 0.72; if (part.name === "legL") part.rotation.x = Math.sin(elapsed / 95) * 0.65; if (part.name === "legR") part.rotation.x = -Math.sin(elapsed / 95) * 0.65; }
  for (const obj of refs.world.children) {
    if (obj.name === "sleeper") { obj.position.z += state.speed * (elapsed % 34) * 0.014; if (obj.position.z > 5) obj.position.z -= 110; }
    if (obj.name === "train") { obj.position.z += state.speed * (elapsed % 25) * 0.008; if (obj.position.z > 7) obj.position.z = -56 - Math.random() * 20; }
    if (obj.name === "cityProp" || obj.name === "crossbeam") { obj.position.z += state.speed * 0.22; if (obj.position.z > 14) obj.position.z -= 120; }
  }
  for (const coin of refs.coins) { coin.rotation.y += 0.07; coin.position.y = 1.35 + Math.sin(elapsed / 180 + coin.position.z) * 0.12; coin.position.z += state.speed * 0.035; if (coin.position.z > 8) coin.position.z = -85 - Math.random() * 10; }
  refs.camera.position.x += (refs.player.position.x * 0.35 - refs.camera.position.x) * 0.035; refs.camera.lookAt(refs.player.position.x * 0.28, 1.5, refs.camera.aspect < 0.65 ? -4 : -7);
}
