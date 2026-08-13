import React, { useRef, useEffect } from 'react';
import type { GamepadInputPacket, HostGameMode } from '../../types';
import { CyberTankArena } from '../ArcadeGames/CyberTankArena';
import { NeonRacer } from '../ArcadeGames/NeonRacer';
import { Monitor, Share2 } from 'lucide-react';

interface GameScreenProps {
  gameMode: HostGameMode;
  activeInput: GamepadInputPacket | null;
  activePlayerName: string;
  activePlayerColor: string;
  isHost: boolean;
  screenStream: MediaStream | null;
  onRequestScreenShare: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  gameMode,
  activeInput,
  activePlayerName,
  activePlayerColor,
  isHost,
  screenStream,
  onRequestScreenShare,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && screenStream) {
      videoRef.current.srcObject = screenStream;
    }
  }, [screenStream]);

  if (gameMode === 'screenshare') {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
        {screenStream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-4 text-center p-6">
            <div className="p-4 bg-purple-950/60 border border-purple-500/50 rounded-2xl text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <Monitor className="w-10 h-10 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-100 uppercase tracking-wide">
                DESKTOP GAME SCREEN SHARE MODE
              </h3>
              <p className="text-xs text-slate-400 max-w-md mt-1">
                Host: Stream any game window, emulator, or display monitor to all remote players with low-latency WebRTC.
              </p>
            </div>

            {isHost && (
              <button
                onClick={onRequestScreenShare}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black rounded-xl hover:brightness-110 transition-all text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                SELECT WINDOW OR SCREEN TO SHARE
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (gameMode === 'builtin-racer') {
    return (
      <NeonRacer
        activeInput={activeInput}
        activePlayerName={activePlayerName}
        activePlayerColor={activePlayerColor}
      />
    );
  }

  return (
    <CyberTankArena
      activeInput={activeInput}
      activePlayerName={activePlayerName}
      activePlayerColor={activePlayerColor}
    />
  );
};
