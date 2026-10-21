import React, { useEffect, useRef } from 'react';
import { ThemeMode, CustomThemeConfig } from '../../types';

interface FluidCursorBackgroundProps {
  theme: ThemeMode;
  customTheme?: CustomThemeConfig;
}

function hexToRgbString(hex: string): string {
  const clean = (hex || '#10B981').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

export const FluidCursorBackground: React.FC<FluidCursorBackgroundProps> = ({
  theme,
  customTheme
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const pointer = {
      x: width * 0.65,
      y: height * 0.35,
      active: false
    };

    const blobs = [
      { x: width * 0.65, y: height * 0.35, vx: 0, vy: 0, radius: 380, spring: 0.08, friction: 0.82 },
      { x: width * 0.35, y: height * 0.55, vx: 0, vy: 0, radius: 320, spring: 0.045, friction: 0.85 },
      { x: width * 0.5, y: height * 0.25, vx: 0, vy: 0, radius: 270, spring: 0.025, friction: 0.88 }
    ];

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    let tick = 0;

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      const idleOffsetX = Math.cos(tick) * 90;
      const idleOffsetY = Math.sin(tick * 0.8) * 70;
      const targetX = pointer.active ? pointer.x : width * 0.55 + idleOffsetX;
      const targetY = pointer.active ? pointer.y : height * 0.38 + idleOffsetY;

      blobs.forEach((b, i) => {
        const destX = i === 0 ? targetX : blobs[i - 1].x + Math.sin(tick + i * 2) * 55;
        const destY = i === 0 ? targetY : blobs[i - 1].y + Math.cos(tick + i * 2) * 55;

        b.vx += (destX - b.x) * b.spring;
        b.vy += (destY - b.y) * b.spring;
        b.vx *= b.friction;
        b.vy *= b.friction;
        b.x += b.vx;
        b.y += b.vy;

        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);

        if (theme === 'custom' && customTheme) {
          const glowScale = Math.max(0, Math.min(1, (customTheme.ambientGlow ?? 60) / 100)) * 0.28;
          const c1 = hexToRgbString(customTheme.accent);
          const c2 = hexToRgbString(customTheme.accentSecondary);
          const bgRgb = hexToRgbString(customTheme.bgPage);
          if (i === 0) {
            grad.addColorStop(0, `rgba(${c1}, ${glowScale.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(${c2}, ${(glowScale * 0.5).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${bgRgb}, 0)`);
          } else {
            grad.addColorStop(0, `rgba(${c2}, ${(glowScale * 0.8).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${bgRgb}, 0)`);
          }
        } else if (theme === 'liquid') {
          if (i === 0) {
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
            grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.12)');
            grad.addColorStop(1, 'rgba(7, 12, 24, 0)');
          } else if (i === 1) {
            grad.addColorStop(0, 'rgba(129, 140, 248, 0.18)');
            grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.09)');
            grad.addColorStop(1, 'rgba(7, 12, 24, 0)');
          } else {
            grad.addColorStop(0, 'rgba(52, 211, 153, 0.16)');
            grad.addColorStop(1, 'rgba(7, 12, 24, 0)');
          }
        } else if (theme === 'paper') {
          if (i === 0) {
            grad.addColorStop(0, 'rgba(4, 120, 87, 0.10)');
            grad.addColorStop(0.55, 'rgba(3, 105, 161, 0.05)');
            grad.addColorStop(1, 'rgba(247, 247, 245, 0)');
          } else if (i === 1) {
            grad.addColorStop(0, 'rgba(3, 105, 161, 0.09)');
            grad.addColorStop(0.6, 'rgba(67, 56, 202, 0.04)');
            grad.addColorStop(1, 'rgba(247, 247, 245, 0)');
          } else {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.07)');
            grad.addColorStop(1, 'rgba(247, 247, 245, 0)');
          }
        } else {
          if (i === 0) {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
            grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.07)');
            grad.addColorStop(1, 'rgba(9, 11, 16, 0)');
          } else if (i === 1) {
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.11)');
            grad.addColorStop(0.6, 'rgba(129, 140, 248, 0.05)');
            grad.addColorStop(1, 'rgba(9, 11, 16, 0)');
          } else {
            grad.addColorStop(0, 'rgba(129, 140, 248, 0.08)');
            grad.addColorStop(1, 'rgba(9, 11, 16, 0)');
          }
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [theme, customTheme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-500"
      aria-hidden="true"
    />
  );
};
