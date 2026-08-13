import React, { useEffect, useRef } from 'react';
import type { GamepadInputPacket } from '../../types';

interface CyberTankArenaProps {
  activeInput: GamepadInputPacket | null;
  activePlayerName: string;
  activePlayerColor: string;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  bounces: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
}

export const CyberTankArena: React.FC<CyberTankArenaProps> = ({
  activeInput,
  activePlayerName,
  activePlayerColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const gameState = useRef({
    tank: {
      x: 400,
      y: 300,
      angle: 0,
      speed: 0,
      color: '#00ff88',
      score: 0,
      cooldown: 0,
    },
    target: {
      x: 200,
      y: 150,
      radius: 20,
      vx: 2,
      vy: 1.5,
    },
    bullets: [] as Bullet[],
    particles: [] as Particle[],
  });

  useEffect(() => {
    gameState.current.tank.color = activePlayerColor || '#00ff88';
  }, [activePlayerColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const updateAndRender = () => {
      const state = gameState.current;
      const tank = state.tank;
      const target = state.target;

      if (activeInput) {
        const lx = activeInput.axes[0] || 0;
        const ly = activeInput.axes[1] || 0;

        if (Math.abs(lx) > 0.1 || Math.abs(ly) > 0.1) {
          tank.angle = Math.atan2(ly, lx);
          tank.x += Math.cos(tank.angle) * 4.5;
          tank.y += Math.sin(tank.angle) * 4.5;
        }

        tank.x = Math.max(30, Math.min(canvas.width - 30, tank.x));
        tank.y = Math.max(30, Math.min(canvas.height - 30, tank.y));

        const shootBtn = activeInput.buttons[0] || activeInput.keyboard['Space'];
        if (shootBtn && tank.cooldown <= 0) {
          tank.cooldown = 12;
          const bvx = Math.cos(tank.angle) * 10;
          const bvy = Math.sin(tank.angle) * 10;
          state.bullets.push({
            x: tank.x + Math.cos(tank.angle) * 25,
            y: tank.y + Math.sin(tank.angle) * 25,
            vx: bvx,
            vy: bvy,
            color: tank.color,
            bounces: 0,
          });
        }
      }

      if (tank.cooldown > 0) tank.cooldown--;

      target.x += target.vx;
      target.y += target.vy;
      if (target.x - target.radius < 20 || target.x + target.radius > canvas.width - 20) target.vx *= -1;
      if (target.y - target.radius < 20 || target.y + target.radius > canvas.height - 20) target.vy *= -1;

      for (let i = state.bullets.length - 1; i >= 0; i--) {
        const b = state.bullets[i];
        b.x += b.vx;
        b.y += b.vy;

        if (b.x < 20 || b.x > canvas.width - 20) {
          b.vx *= -1;
          b.bounces++;
        }
        if (b.y < 20 || b.y > canvas.height - 20) {
          b.vy *= -1;
          b.bounces++;
        }

        const distToTarget = Math.hypot(b.x - target.x, b.y - target.y);
        if (distToTarget < target.radius + 6) {
          tank.score += 100;
          for (let p = 0; p < 15; p++) {
            const pAngle = Math.random() * Math.PI * 2;
            const pSpeed = 2 + Math.random() * 5;
            state.particles.push({
              x: target.x,
              y: target.y,
              vx: Math.cos(pAngle) * pSpeed,
              vy: Math.sin(pAngle) * pSpeed,
              color: '#ff0055',
              alpha: 1,
            });
          }
          target.x = Math.random() * (canvas.width - 200) + 100;
          target.y = Math.random() * (canvas.height - 200) + 100;
          state.bullets.splice(i, 1);
          continue;
        }

        if (b.bounces > 3) {
          state.bullets.splice(i, 1);
        }
      }

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.04;
        if (p.alpha <= 0) {
          state.particles.splice(i, 1);
        }
      }

      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(0, 255, 136, 0.06)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 12;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(0, 0, target.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      state.bullets.forEach((b) => {
        ctx.save();
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      state.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.save();
      ctx.translate(tank.x, tank.y);
      ctx.rotate(tank.angle);

      ctx.fillStyle = tank.color;
      ctx.shadowColor = tank.color;
      ctx.shadowBlur = 15;
      ctx.fillRect(-20, -15, 40, 30);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -4, 25, 8);

      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`SCORE: ${tank.score}`, 30, 40);

      ctx.fillStyle = tank.color;
      ctx.fillText(`DRIVER: ${activePlayerName.toUpperCase()}`, 30, 65);

      animId = requestAnimationFrame(updateAndRender);
    };

    animId = requestAnimationFrame(updateAndRender);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activeInput, activePlayerName]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-emerald-500/30">
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="w-full h-full object-contain"
      />
    </div>
  );
};
