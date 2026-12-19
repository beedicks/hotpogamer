import React, { useState } from 'react';
import { Gamepad, Users, Play, Check, Flame } from 'lucide-react';

interface RoomLobbyProps {
  onHostGame: (name: string) => void;
  onJoinGame: (name: string, roomCode: string) => void;
  gamepadConnected: boolean;
}

export const RoomLobby: React.FC<RoomLobbyProps> = ({ onHostGame, onJoinGame, gamepadConnected }) => {
  const [name, setName] = useState<string>(`Gamer_${Math.floor(1000 + Math.random() * 9000)}`);
  const [roomCode, setRoomCode] = useState<string>('');
  const [tab, setTab] = useState<'host' | 'join'>('host');

  const handleStartHost = () => {
    if (!name.trim()) return;
    onHostGame(name.trim());
  };

  const handleStartJoin = () => {
    if (!name.trim() || !roomCode.trim()) return;
    onJoinGame(name.trim(), roomCode.trim().toUpperCase());
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,_rgba(52,211,153,0.15),_transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,_rgba(239,68,68,0.15),_transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl z-10 relative space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-tr from-red-600 via-emerald-500 to-teal-400 rounded-2xl shadow-[0_0_30px_rgba(52,211,153,0.4)]">
            <Gamepad className="w-8 h-8 text-slate-950 stroke-[2.5]" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-teal-300 to-emerald-400 uppercase">
            HOTPOGAMER
          </h1>
          <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">
            PASS-THE-CONTROLLER MULTIPLAYER PARTY APP
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>YOUR GAMER TAG</span>
            {gamepadConnected ? (
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <Check className="w-3 h-3 stroke-[3]" /> GAMEPAD READY
              </span>
            ) : (
              <span className="text-[10px] text-blue-400 font-mono">KEYBOARD READY</span>
            )}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name..."
            maxLength={16}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors shadow-inner"
          />
        </div>

        <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setTab('host')}
            className={`py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
              tab === 'host'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            HOST NEW GAME
          </button>
          <button
            onClick={() => setTab('join')}
            className={`py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
              tab === 'join'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            JOIN WITH ROOM CODE
          </button>
        </div>

        {tab === 'host' && (
          <div className="space-y-4 pt-2">
            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                <Flame className="w-4 h-4 text-red-400" />
                DEFAULT: ANARCHY MODE ACTIVE
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Creates a new stream room for 2–32 players. Control is randomly handed off for secret 5s–60s passes!
              </p>
            </div>

            <button
              onClick={handleStartHost}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 text-slate-950 font-black rounded-2xl hover:brightness-110 transition-all text-sm uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              CREATE HOST ROOM
            </button>
          </div>
        )}

        {tab === 'join' && (
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                ROOM CODE OR PEER ID
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="e.g. HOTPOG-K7Q2MX"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-500 tracking-wider shadow-inner"
              />
            </div>

            <button
              onClick={handleStartJoin}
              disabled={!roomCode.trim()}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 text-slate-950 font-black rounded-2xl hover:brightness-110 transition-all text-sm uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              <Users className="w-5 h-5" />
              JOIN PARTY
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
