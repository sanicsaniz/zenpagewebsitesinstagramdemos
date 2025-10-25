import { useEffect, useRef } from 'react';

// Simple particles canvas with lines and mouse repulsion
export default function Particles({ density = 0.00008, speed = 0.4, lineDistance = 120 }: { density?: number; speed?: number; lineDistance?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let particles: { x: number; y: number; vx: number; vy: number }[] = [];

    const resize = () => {
      const { innerWidth: w, innerHeight: h } = window;
      canvas.width = w;
      canvas.height = h;
      const targetCount = Math.floor(w * h * density);
      if (particles.length === 0) {
        particles = Array.from({ length: targetCount }).map(() => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
        }));
      } else if (particles.length < targetCount) {
        particles.push(
          ...Array.from({ length: targetCount - particles.length }).map(() => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * speed,
            vy: (Math.random() - 0.5) * speed,
          }))
        );
      } else if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      mouse.current.active = true;
    };
    const onMouseLeave = () => {
      mouse.current.active = false;
    };

    const step = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // subtle radial gradient glow
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 1.2);
      g.addColorStop(0, 'rgba(33, 33, 33, 0.25)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // update and draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // mouse repulsion
        if (mouse.current.active) {
          const dx = p.x - mouse.current.x;
          const dy = p.y - mouse.current.y;
          const d2 = dx * dx + dy * dy;
          const radius = 12000; // ~110px
          if (d2 < radius) {
            const f = (radius - d2) / radius;
            p.vx += (dx / Math.sqrt(d2 + 0.0001)) * f * 0.03;
            p.vy += (dy / Math.sqrt(d2 + 0.0001)) * f * 0.03;
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        // gentle bounds
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        ctx.fillStyle = 'rgba(160, 160, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // lines
      ctx.strokeStyle = 'rgba(120, 120, 255, 0.15)';
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const d = Math.hypot(dx, dy);
          if (d < lineDistance) {
            ctx.globalAlpha = 1 - d / lineDistance;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      raf = requestAnimationFrame(step);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [density, speed, lineDistance]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_70%)]"
    />
  );
}
