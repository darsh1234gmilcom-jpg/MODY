import * as THREE from "three";
import { TextureLoader } from "expo-three";
import type { GameState, RunnerItem } from "./game";
import type { Character } from "./sceneTypes";
import { CHARACTER_IMAGES } from "./characterAssets";

export type SceneRefs = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; player: THREE.Group; world: THREE.Group; items: Map<number, THREE.Group>; disposed: boolean; lastElapsed: number };
const mat = (color: number, metalness = 0, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, metalness, roughness });

function addCity(world: THREE.Group) {
  const glass = new THREE.MeshStandardMaterial({ color: 0x8BD7FF, metalness: 0.2, roughness: 0.22, emissive: 0x16374C });
  const frame = mat(0xEADAC5, 0, 0.7); const dark = mat(0x352E32, 0.1, 0.65);
  const facadeColors = [0xB45B4E, 0x627FA0, 0xC17B48, 0x77915A, 0xA94D49, 0xD0A36F, 0x596E84]; const awningColors = [0xD94B45, 0xEABF51, 0x338A9A, 0xC85C47, 0x5D7AAB];
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const group = new THREE.Group(); const width = i % 3 === 0 ? 4.4 : 3.9; const depth = 5.8; const floors = 3 + (i % 2); const height = floors * 2.35;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat(facadeColors[(i + (side < 0 ? 2 : 0)) % facadeColors.length]!, 0, 0.82)); wall.position.y = height / 2; group.add(wall);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.18, depth + 0.12), mat(0x554B46)); trim.position.y = height + 0.08; group.add(trim);
    for (let level = 0; level < floors; level++) for (const wx of [-1, 1]) {
      const y = 1.25 + level * 2.3; const z = depth / 2 + 0.08;
      const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.93, 1.35, 0.12), frame); windowFrame.position.set(wx * 0.97, y, z); group.add(windowFrame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.08), glass); pane.position.set(wx * 0.97, y + 0.02, z + 0.08); group.add(pane);
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.1, 0.06), dark); divider.position.set(wx * 0.97, y + 0.02, z + 0.13); group.add(divider);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.65, 0.14), dark); door.position.set(side > 0 ? -0.82 : 0.82, 0.84, depth / 2 + 0.12); group.add(door);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.06), glass); doorGlass.position.set(door.position.x, 1.1, depth / 2 + 0.21); group.add(doorGlass);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.18, 0.8), mat(awningColors[i % awningColors.length]!, 0, 0.55)); awning.position.set(0, 2.1, depth / 2 + 0.35); group.add(awning);
    for (let stripe = -2; stripe <= 2; stripe++) { const valance = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.08), mat(stripe % 2 ? 0xFFF0D2 : awningColors[(i + 1) % awningColors.length]!, 0, 0.7)); valance.position.set(stripe * 0.72, 1.91, depth / 2 + 0.74); group.add(valance); }
    group.position.set(side * 7.4, 0, 8 - i * 17); group.name = "cityProp"; world.add(group);
  }
  for (const side of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 120), mat(0xAAA39A, 0, 0.95)); walk.position.set(side * 4.45, 0.01, -35); world.add(walk);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 120), mat(0xE7C052, 0, 0.7)); curb.position.set(side * 3.22, 0.1, -35); world.add(curb);
  }
  const cable = mat(0x252C35, 0.15, 0.6);
  for (const x of [-4.1, -1.4, 1.4, 4.1]) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 120), cable); line.position.set(x, 9.2, -39); world.add(line); }
  for (let i = 0; i < 4; i++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.3, 0.38), mat(i % 2 ? 0x705444 : 0x39475B, 0.05, 0.75)); beam.position.set(0, 9.35, 5 - i * 34); beam.name = "crossbeam"; world.add(beam); }
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? -1 : 1; const lampGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.4, 8), mat(0x39434C, 0.35, 0.5)); pole.position.y = 2.2; lampGroup.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.08), mat(0x39434C, 0.35, 0.5)); arm.position.set(-side * 0.27, 4.25, 0); lampGroup.add(arm);
    const shade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.36), mat(i % 3 === 0 ? 0xE8A84A : 0x3F5059, 0.12, 0.42)); shade.position.set(-side * 0.5, 4.18, 0); lampGroup.add(shade);
    const point = new THREE.PointLight(i % 3 === 0 ? 0xFFB15C : 0x77D8FF, 25, 10); point.position.set(-side * 0.5, 3.95, 0); lampGroup.add(point);
    lampGroup.position.set(side * 5.35, 0, -i * 12 - 4); lampGroup.name = "cityProp"; world.add(lampGroup);
  }
}

function addRailBridges(world: THREE.Group) {
  const deckMat = mat(0x46566A, 0.2, 0.62); const gold = mat(0xEAC45D, 0.22, 0.42); const supportMat = mat(0x667889, 0.15, 0.68);
  for (let i = 0; i < 4; i++) {
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.42, 2.8), deckMat); deck.position.y = 5.35; bridge.add(deck);
    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.2, 0.78), supportMat); pier.position.set(side * 5.05, 2.6, 0); bridge.add(pier);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.12, 0.13), gold); rail.position.set(0, 5.72, side * 1.18); bridge.add(rail);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), supportMat); for (let x = -4.6; x <= 4.61; x += 1.15) { post.position.set(x, 5.68, side * 1.18); bridge.add(post.clone()); }
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xFFE294, emissive: 0xF2A936, emissiveIntensity: 0.8 })); beacon.position.set(side * 4.68, 6.02, 0); bridge.add(beacon);
    }
    bridge.position.z = -24 - i * 40; bridge.name = "bridgeProp"; world.add(bridge);
  }
}

function makeTrain(cargo: boolean) {
  const group = new THREE.Group(); const trim = mat(0x303947, 0.25, 0.45); const glass = new THREE.MeshStandardMaterial({ color: 0x67C9FF, metalness: 0.35, roughness: 0.16, emissive: 0x11334E });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.78, cargo ? 2.35 : 2.05, 6), cargo ? mat(0xB64E44, 0.08, 0.55) : mat(0xE9ECEA, 0.12, 0.38)); body.position.y = cargo ? 1.25 : 1.13; group.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 6.15), mat(0x69717E, 0.25, 0.42)); roof.position.y = cargo ? 2.5 : 2.32; group.add(roof);
  if (cargo) {
    const load = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 5.45), mat(0x514843, 0, 0.95)); load.position.y = 2.08; group.add(load);
    for (const side of [-1, 1]) for (let z = -2.55; z <= 2.56; z += 0.42) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.1, 0.08), mat(0xD26B55, 0, 0.6)); rib.position.set(side * 0.91, 1.2, z); group.add(rib); }
  } else {
    for (const side of [-1, 1]) { const pane = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.92, 0.09), glass); pane.position.set(side * 0.38, 1.58, 3.04); group.add(pane); }
    const windshieldBand = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 0.09), mat(0x343B4B)); windshieldBand.position.set(0, 2.08, 3.05); group.add(windshieldBand);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.42, 0.16), mat(0x48536A)); nose.position.set(0, 0.72, 3.05); group.add(nose);
    for (const side of [-1, 1]) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshStandardMaterial({ color: 0xFFE18C, emissive: 0xFFAF36, emissiveIntensity: 0.8 })); lamp.position.set(side * 0.64, 0.65, 3.16); group.add(lamp); }
    for (let z = -2.2; z <= 2.21; z += 1.1) { const vent = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 0.48), trim); vent.position.set(0, 2.54, z); group.add(vent); }
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.2, 0.28), trim); bumper.position.set(0, 0.32, 3.08); group.add(bumper);
  for (const side of [-1, 1]) for (const z of [-1.9, 1.9]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 14), trim); wheel.rotation.z = Math.PI / 2; wheel.position.set(side * 0.88, 0.38, z); group.add(wheel); }
  return group;
}

function makeRunnerObject(kind: RunnerItem["kind"]) {
  const group = new THREE.Group();
  if (kind === "train") return makeTrain(Math.random() < 0.24);
  if (kind === "coin") {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0xFFE161, metalness: 0.65, roughness: 0.18, emissive: 0xC87900, emissiveIntensity: 0.8 })); coin.rotation.x = Math.PI / 2; coin.position.y = 1.35; group.add(coin);
    const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const angle = -Math.PI / 2 + i * Math.PI / 5; const radius = i % 2 === 0 ? 0.19 : 0.085; const x = Math.cos(angle) * radius; const y = Math.sin(angle) * radius; if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y); } shape.closePath();
    const star = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: 0xFFF5B8, side: THREE.DoubleSide })); star.rotation.x = -Math.PI / 2; star.position.set(0, 1.41, 0.01); group.add(star); return group;
  }
  if (kind === "gift") {
    const boxMat = mat(0xE84D55, 0.05, 0.42); const ribbonMat = mat(0xFFD45C, 0.18, 0.3);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.7, 0.72), boxMat); box.position.y = 0.48; group.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 0.84), ribbonMat); lid.position.y = 0.91; group.add(lid);
    const frontRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.76, 0.76), ribbonMat); frontRibbon.position.set(0, 0.5, 0.02); group.add(frontRibbon);
    const topRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.88), boxMat); topRibbon.position.set(0, 1.02, 0); group.add(topRibbon);
    for (const side of [-1, 1]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 16, Math.PI * 1.55), ribbonMat); bow.rotation.z = side * 0.42; bow.position.set(side * 0.14, 1.12, 0); group.add(bow); }
    return group;
  }
  if (kind === "shield") {
    const shape = new THREE.Shape(); shape.moveTo(0, 0.66); shape.lineTo(0.48, 0.48); shape.lineTo(0.42, -0.05); shape.lineTo(0.22, -0.4); shape.lineTo(0, -0.58); shape.lineTo(-0.22, -0.4); shape.lineTo(-0.42, -0.05); shape.lineTo(-0.48, 0.48); shape.closePath();
    const shield = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: 0x54E5F0, emissive: 0x087A9A, emissiveIntensity: 0.72, metalness: 0.3, roughness: 0.24, transparent: true, opacity: 0.92, side: THREE.DoubleSide })); shield.position.y = 1.35; group.add(shield);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.055, 8, 28), mat(0xB4F9FF, 0.35, 0.22)); rim.position.y = 1.35; group.add(rim);
    const shine = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), new THREE.MeshBasicMaterial({ color: 0xFFFFFF })); shine.position.set(0, 1.37, 0.08); group.add(shine);
    return group;
  }
  if (kind === "barrier") {
    const red = mat(0xE7443F, 0.02, 0.48); const white = mat(0xFFF2DE, 0, 0.62); const base = mat(0x333B46, 0.1, 0.65); const lampMat = new THREE.MeshStandardMaterial({ color: 0xFFD05A, emissive: 0xE98D17, emissiveIntensity: 0.9 });
    // Tall side stands hold an overhead roadworks beam, leaving a clear slide-under gap.
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.48, 0.18), red); post.position.set(side * 0.94, 1.24, 0); group.add(post);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.34), base); foot.position.set(side * 0.94, 0.05, 0); group.add(foot);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), lampMat); lamp.position.set(side * 0.94, 2.08, 0.13); group.add(lamp);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.34, 0.2), red); bar.position.y = 2.48; group.add(bar);
    for (let i = -3; i <= 3; i++) { const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.39, 0.22), white); stripe.position.set(i * 0.28, 2.48, 0.025); stripe.rotation.z = -0.48; group.add(stripe); }
    const warning = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.07), white); warning.position.set(0, 2.24, 0.08); group.add(warning);
    return group;
  }
  if (kind === "stairs") {
    const stepMat = mat(0x8B7567, 0, 0.86); const edge = mat(0xE7C05C, 0.05, 0.52);
    for (let i = 0; i < 5; i++) { const height = 0.18 * (i + 1); const z = 0.78 - i * 0.38; const step = new THREE.Mesh(new THREE.BoxGeometry(1.48, height, 0.42), stepMat); step.position.set(0, height / 2, z); group.add(step); const nosing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.045, 0.06), edge); nosing.position.set(0, height, z + 0.19); group.add(nosing); }
    const railMat = mat(0x626B74, 0.45, 0.38); for (const side of [-1, 1]) { const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8), railMat); rail.position.set(side * 0.8, 0.58, 0); rail.rotation.x = -0.35; group.add(rail); }
    return group;
  }
  if (kind === "magnet") {
    const red = mat(0xE64C59, 0.05, 0.4); const pole = mat(0xF4F1E9, 0.1, 0.42);
    for (const side of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 12), red); leg.position.set(side * 0.2, 1.2, 0); group.add(leg); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12), pole); cap.position.set(side * 0.2, 1.53, 0); group.add(cap); }
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.09, 10, 18, Math.PI), red); arc.rotation.z = Math.PI; arc.position.set(0, 1.45, 0); group.add(arc); return group;
  }
  if (kind === "super-shoes") {
    for (const side of [-1, 1]) { const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.86), mat(0xF5C64B, 0.12, 0.35)); shoe.position.set(side * 0.3, 0.42, 0); shoe.rotation.y = side * 0.12; group.add(shoe); const sole = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.88), mat(0x3ACBC7)); sole.position.set(side * 0.3, 0.27, 0); group.add(sole); } return group;
  }
  if (kind === "hoverboard") {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.48), mat(0x38D9D1, 0.35, 0.28)); deck.position.y = 0.34; group.add(deck);
    for (const side of [-1, 1]) for (const z of [-0.16, 0.16]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 12), mat(0x303746, 0.2, 0.45)); wheel.rotation.z = Math.PI / 2; wheel.position.set(side * 0.5, 0.18, z); group.add(wheel); } return group;
  }
  if (kind === "jetpack") {
    for (const side of [-1, 1]) { const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.72, 12), mat(0xE7764C, 0.2, 0.35)); tank.position.set(side * 0.23, 1.18, 0); group.add(tank); const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xFFD04A, emissive: 0xFF7020, emissiveIntensity: 1.4 })); flame.position.set(side * 0.23, 0.62, 0); flame.rotation.x = Math.PI; group.add(flame); } return group;
  }
  return group;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((object) => { const mesh = object as THREE.Mesh; mesh.geometry?.dispose?.(); const material = mesh.material; if (Array.isArray(material)) material.forEach((entry) => entry.dispose()); else material?.dispose(); });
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
  addRailBridges(world);
  const player = new THREE.Group(); player.position.set(0, 0, 3); scene.add(player);
  if (CHARACTER_IMAGES[character.id]) {
    // Keep a native Three.js runner visible while the bundled PNG texture resolves on Android.
    const fallbackBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 4, 8), mat(Number(`0x${character.color.slice(1)}`), 0, 0.48));
    fallbackBody.position.y = 1.12; fallbackBody.name = "playerFallback"; player.add(fallbackBody);
    const fallbackHead = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), mat(0xD79768, 0, 0.58));
    fallbackHead.position.y = 1.86; fallbackHead.name = "playerFallback"; player.add(fallbackHead);
    const fallbackCap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(Number(`0x${character.hat.slice(1)}`), 0, 0.45));
    fallbackCap.position.y = 2.08; fallbackCap.name = "playerFallback"; player.add(fallbackCap);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.4, 3, 6), mat(0xD79768, 0, 0.58));
      arm.position.set(side * 0.4, 1.17, 0); arm.name = side < 0 ? "armL" : "armR"; player.add(arm);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.43, 3, 6), mat(0x164875, 0, 0.62));
      leg.position.set(side * 0.18, 0.43, 0); leg.name = side < 0 ? "legL" : "legR"; player.add(leg);
    }
    const texture = new TextureLoader().load(CHARACTER_IMAGES[character.id]!); texture.colorSpace = THREE.SRGBColorSpace;
    const figureMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false });
    const figure = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 3.38), figureMaterial); figure.position.y = 1.68; figure.name = "playerArtwork"; figure.visible = false; player.add(figure);
    texture.onUpdate = () => { figure.visible = true; for (const part of player.children) if (part.name === "playerFallback") part.visible = false; };
  } else {
    const bodyMat = mat(Number(`0x${character.color.slice(1)}`), 0, 0.45); const skin = mat(0xD79565, 0, 0.6); const dark = mat(0x18252B, 0, 0.7);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.65, 4, 8), bodyMat); body.position.y = 1.18; player.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), skin); head.position.y = 1.92; player.add(head);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(Number(`0x${character.hat.slice(1)}`))); cap.position.y = 2.13; player.add(cap);
    for (const side of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.43, 3, 6), skin); arm.position.set(side * 0.43, 1.28, 0); arm.name = side < 0 ? "armL" : "armR"; player.add(arm); const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.45, 3, 6), dark); leg.position.set(side * 0.2, 0.48, 0); leg.name = side < 0 ? "legL" : "legR"; player.add(leg); }
  }
  return { scene, camera, player, world, items: new Map(), disposed: false, lastElapsed: 0 };
}

export function animateScene(refs: SceneRefs, state: GameState, elapsed: number) {
  const dt = Math.min(0.06, Math.max(0, (elapsed - refs.lastElapsed) / 1000)); refs.lastElapsed = elapsed; const travel = state.speed * dt;
  refs.player.position.x += ((state.lane * 2.2) - refs.player.position.x) * 0.2;
  const airborne = elapsed < state.jumpUntil || elapsed < state.jetpackUntil;
  refs.player.position.y = elapsed < state.jetpackUntil ? 4.35 + Math.sin(elapsed / 230) * 0.18 : airborne ? 0.65 + Math.abs(Math.sin(elapsed / 130)) * (elapsed < state.shoesUntil ? 2.05 : 0.8) : Math.abs(Math.sin(elapsed / 95)) * 0.035;
  refs.player.scale.y = elapsed < state.slideUntil ? 0.58 : 1;
  refs.player.rotation.z = (state.lane * -0.08) + Math.sin(elapsed / 90) * 0.025;
  for (const part of refs.player.children) { if (part.name === "armL") part.rotation.z = Math.sin(elapsed / 95) * 0.72; if (part.name === "armR") part.rotation.z = -Math.sin(elapsed / 95) * 0.72; if (part.name === "legL") part.rotation.x = Math.sin(elapsed / 95) * 0.65; if (part.name === "legR") part.rotation.x = -Math.sin(elapsed / 95) * 0.65; }
  for (const obj of refs.world.children) {
    if (obj.name === "sleeper") { obj.position.z += travel; if (obj.position.z > 5) obj.position.z -= 110; }
    if (obj.name === "cityProp" || obj.name === "crossbeam") { obj.position.z += travel; if (obj.position.z > 14) obj.position.z -= 120; }
    if (obj.name === "bridgeProp") { obj.position.z += travel; if (obj.position.z > 14) obj.position.z -= 160; }
  }
  const activeIds = new Set<number>();
  for (const item of state.items) {
    activeIds.add(item.id); let object = refs.items.get(item.id);
    if (!object) { object = makeRunnerObject(item.kind); refs.items.set(item.id, object); refs.scene.add(object); }
    object.position.x = item.lane * 2.2; object.position.z = item.z;
    if (item.kind === "coin") { const coin = object.children[0]; if (coin) coin.rotation.y += 0.08; object.position.y = Math.sin(elapsed / 140 + item.id) * 0.08; }
    else if (item.kind === "gift" || item.kind === "shield") { object.rotation.y += item.kind === "gift" ? 0.025 : 0.04; object.position.y = Math.sin(elapsed / 180 + item.id) * 0.08; }
    else if (item.kind === "magnet" || item.kind === "super-shoes" || item.kind === "hoverboard" || item.kind === "jetpack") object.position.y = Math.sin(elapsed / 180 + item.id) * 0.08;
  }
  for (const [id, object] of refs.items) if (!activeIds.has(id)) { refs.scene.remove(object); disposeGroup(object); refs.items.delete(id); }
  refs.camera.position.x += (refs.player.position.x * 0.35 - refs.camera.position.x) * 0.035; refs.camera.lookAt(refs.player.position.x * 0.28, 1.5, refs.camera.aspect < 0.65 ? -4 : -7);
}
