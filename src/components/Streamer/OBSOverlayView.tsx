import React from 'react';
import type { Player } from '../../types';
import { PlayerCameraCard } from '../Arena/PlayerCameraCard';
import { Crown } from 'lucide-react';

interface OBSOverlayViewProps {
  players: Player[];
  activePlayerId: string | null;
  localPlayerId: string;
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
}

export const OBSOverlayView: React.FC<OBSOverlayViewProps> = ({
  players,
  activePlayerId,
  localPlayerId,
  localStream,
  remoteStreams,
}) => {
  const activePlayer = players.find((p) => p.id === activePlayerId);

  return (
    <div className="w-screen h-screen bg-transparent flex flex-col justify-between p-6 pointer-events-none select-none overflow-hidden">
      {/* Top Stream Banner */}
      <div className="w-full flex justify-center">
        {activePlayer ? (
          <div className="px-6 py-2.5 bg-slate-950/90 border-2 border-emerald-400 rounded-full backdrop-blur-md shadow-[0_0_30px_rgba(52,211,153,0.8)] flex items-center gap-3 animate-pulse">
            <Crown className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              ACTIVE CONTROLLER:
            </span>
            <span className="text-lg font-black text-emerald-300 uppercase tracking-wide">
              {activePlayer.name}
            </span>
          </div>
        ) : null}
      </div>

      {/* Horizontal Camera Strip for Stream Overlay */}
      <div className="w-full flex items-end justify-center gap-4">
        {players.map((p) => {
          const isActive = p.id === activePlayerId;
          const isLocal = p.id === localPlayerId;
          const remoteStream = remoteStreams.get(p.id) || null;

          return (
            <div key={p.id} className="pointer-events-auto">
              <PlayerCameraCard
                player={p}
                isActive={isActive}
                isLocalPlayer={isLocal}
                localStream={localStream}
                remoteStream={remoteStream}
                cardSize={players.length > 8 ? 'small' : 'medium'}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
