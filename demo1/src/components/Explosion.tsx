import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

// Canvas-based explosion effect. Triggers bursts while in view.
export default function Explosion({
  burstEveryMs = 1200,
  particles = 220,
  colorA = '#8b5cf6', // indigo-500
  colorB = '#ec4899', // fuchsia-500
}: {
  burstEveryMs?: number;
  particles?: number;
  colorA?: string;
  colorB?: string;
}) {
  const [el, setEl] = useState<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const loopIdRef = useRef<number | null>(null);
  const { ref: inViewRef, inView } = useInView({ threshold: 0.2, triggerOnce: false });

  // join refs
  const setRefs = (node: HTMLCanvasElement | null) => {
    setEl(node);
    // @ts-ignore
    inViewRef(node);
  };

  useEffect(() => {
    const canvas = el;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    type P = { x: number; y: number; vx: number; vy: number; life: number; ttl: number; r: number; c: string };
    type Ring = { x: number; y: number; r: number; max: number; w: number; life: number; ttl: number };
    type Streak = { x: number; y: number; vx: number; vy: number; life: number; ttl: number; hue: number };
    let ps: P[] = [];
    let rings: Ring[] = [];
    let streaks: Streak[] = [];

    const randRange = (a: number, b: number) => a + Math.random() * (b - a);
    // const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const createBurst = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w / 2 + randRange(-30, 30);
      const cy = h / 2 + randRange(-20, 20);
      for (let i = 0; i < particles; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = randRange(2, 6);
        const r = randRange(1, 3);
        // const t = Math.random();
        const c = Math.random() < 0.5 ? colorA : colorB;
        ps.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          ttl: randRange(60, 120),
          r,
          c,
        });
      }
      // shockwave ring
      rings.push({ x: cx, y: cy, r: 4, max: Math.max(w, h) * 0.6, w: 6, life: 0, ttl: 60 });
      // fast streaks
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = randRange(7, 12);
        streaks.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, ttl: randRange(18, 28), hue: randRange(280, 320) });
      }
    };

    const step = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // subtle vignette
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 1.2);
      g.addColorStop(0, 'rgba(255,255,255,0.02)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // additive glow for particles
      ctx.globalCompositeOperation = 'lighter';
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += 1;
        // gravity and drag
        p.vy += 0.05;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;

        const alpha = 1 - p.life / p.ttl;
        if (alpha <= 0) {
          ps.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // streaks (lines)
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy *= 0.985;
        const alpha = 1 - s.life / s.ttl;
        if (alpha <= 0) { streaks.splice(i, 1); continue; }
        ctx.strokeStyle = `hsla(${s.hue}, 85%, 65%, ${alpha})`;
        ctx.lineWidth = 2 + 2 * alpha;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2);
        ctx.stroke();
      }

      // reset composite for rings and UI
      ctx.globalCompositeOperation = 'source-over';

      // shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += 1;
        const t = r.life / r.ttl;
        r.r = 4 + r.max * t;
        const alpha = 1 - t;
        if (alpha <= 0) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(139,92,246,${0.35 * alpha})`;
        ctx.lineWidth = r.w * (1 - t);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(step);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (inView) {
      if (rafRef.current == null) rafRef.current = requestAnimationFrame(step);
      if (loopIdRef.current == null) {
        createBurst();
        loopIdRef.current = window.setInterval(createBurst, burstEveryMs);
      }
    } else {
      // pause when out of view
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (loopIdRef.current != null) {
        clearInterval(loopIdRef.current);
        loopIdRef.current = null;
      }
      ps = [];
      rings = [];
      streaks = [];
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    }

    return () => {
      ro.disconnect();
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (loopIdRef.current != null) clearInterval(loopIdRef.current);
    };
  }, [el, inView, burstEveryMs, particles, colorA, colorB]);

  return (
    <div className="relative w-full h-[60vh] md:h-[70vh] lg:h-[80vh]">
      <canvas ref={setRefs} className="w-full h-full" />
      <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-50" style={{background:'radial-gradient(closest-side,rgba(99,102,241,.18),transparent)'}} />
    </div>
  );
}
