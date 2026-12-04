export type Lane = -1 | 0 | 1;
export type Power = "magnet" | "super-shoes" | "hoverboard" | "jetpack" | "shield";
export type RunnerItem = { id: number; lane: Lane; z: number; kind: "coin" | "gift" | "barrier" | "stairs" | "train" | Power };
export type GameState = { lane: Lane; score: number; coins: number; elapsed: number; items: RunnerItem[]; speed: number; jumpUntil: number; slideUntil: number; magnetUntil: number; shoesUntil: number; boardUntil: number; jetpackUntil: number; shieldUntil: number; over: boolean };
const kinds: RunnerItem["kind"][] = ["coin", "coin", "coin", "coin", "barrier", "stairs", "train", "magnet", "super-shoes", "hoverboard", "jetpack", "shield", "gift", "gift"];
export function newGame(): GameState {
  return {
    lane: 0, score: 0, coins: 0, elapsed: 0,
    // Place the opening coin line and a train ahead of the runner, inside the camera view.
    items: [
      { id: -4, lane: 0, z: -23, kind: "coin" },
      { id: -3, lane: 0, z: -20, kind: "coin" },
      { id: -2, lane: 0, z: -17, kind: "coin" },
      { id: -1, lane: 1, z: -29, kind: "train" },
    ],
    speed: 8, jumpUntil: 0, slideUntil: 0, magnetUntil: 0, shoesUntil: 0,
    boardUntil: 0, jetpackUntil: 0, shieldUntil: 0, over: false,
  };
}
export function moveLane(s: GameState, d: -1 | 1): GameState { return { ...s, lane: Math.max(-1, Math.min(1, s.lane + d)) as Lane }; }
export function act(s: GameState, action: "jump" | "slide"): GameState { return action === "jump" ? { ...s, jumpUntil: s.elapsed + (s.elapsed < s.shoesUntil ? 1650 : 720) } : { ...s, slideUntil: s.elapsed + 700 }; }
export function stepGame(state: GameState, dt: number): GameState {
  if (state.over) return state;
  const elapsed = state.elapsed + dt;
  let score = state.score + Math.floor(dt / 100);
  let coins = state.coins;
  // The camera faces -Z and the runner stays near z=3, so objects must advance toward +Z.
  const items = state.items.map((x) => ({ ...x, z: x.z + dt / 1000 * state.speed }));
  const kept: RunnerItem[] = [];
  let over = false;
  for (const item of items) {
    const near = item.z <= 4.8 && item.z >= 1.2;
    const laneTouch = Math.abs(item.lane - state.lane) < 0.45;
    const magnetTouch = item.kind === "coin" && elapsed < state.magnetUntil && item.z < 10 && Math.abs(item.lane - state.lane) <= 1;
    if (item.kind === "coin" && (magnetTouch || (near && laneTouch))) { coins++; score += 10; continue; }
    if (item.kind === "gift" && near && laneTouch) { coins += 5; score += 50; continue; }
    if (near && laneTouch && item.kind === "barrier") { if (elapsed < state.slideUntil || elapsed < state.boardUntil || elapsed < state.shieldUntil) continue; over = true; }
    if (near && laneTouch && item.kind === "stairs") { if (elapsed < state.jumpUntil || elapsed < state.boardUntil || elapsed < state.shieldUntil) continue; over = true; }
    if (near && laneTouch && item.kind === "train") { if (elapsed < state.jetpackUntil || elapsed < state.boardUntil || elapsed < state.shieldUntil) continue; over = true; }
    if (near && laneTouch && ["magnet", "super-shoes", "hoverboard", "jetpack", "shield"].includes(item.kind)) {
      const duration = elapsed + 8500;
      if (item.kind === "magnet") state = { ...state, magnetUntil: duration };
      if (item.kind === "super-shoes") state = { ...state, shoesUntil: duration };
      if (item.kind === "hoverboard") state = { ...state, boardUntil: duration };
      if (item.kind === "jetpack") state = { ...state, jetpackUntil: elapsed + 4800 };
      if (item.kind === "shield") state = { ...state, shieldUntil: duration };
      continue;
    }
    if (item.z < 10 && !over) kept.push(item);
  }
  let next = { ...state, elapsed, score, coins, items: kept, over, speed: Math.min(12, state.speed + dt / 120000) };
  if (!over && (kept.length === 0 || (elapsed % 940 < dt))) {
    const lane = ([-1, 0, 1] as Lane[])[Math.floor(Math.random() * 3)]!;
    const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
    next = { ...next, items: [...next.items, { id: elapsed, lane, z: -30, kind }] };
  }
  return next;
}
