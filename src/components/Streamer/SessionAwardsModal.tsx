import React, { useEffect } from 'react';
import type { Player } from '../../types';
import confetti from 'canvas-confetti';
import { Trophy, Crown, Flame, X } from 'lucide-react';

interface SessionAwardsModalProps {
  players: Player[];
  onClose: () => void;
}

export const SessionAwardsModal: React.FC<SessionAwardsModalProps> = ({ players, onClose }) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // Ignore fallback
    }
  }, []);

  const sortedByTime = [...players].sort((a, b) => b.totalControlTime - a.totalControlTime);
  const topController = sortedByTime[0] || null;
  const sortedByTurns = [...players].sort((a, b) => b.turnCount - a.turnCount);
  const chaosKing = sortedByTurns[0] || null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col p-6 space-y-6 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 border border-amber-500/40 rounded-2xl text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-100 uppercase tracking-wide flex items-center gap-2">
                SESSION AWARDS & LEADERBOARD
              </h2>
              <p className="text-xs text-slate-400">Final statistics and trophies for connected players</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {topController && (
            <div className="p-4 bg-gradient-to-br from-amber-950/60 to-slate-950 border border-amber-500/50 rounded-2xl flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-400" />
                    TIME CHAMPION
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-100 uppercase">{topController.name}</h3>
                <p className="text-xs font-mono text-amber-400 font-bold mt-0.5">
                  {topController.totalControlTime} SECONDS IN CONTROL
                </p>
              </div>
            </div>
          )}

          {chaosKing && (
            <div className="p-4 bg-gradient-to-br from-red-950/60 to-slate-950 border border-red-500/50 rounded-2xl flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
                    <Flame className="w-3 h-3 text-red-400" />
                    CHAOS MVP
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-100 uppercase">{chaosKing.name}</h3>
                <p className="text-xs font-mono text-red-400 font-bold mt-0.5">
                  {chaosKing.turnCount} TURNS COMPLETED
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            PLAYER STATS ROSTER
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
            {sortedByTime.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800/80 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-5 font-mono text-slate-500 font-bold text-center">#{idx + 1}</span>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="font-bold text-slate-200">{p.name}</span>
                </div>
                <div className="flex items-center gap-4 font-mono">
                  <span className="text-emerald-400">{p.totalControlTime}s</span>
                  <span className="text-slate-400">{p.turnCount} turns</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black rounded-xl hover:brightness-110 transition-all text-sm uppercase tracking-wide shadow-lg"
        >
          CLOSE LEADERBOARD
        </button>
      </div>
    </div>
  );
};
