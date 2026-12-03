import { useCallback, useRef } from "react";
import { View } from "react-native";
import { GLView, type ExpoWebGLRenderingContext } from "expo-gl";
import { Renderer } from "expo-three";
import type * as THREE from "three";
import { animateScene, makeScene, type SceneRefs } from "../lib/scene3d";
import type { GameState } from "../lib/game";
import type { Character } from "../lib/sceneTypes";

type Props = { state: GameState; character: Character; onSwipe: (direction: "left" | "right" | "up" | "down") => void };
export function Runner3D({ state, character, onSwipe }: Props) {
  const refs = useRef<SceneRefs | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const snapshot = useRef(state); snapshot.current = state;
  const swipe = useCallback((x: number, y: number) => { if (!start.current) return; const dx = x - start.current.x; const dy = y - start.current.y; start.current = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; if (Math.abs(dx) > Math.abs(dy)) onSwipe(dx > 0 ? "right" : "left"); else onSwipe(dy < 0 ? "up" : "down"); }, [onSwipe]);
  const context = useCallback((gl: ExpoWebGLRenderingContext) => {
    const renderer = new Renderer({ gl, antialias: true, alpha: false }); renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight); renderer.setClearColor("#72B8D1", 1);
    const scene = makeScene(gl.drawingBufferWidth, gl.drawingBufferHeight, character); refs.current = scene;
    let frame = 0; let running = true;
    const render = () => { if (!running || scene.disposed) return; frame = requestAnimationFrame(render); animateScene(scene, snapshot.current, snapshot.current.elapsed); renderer.render(scene.scene, scene.camera); gl.endFrameEXP(); };
    render();
    const dispose = () => { running = false; cancelAnimationFrame(frame); scene.scene.traverse((obj: THREE.Object3D) => { const mesh = obj as THREE.Mesh; mesh.geometry?.dispose?.(); const m = mesh.material; if (Array.isArray(m)) m.forEach(x => x.dispose()); else m?.dispose(); }); renderer.dispose(); };
    return dispose;
  }, [character]);
  return <View style={{ flex: 1 }} onTouchStart={e => { start.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; }} onTouchEnd={e => swipe(e.nativeEvent.pageX, e.nativeEvent.pageY)}><GLView style={{ flex: 1 }} onContextCreate={context} /></View>;
}
