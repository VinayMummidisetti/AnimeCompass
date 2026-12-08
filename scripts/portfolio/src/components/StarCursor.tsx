import { useEffect, useRef } from 'react';

interface SparkleParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  rotation: number;
  vr: number;
  isStar: boolean;
  color: string;
}

const MAX_PARTICLES = 72;
const COLORS = [
  '255, 255, 255',
  '96, 165, 250',
  '167, 139, 250',
  '34, 211, 238',
  '129, 140, 248',
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  innerRadius: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.restore();
}

export function StarCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(any-pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();

    // Pre-allocated particle pool for zero GC overhead
    const pool: SparkleParticle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      alpha: 0,
      decay: 0.03,
      rotation: 0,
      vr: 0,
      isStar: true,
      color: COLORS[0],
    }));

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      isStar: boolean,
      color: string,
      decay = 0.028,
    ) => {
      for (const p of pool) {
        if (!p.active) {
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.size = size;
          p.alpha = 0.92;
          p.decay = decay;
          p.rotation = Math.random() * Math.PI;
          p.vr = (Math.random() - 0.5) * 0.08;
          p.isStar = isStar;
          p.color = color;
          return;
        }
      }
    };

    let visible = false;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let lastEmitX = -100;
    let lastEmitY = -100;
    let hoverMode: 'default' | 'button' | 'link' | 'card' = 'default';
    let cursorScale = 1;
    let targetScale = 1;
    let glowBoost = 0;
    let targetGlow = 0;
    let starAngle = 0;
    let isPaused = document.hidden;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        visible = false;
        return;
      }

      if (!visible) {
        curX = e.clientX;
        curY = e.clientY;
        lastEmitX = e.clientX;
        lastEmitY = e.clientY;
      }

      visible = true;
      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target as Element | null;
      if (el?.closest('button, [role="button"]')) {
        hoverMode = 'button';
        targetScale = 1.32;
        targetGlow = 0.55;
      } else if (el?.closest('a')) {
        hoverMode = 'link';
        targetScale = 1.22;
        targetGlow = 0.4;
      } else if (el?.closest('.glass-card, article')) {
        hoverMode = 'card';
        targetScale = 1.1;
        targetGlow = 0.25;
      } else {
        hoverMode = 'default';
        targetScale = 1;
        targetGlow = 0;
      }

      const dist = Math.hypot(targetX - lastEmitX, targetY - lastEmitY);
      if (dist > 8) {
        const isFast = dist > 26;
        const count = isFast ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = isFast ? 0.6 + Math.random() * 1.1 : 0.2 + Math.random() * 0.5;
          const color =
            hoverMode === 'link'
              ? '34, 211, 238'
              : hoverMode === 'button'
                ? '167, 139, 250'
                : COLORS[Math.floor(Math.random() * COLORS.length)];

          spawnParticle(
            targetX + (Math.random() - 0.5) * 6,
            targetY + (Math.random() - 0.5) * 6,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed + 0.12,
            isFast ? 2.6 + Math.random() * 2.2 : 1.6 + Math.random() * 1.8,
            Math.random() > 0.35,
            color,
            isFast ? 0.024 : 0.032,
          );
        }
        lastEmitX = targetX;
        lastEmitY = targetY;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const el = e.target as Element | null;
      const isInteractive = Boolean(el?.closest('a, button, [role="button"], input, textarea'));
      const burstCount = isInteractive ? 8 : 5;

      for (let i = 0; i < burstCount; i++) {
        const angle = (i / burstCount) * Math.PI * 2 + Math.random() * 0.3;
        const speed = 1.1 + Math.random() * 1.4;
        spawnParticle(
          e.clientX,
          e.clientY,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          2.4 + Math.random() * 2.0,
          i % 2 === 0,
          COLORS[i % COLORS.length],
          0.032,
        );
      }
    };

    const handlePointerLeave = () => {
      visible = false;
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    let rafId = 0;
    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (isPaused) return;

      ctx.clearRect(0, 0, width, height);

      // Update & draw sparkle trail
      for (const p of pool) {
        if (!p.active) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.rotation += p.vr;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          p.active = false;
          continue;
        }

        const currentSize = p.size * (0.45 + 0.55 * p.alpha);
        if (p.isStar) {
          drawFourPointStar(ctx, p.x, p.y, currentSize * 1.45, currentSize * 0.42, p.rotation);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentSize * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.fill();
        }
      }

      if (!visible) return;

      // Smooth cursor interpolation
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      cursorScale += (targetScale - cursorScale) * 0.16;
      glowBoost += (targetGlow - glowBoost) * 0.16;
      starAngle += 0.018;

      // Outer blue/violet/cyan ambient halo
      const haloRadius = (16 + glowBoost * 10) * cursorScale;
      const halo = ctx.createRadialGradient(curX, curY, 0, curX, curY, haloRadius);
      halo.addColorStop(0, `rgba(103, 232, 249, ${0.32 + glowBoost * 0.25})`);
      halo.addColorStop(0.45, `rgba(139, 92, 246, ${0.18 + glowBoost * 0.15})`);
      halo.addColorStop(1, 'rgba(59, 130, 246, 0)');

      ctx.beginPath();
      ctx.arc(curX, curY, haloRadius, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Primary 4-point glowing star indicator
      const outerR = 7.5 * cursorScale;
      const innerR = 2.1 * cursorScale;
      drawFourPointStar(ctx, curX, curY, outerR, innerR, starAngle);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
      ctx.fill();
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
