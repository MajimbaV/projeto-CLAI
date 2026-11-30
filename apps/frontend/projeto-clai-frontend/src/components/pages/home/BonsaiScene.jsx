import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import createBonsaiModel from "./createBonsaiModel";
import "./BonsaiScene.css";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function BonsaiScene() {
  const mountRef = useRef(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(MOTION_QUERY).matches
    );
  });

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia(MOTION_QUERY);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    mq.addListener(handler);
    return () => mq.removeListener(handler);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || hasFailed) return undefined;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 1.3, 11.0);
    camera.lookAt(0, 1.2, 0);

    let renderer;
    let bonsai;
    let resizeObserver;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      const f = requestAnimationFrame(() => setHasFailed(true));
      return () => cancelAnimationFrame(f);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Iluminação
    scene.add(new THREE.HemisphereLight(0xf8f2df, 0x857a5d, 1.9));
    const key = new THREE.DirectionalLight(0xfff6df, 2.4);
    key.position.set(-4.5, 7, 5.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd8edc8, 1.1);
    fill.position.set(5, 3, 3.5);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xe4d6b5, 1.4);
    rim.position.set(0, 4, -6);
    scene.add(rim);

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    };

    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", resize);
    }

    bonsai = createBonsaiModel(scene, !prefersReducedMotion);
    resize();

    // Arraste + inércia + rotação contínua
    let dragging = false;
    let prevX = 0;
    let vel = 0;

    const onDown = (e) => {
      if (e.button !== 0) return;
      dragging = true;
      prevX = e.clientX;
      vel = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      vel = dx * 0.007;
      bonsai.rotateBy(vel);
      if (prefersReducedMotion) renderer.render(scene, camera);
    };
    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointercancel", onUp);

    const onCtxLost = (e) => { e.preventDefault(); setHasFailed(true); };
    renderer.domElement.addEventListener("webglcontextlost", onCtxLost);

    if (!prefersReducedMotion) {
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (document.visibilityState !== "visible") { clock.getDelta(); return; }
        const dt = Math.min(clock.getDelta(), 0.1);
        const elapsed = clock.getElapsedTime();
        if (!dragging) {
          vel *= 0.94;
          bonsai.rotateBy(vel + 0.2 * dt);
        }
        bonsai.update(elapsed);
        renderer.render(scene, camera);
      });
    }

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("webglcontextlost", onCtxLost);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointercancel", onUp);
      renderer.setAnimationLoop(null);
      bonsai.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [hasFailed, prefersReducedMotion]);

  if (hasFailed) return null;

  return (
    <div className="bonsai-scene" aria-hidden="true">
      <div className="bonsai-canvas" ref={mountRef} />
    </div>
  );
}

export default BonsaiScene;
