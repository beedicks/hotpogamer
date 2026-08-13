import React, { useEffect, useRef } from 'react';
import type { Player } from '../../types';
import { Gamepad, Crown, Users, HelpCircle } from 'lucide-react';

interface PlayerCameraCardProps {
  player: Player;
  isActive: boolean;
  isCopilot?: boolean;
  isMysteryDriver?: boolean;
  isLocalPlayer: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  cardSize?: 'large' | 'medium' | 'small';
}

export const PlayerCameraCard: React.FC<PlayerCameraCardProps> = ({
  player,
  isActive,
  isCopilot = false,
  isMysteryDriver = false,
  isLocalPlayer,
  localStream,
  remoteStream,
  cardSize = 'medium',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    const activeStream = isLocalPlayer ? localStream : remoteStream;

    if (isActive && activeStream && !isMysteryDriver) {
      videoRef.current.srcObject = activeStream;
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.srcObject = null;
    }
  }, [isActive, isMysteryDriver, isLocalPlayer, localStream, remoteStream]);

  const sizeClasses = {
    large: 'w-44 h-36',
    medium: 'w-36 h-28',
    small: 'w-28 h-24',
  }[cardSize];

  return (
    <div
      className={`relative rounded-2xl transition-all duration-500 transform ${
        isActive ? 'scale-110 z-30' : isCopilot ? 'scale-105 z-20 opacity-95' : 'scale-100 opacity-85 z-10 hover:opacity-100 hover:scale-105'
      }`}
    >
      <div
        className={`relative ${sizeClasses} rounded-2xl overflow-hidden backdrop-blur-md bg-slate-900/90 border-2 transition-all duration-500 flex flex-col items-center justify-center ${
          isActive
            ? 'border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.85),inset_0_0_15px_rgba(52,211,153,0.5)] animate-pulse'
            : isCopilot
            ? 'border-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.8)]'
            : 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.65),inset_0_0_10px_rgba(239,68,68,0.3)]'
        }`}
      >
        {/* Active crown header pill */}
        {isActive && !isMysteryDriver && (
          <div className="absolute top-1.5 z-20 px-2 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-black tracking-widest rounded-full uppercase flex items-center gap-1 shadow-lg animate-bounce">
            <Crown className="w-3 h-3 fill-slate-950" />
            CONTROLLING
          </div>
        )}

        {/* Co-pilot header pill */}
        {isCopilot && (
          <div className="absolute top-1.5 z-20 px-2 py-0.5 bg-teal-400 text-slate-950 text-[10px] font-black tracking-widest rounded-full uppercase flex items-center gap-1 shadow-lg">
            <Users className="w-3 h-3 fill-slate-950" />
            CO-PILOT
          </div>
        )}

        {/* Mystery Driver Pill */}
        {isActive && isMysteryDriver && (
          <div className="absolute top-1.5 z-20 px-2 py-0.5 bg-indigo-500 text-slate-950 text-[10px] font-black tracking-widest rounded-full uppercase flex items-center gap-1 shadow-lg animate-pulse">
            <HelpCircle className="w-3 h-3" />
            MYSTERY
          </div>
        )}

        {/* Video stream element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocalPlayer}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isActive && !isMysteryDriver && (isLocalPlayer ? localStream : remoteStream) ? 'opacity-100' : 'opacity-0 absolute'
          }`}
        />

        {/* Idle Avatar / Camera Off / Mystery Mask Placeholder */}
        {(!isActive || isMysteryDriver || !(isLocalPlayer ? localStream : remoteStream)) && (
          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-slate-900 to-slate-950">
            {isMysteryDriver ? (
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold border-2 mb-1 border-indigo-400 bg-indigo-950/50 text-indigo-300 shadow-inner">
                ?
              </div>
            ) : (
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold border-2 mb-1 shadow-inner ${
                  isActive ? 'border-emerald-400 bg-emerald-950/50 text-emerald-300' : 'border-red-500/60 bg-red-950/30 text-red-300'
                }`}
                style={{ backgroundColor: `${player.color}22`, borderColor: player.color }}
              >
                {player.name.substring(0, 2).toUpperCase()}
              </div>
            )}
            <span className="text-xs font-semibold text-slate-200 truncate max-w-[90%]">
              {isMysteryDriver ? 'Mystery Driver' : player.name}
            </span>
          </div>
        )}

        {/* Bottom Overlay Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 backdrop-blur-md px-2 py-1 flex items-center justify-between text-[11px] border-t border-slate-800/60">
          <div className="flex items-center gap-1 truncate max-w-[70%]">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: isActive ? '#34d399' : isCopilot ? '#2dd4bf' : '#ef4444' }}
            />
            <span className="font-bold text-slate-200 truncate">
              {isMysteryDriver ? '???' : player.name}
            </span>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            {player.controllerConnected ? (
              <Gamepad className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            ) : null}
            <span className="text-[9px] font-mono text-slate-500">{player.ping}ms</span>
          </div>
        </div>
      </div>
    </div>
  );
};
