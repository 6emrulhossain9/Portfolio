import React, { useEffect, useRef } from 'react';
import { ThemeMode } from '../../types';

interface FluidCursorBackgroundProps {
  theme: ThemeMode;
}

export const FluidCursorBackground: React.FC<FluidCursorBackgroundProps> = ({ theme }) => {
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

    // Target cursor position & multi-node spring trail for fluid motion
    const pointer = {
      x: width * 0.65,
      y: height * 0.35,
      active: false
    };

    const blobs = [
      { x: width * 0.65, y: height * 0.35, vx: 0, vy: 0, radius: 340, spring: 0.08, friction: 0.82 },
      { x: width * 0.35, y: height * 0.55, vx: 0, vy: 0, radius: 290, spring: 0.045, friction: 0.85 },
      { x: width * 0.5, y: height * 0.25, vx: 0, vy: 0, radius: 240, spring: 0.025, friction: 0.88 }
    ];

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let tick = 0;

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Gentle autonomous drift when cursor is idle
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

        if (theme === 'paper') {
          if (i === 0) {
            grad.addColorStop(0, 'rgba(5, 150, 105, 0.13)');
            grad.addColorStop(0.55, 'rgba(2, 132, 199, 0.06)');
            grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
          } else if (i === 1) {
            grad.addColorStop(0, 'rgba(2, 132, 199, 0.11)');
            grad.addColorStop(0.6, 'rgba(79, 70, 229, 0.05)');
            grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
          } else {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.09)');
            grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
          }
        } else if (theme === 'hc') {
          grad.addColorStop(0, i === 0 ? 'rgba(0, 255, 102, 0.12)' : 'rgba(0, 255, 255, 0.08)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          if (i === 0) {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
            grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
            grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
          } else if (i === 1) {
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.13)');
            grad.addColorStop(0.6, 'rgba(129, 140, 248, 0.06)');
            grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
          } else {
            grad.addColorStop(0, 'rgba(129, 140, 248, 0.10)');
            grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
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
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-500"
      aria-hidden="true"
    />
  );
};
