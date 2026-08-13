import React, { useEffect, useRef } from 'react';
import type { GamepadInputPacket } from '../../types';

interface NeonRacerProps {
  activeInput: GamepadInputPacket | null;
  activePlayerName: string;
  activePlayerColor: string;
}

interface Obstacle {
  x: number;
  y: number;
  lane: number;
  speed: number;
  color: string;
}

export const NeonRacer: React.FC<NeonRacerProps> = ({
  activeInput,
  activePlayerName,
  activePlayerColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const state = useRef({
    carX: 480,
    carY: 450,
    score: 0,
    speed: 7,
    color: activePlayerColor || '#00ff88',
    obstacles: [] as Obstacle[],
    roadOffset: 0,
  });

  useEffect(() => {
    state.current.color = activePlayerColor || '#00ff88';
  }, [activePlayerColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const gameLoop = () => {
      const g = state.current;

      if (activeInput) {
        const lx = activeInput.axes[0] || 0;
        const ly = activeInput.axes[1] || 0;

        g.carX += lx * 8;
        if (activeInput.keyboard['KeyA'] || activeInput.keyboard['ArrowLeft']) g.carX -= 7;
        if (activeInput.keyboard['KeyD'] || activeInput.keyboard['ArrowRight']) g.carX += 7;

        if (activeInput.buttons[0] || activeInput.keyboard['Space']) {
          g.speed = 12;
        } else {
          g.speed = 7;
        }

        if (ly < -0.3 || activeInput.keyboard['KeyW']) g.speed = 10;
        if (ly > 0.3 || activeInput.keyboard['KeyS']) g.speed = 4;
      }

      const laneMin = 220;
      const laneMax = 740;
      g.carX = Math.max(laneMin, Math.min(laneMax, g.carX));

      g.roadOffset = (g.roadOffset + g.speed) % 80;
      g.score += Math.round(g.speed / 2);

      if (Math.random() < 0.03) {
        const lanes = [260, 400, 560, 700];
        const randomLane = lanes[Math.floor(Math.random() * lanes.length)];
        g.obstacles.push({
          x: randomLane,
          y: -60,
          lane: randomLane,
          speed: 2 + Math.random() * 3,
          color: ['#ff0055', '#a855f7', '#3b82f6'][Math.floor(Math.random() * 3)],
        });
      }

      for (let i = g.obstacles.length - 1; i >= 0; i--) {
        const obs = g.obstacles[i];
        obs.y += g.speed - obs.speed;

        if (
          Math.abs(obs.x - g.carX) < 40 &&
          Math.abs(obs.y - g.carY) < 50
        ) {
          g.score = Math.max(0, g.score - 200);
          g.obstacles.splice(i, 1);
          continue;
        }

        if (obs.y > canvas.height + 80) {
          g.obstacles.splice(i, 1);
        }
      }

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(350, 0);
      ctx.lineTo(610, 0);
      ctx.lineTo(820, canvas.height);
      ctx.lineTo(140, canvas.height);
      ctx.fill();

      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 6;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(140, canvas.height);
      ctx.lineTo(350, 0);
      ctx.moveTo(820, canvas.height);
      ctx.lineTo(610, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 3;
      ctx.setLineDash([30, 30]);
      ctx.lineDashOffset = -g.roadOffset;
      ctx.beginPath();
      ctx.moveTo(480, 0);
      ctx.lineTo(480, canvas.height);
      ctx.stroke();
      ctx.setLineDash([]);

      g.obstacles.forEach((obs) => {
        ctx.save();
        ctx.fillStyle = obs.color;
        ctx.shadowColor = obs.color;
        ctx.shadowBlur = 12;
        ctx.fillRect(obs.x - 20, obs.y - 35, 40, 70);
        ctx.restore();
      });

      ctx.save();
      ctx.translate(g.carX, g.carY);
      ctx.fillStyle = g.color;
      ctx.shadowColor = g.color;
      ctx.shadowBlur = 20;
      ctx.fillRect(-22, -40, 44, 80);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-15, -30, 30, 15);
      ctx.fillRect(-18, -42, 8, 4);
      ctx.fillRect(10, -42, 8, 4);

      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(`DISTANCE: ${g.score} m`, 30, 40);
      ctx.fillStyle = g.color;
      ctx.fillText(`DRIVER: ${activePlayerName.toUpperCase()}`, 30, 65);

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animId);
  }, [activeInput, activePlayerName]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-cyan-500/30">
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="w-full h-full object-contain"
      />
    </div>
  );
};
