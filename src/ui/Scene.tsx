import { useEffect, useRef } from 'react';
import type { JSX } from 'react';
import { SCENES } from './scenes';

/**
 * Renders an animated canvas scene from the SCENES registry.
 *
 * - Sizes the canvas to its container with devicePixelRatio scaling
 *   (capped at 2, matching the prototype) via a ResizeObserver.
 * - Runs a single requestAnimationFrame loop while `active` is true,
 *   calling the scene fn with CSS-pixel dimensions and elapsed seconds.
 * - Clears the canvas each frame; stops the loop on unmount or when
 *   `active` becomes false (so off-screen cards don't burn CPU).
 * - Unknown `scene` keys clear the canvas and draw nothing.
 */
export function Scene({
  scene,
  pal,
  active = true,
  reveal = false,
  replayToken = 0,
  className,
}: {
  scene: string;
  pal: [string, string];
  active?: boolean;
  /** Lesson played: a scene may show its derived words. Default hidden. */
  reveal?: boolean;
  /** Change this number to restart the scene from t=0 (tap to replay). */
  replayToken?: number;
  className?: string;
}): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep the latest scene/pal in refs so the rAF loop reads current
  // values without needing to restart on every prop change. Updated in an
  // effect (not during render) so React's rules-of-refs stay satisfied.
  const sceneRef = useRef(scene);
  const palRef = useRef(pal);
  const revealRef = useRef(reveal);
  useEffect(() => {
    sceneRef.current = scene;
    palRef.current = pal;
    revealRef.current = reveal;
  });

  // Sizing: track CSS pixel size; ResizeObserver drives DPR-scaled canvas.
  const sizeRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function size(): void {
      const c = canvasRef.current;
      if (!c) return;
      const rect = c.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
      const context = c.getContext('2d');
      if (context) context.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
    }

    size();
    // First paint: fill with the scene ground so the reserved box is never empty.
    const pal = palRef.current;
    ctx.fillStyle = pal[0] || '#07060f';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(0, 0, sizeRef.current.w, sizeRef.current.h);
    ctx.globalAlpha = 1;
    const ro = new ResizeObserver(() => size());
    ro.observe(canvas);

    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const context: CanvasRenderingContext2D = ctx;

    // prefers-reduced-motion: freeze t at 0 so scenes render as a static
    // illustration (matches the design-package engine); no rAF loop burns CPU.
    // A ResizeObserver redraw keeps the static frame crisp across resizes.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    const start = performance.now();

    function draw(t: number): void {
      const { w, h } = sizeRef.current;
      context.clearRect(0, 0, w, h);
      SCENES[sceneRef.current]?.(context, w, h, t, palRef.current, {
        still: reduced,
        reveal: revealRef.current,
      });
    }

    function frame(now: number): void {
      draw((now - start) / 1000);
      raf = requestAnimationFrame(frame);
    }

    if (reduced) {
      draw(0);
      const ro = new ResizeObserver(() => draw(0));
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // `scene` is a dependency so opening another root restarts its story from t=0
    // (and redraws the still frame under reduced motion); pal and reveal are read
    // from refs on each frame. A new replayToken restarts the story from t=0 the
    // same way; under reduced motion it just redraws the still frame.
  }, [active, scene, replayToken]);

  const wrap = ['ww-scene-canvas', className].filter(Boolean).join(' ');
  return (
    <div className={wrap} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
