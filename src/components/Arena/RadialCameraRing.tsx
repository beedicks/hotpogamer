import React from 'react';
import type { ActiveCurse, Player } from '../../types';
import { PlayerCameraCard } from './PlayerCameraCard';
import { CurseBanner } from '../Modifiers/CurseBanner';

interface RadialCameraRingProps {
  players: Player[];
  activePlayerId: string | null;
  copilotPlayerId?: string | null;
  activeCurse?: ActiveCurse;
  localPlayerId: string;
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  children: React.ReactNode;
}

export const RadialCameraRing: React.FC<RadialCameraRingProps> = ({
  players,
  activePlayerId,
  copilotPlayerId = null,
  activeCurse = 'none',
  localPlayerId,
  localStream,
  remoteStreams,
  children,
}) => {
  const totalPlayers = players.length;

  let cardSize: 'large' | 'medium' | 'small' = 'large';
  if (totalPlayers > 8) cardSize = 'medium';
  if (totalPlayers > 16) cardSize = 'small';

  const radiusX = totalPlayers <= 6 ? 44 : totalPlayers <= 12 ? 45 : 47;
  const radiusY = totalPlayers <= 6 ? 42 : totalPlayers <= 12 ? 44 : 46;

  const copilotObj = players.find((p) => p.id === copilotPlayerId) || null;

  return (
    <div className="relative w-full h-full min-h-[620px] flex items-center justify-center overflow-hidden p-4 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 opacity-90 pointer-events-none" />

      {/* CURSE BANNER ALERT */}
      <CurseBanner activeCurse={activeCurse} copilotPlayer={copilotObj} />

      {/* CENTER STAGE */}
      <div className="relative z-10 w-[72%] max-w-[920px] aspect-video rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-slate-800/80">
        {children}
      </div>

      {/* RADIAL ORBIT LAYER */}
      <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
        {players.map((player, index) => {
          const angleRad = (index / totalPlayers) * (2 * Math.PI) - Math.PI / 2;

          const leftPercent = 50 + radiusX * Math.cos(angleRad);
          const topPercent = 50 + radiusY * Math.sin(angleRad);

          const isActive = player.id === activePlayerId;
          const isCopilot = player.id === copilotPlayerId;
          const isMystery = isActive && activeCurse === 'mystery-driver';
          const isLocal = player.id === localPlayerId;
          const remoteStream = remoteStreams.get(player.id) || null;

          return (
            <div
              key={player.id}
              className="absolute pointer-events-auto transition-all duration-700 ease-out"
              style={{
                left: `${leftPercent}%`,
                top: `${topPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <PlayerCameraCard
                player={player}
                isActive={isActive}
                isCopilot={isCopilot}
                isMysteryDriver={isMystery}
                isLocalPlayer={isLocal}
                localStream={localStream}
                remoteStream={remoteStream}
                cardSize={cardSize}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
