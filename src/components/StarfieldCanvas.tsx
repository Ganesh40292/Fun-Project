import { useEffect, useRef } from 'react';

interface StarPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  color: string;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface StarfieldCanvasProps {
  active: boolean;
  speedScale?: number;
  eraTint?: string;
}

export function StarfieldCanvas({
  active,
  speedScale = 1,
  eraTint = '#38bdf8',
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speedRef = useRef(speedScale);
  const tintRef = useRef(eraTint);
  speedRef.current = speedScale;
  tintRef.current = eraTint;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId: number | null = null;
    let stars: StarPoint[] = [];
    const meteors: Meteor[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let lastTs = performance.now();
    let meteorCooldown = 2.4;

    const seedStars = () => {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const count = Math.min(145, Math.floor((w * h) / 9200));
      const palette = ['#f8fafc', '#bae6fd', '#fde68a', '#fbcfe8'];
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 6 - 3,
        r: 0.7 + Math.random() * 1.45,
        alpha: 0.24 + Math.random() * 0.58,
        speed: 0.4 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        color: palette[idx % palette.length],
      }));
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const t = now * 0.001;
      const spScale = speedRef.current;
      const nearStars: StarPoint[] = [];

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.vx * dt * spScale;
          s.y += s.vy * dt * spScale;
          if (s.x < -8) s.x = w + 8;
          if (s.x > w + 8) s.x = -8;
          if (s.y < -8) s.y = h + 8;
          if (s.y > h + 8) s.y = -8;
        }

        const twinkle = prefersReducedMotion ? 1 : 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (pointer.active) {
          const dx = s.x - pointer.x;
          const dy = s.y - pointer.y;
          if (dx * dx + dy * dy < 18500) {
            nearStars.push(s);
          }
        }
      }

      // Constellation web near cursor
      if (pointer.active && nearStars.length > 1) {
        ctx.strokeStyle = tintRef.current;
        ctx.lineWidth = 0.9;
        for (let i = 0; i < nearStars.length; i++) {
          for (let j = i + 1; j < nearStars.length; j++) {
            const a = nearStars[i];
            const b = nearStars[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 115) {
              ctx.globalAlpha = (1 - dist / 115) * 0.28;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Shooting stars
      if (!prefersReducedMotion) {
        meteorCooldown -= dt * spScale;
        if (meteorCooldown <= 0) {
          meteorCooldown = 3.2 + Math.random() * 4.5;
          meteors.push({
            x: w * (0.2 + Math.random() * 0.7),
            y: h * (0.05 + Math.random() * 0.35),
            vx: -280 - Math.random() * 140,
            vy: 150 + Math.random() * 90,
            life: 0,
            maxLife: 0.75,
          });
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.life >= m.maxLife) {
            meteors.splice(i, 1);
            continue;
          }
          const progress = m.life / m.maxLife;
          const fade = Math.sin(progress * Math.PI);
          ctx.globalAlpha = fade * 0.7;
          ctx.strokeStyle = tintRef.current;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 0.14, m.y - m.vy * 0.14);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        frameId = requestAnimationFrame(draw);
      }
    };

    seedStars();
    draw(performance.now());
    window.addEventListener('resize', seedStars);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.removeEventListener('resize', seedStars);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [active]);

  return <canvas ref={canvasRef} id="cosmos-bg-canvas" aria-hidden="true" />;
}
