import { useEffect, useRef } from "react";
import { createHeroRenderer, type RenderTier } from "./renderer";

interface HeroSceneProps {
  tier: RenderTier;
  /** Fades the canvas in once the first frame has been drawn. */
  ready: boolean;
  onReady: () => void;
  /** WebGL unavailable, context lost, or the device is too slow. */
  onFail: () => void;
}

/**
 * Animated 3D sculpture for the hero background (see ./renderer.ts).
 * It sits behind the hero text and is replaced by the still image whenever
 * anything goes wrong.
 */
export default function HeroScene({ tier, ready, onReady, onFail }: HeroSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // A fresh canvas for every run: a canvas whose context was released cannot
    // create a new one (React StrictMode runs effects twice in development).
    const canvas = document.createElement("canvas");
    host.appendChild(canvas);

    const renderer = createHeroRenderer(canvas, { tier }, { onLost: onFail, onSlow: onFail });
    if (!renderer) {
      canvas.remove();
      onFail();
      return;
    }

    // Only animate while the hero is on screen and the tab is in front.
    let inView = true;
    let tabVisible = !document.hidden;
    const sync = () => renderer.setRunning(inView && tabVisible);

    renderer.resize();
    renderer.render(0);
    const readyFrame = requestAnimationFrame(onReady);
    sync();

    const resizeObserver = new ResizeObserver(() => {
      renderer.resize();
      renderer.redraw();
    });
    resizeObserver.observe(host);

    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(host);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Gentle parallax with a mouse; skipped on touch screens.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onPointerMove = (event: PointerEvent) => {
      renderer.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    if (finePointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(readyFrame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      canvas.remove();
    };
  }, [tier, onReady, onFail]);

  return <div ref={hostRef} className={`hero__scene${ready ? " is-ready" : ""}`} aria-hidden="true" />;
}
