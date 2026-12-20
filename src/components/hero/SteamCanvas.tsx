"use client";

import { useEffect, useRef } from "react";

interface SteamCanvasProps {
  /** Horizontal center of the hot noodle peak as % of stage width (0..100) */
  originXPct: number;
  /** Vertical origin at the top of the noodles inside the bowl as % of stage height (0..100) */
  originYPct: number;
  /** Horizontal spread of steam base as % of stage width */
  spreadPct?: number;
  /** Max rise height as % of stage height */
  risePct?: number;
  className?: string;
}

interface Puff {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  vx: number;
  vy: number;
  age: number;
  life: number;
  sizeStart: number;
  sizeEnd: number;
  alphaMax: number;
  curlAmp: number;
  curlFreq: number;
  phase: number;
}

function createSoftPuffSprite(): HTMLCanvasElement {
  const size = 96;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, "rgba(255, 246, 236, 0.92)");
  grad.addColorStop(0.28, "rgba(255, 242, 230, 0.56)");
  grad.addColorStop(0.62, "rgba(255, 232, 220, 0.18)");
  grad.addColorStop(1.0, "rgba(255, 230, 220, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return off;
}

export default function SteamCanvas({
  originXPct,
  originYPct,
  spreadPct = 7,
  risePct = 28,
  className = "",
}: SteamCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprite = createSoftPuffSprite();
    const ox = originXPct / 100;
    const oy = originYPct / 100;
    const spread = spreadPct / 100;
    const rise = risePct / 100;

    const spawnPuff = (seedRatio?: number): Puff => {
      const life = 3.2 + Math.random() * 2.2;
      const age = seedRatio !== undefined ? seedRatio * life : 0;
      const p: Puff = {
        x: ox + (Math.random() - 0.5) * spread,
        y: oy + (Math.random() - 0.5) * 0.025,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -(rise / life) * (0.85 + Math.random() * 0.35),
        age,
        life,
        sizeStart: 0.06 + Math.random() * 0.032,
        sizeEnd: 0.165 + Math.random() * 0.075,
        alphaMax: 0.22 + Math.random() * 0.11,
        curlAmp: 0.009 + Math.random() * 0.015,
        curlFreq: 1.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      };
      if (age > 0) {
        p.x += p.vx * age;
        p.y += p.vy * age;
      }
      return p;
    };

    const puffs: Puff[] = Array.from({ length: 24 }, (_, i) => spawnPuff(i / 24));

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(2, Math.round((rect.width || 600) * dpr));
      const h = Math.max(2, Math.round((rect.height || 400) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { w, h };
    };

    let rafId = 0;
    let lastTime = performance.now();

    const stepAndDraw = (dt: number) => {
      const { w, h } = syncSize();
      ctx.clearRect(0, 0, w, h);
      const baseDim = Math.min(w, h);

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.life) {
          puffs[i] = spawnPuff();
          continue;
        }
        const progress = p.age / p.life;
        p.x += (p.vx + Math.sin(p.age * p.curlFreq + p.phase) * p.curlAmp) * dt;
        p.y += p.vy * dt;

        // Smooth fade in over first 18%, smooth fade out over remaining 82%
        const fadeIn = Math.min(1, progress / 0.18);
        const fadeOut = Math.pow(Math.max(0, 1 - (progress - 0.18) / 0.82), 1.35);
        const alpha = p.alphaMax * fadeIn * fadeOut;
        if (alpha <= 0.002) continue;

        const diameter = (p.sizeStart + (p.sizeEnd - p.sizeStart) * progress) * baseDim;
        const cx = p.x * w;
        const cy = p.y * h;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        ctx.rotate(p.phase + progress * 0.8);
        ctx.drawImage(sprite, -diameter * 0.5, -diameter * 0.5, diameter, diameter);
        ctx.restore();
      }
    };

    if (prefersReducedMotion) {
      stepAndDraw(0.016);
      return;
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      stepAndDraw(dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [originXPct, originYPct, spreadPct, risePct]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
