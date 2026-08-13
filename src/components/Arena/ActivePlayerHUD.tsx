import React from 'react';
import type { ActiveCurse, Player, RandomizationSettings } from '../../types';
import { Flame, SkipForward, Clock, Lock, Settings as SettingsIcon, Trophy, RefreshCw, Users, HelpCircle } from 'lucide-react';

interface ActivePlayerHUDProps {
  activePlayer: Player | null;
  copilotPlayer?: Player | null;
  activeCurse?: ActiveCurse;
  turnDuration: number;
  elapsedSeconds: number;
  settings: RandomizationSettings;
  isHost: boolean;
  onSkipTurn: () => void;
  onOpenSettings: () => void;
  onOpenAwards: () => void;
  onToggleCurseQuick: (curse: ActiveCurse) => void;
}

export const ActivePlayerHUD: React.FC<ActivePlayerHUDProps> = ({
  activePlayer,
  copilotPlayer,
  activeCurse = 'none',
  turnDuration,
  elapsedSeconds,
  settings,
  isHost,
  onSkipTurn,
  onOpenSettings,
  onOpenAwards,
  onToggleCurseQuick,
}) => {
  const remainingSeconds = Math.max(0, turnDuration - elapsedSeconds);
  const progressPercent = turnDuration > 0 ? (remainingSeconds / turnDuration) * 100 : 0;

  return (
    <div className="w-full bg-slate-950/90 backdrop-blur-lg border-b border-slate-800/80 px-6 py-3 flex items-center justify-between z-40 shadow-xl">
      {/* LEFT: App Brand & Mode Pill */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-emerald-400 p-0.5 shadow-[0_0_15px_rgba(52,211,153,0.5)]">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-emerald-400 text-lg tracking-wider">
              HP
            </div>
          </div>
          <div>
            <h1 className="font-black text-slate-100 text-lg tracking-wide uppercase flex items-center gap-1.5 leading-none">
              HOTPOGAMER
            </h1>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest">
              PASS THE CONTROLLER
            </span>
          </div>
        </div>

        {/* Mode Badge */}
        <div
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border shadow-md ${
            settings.mode === 'anarchy'
              ? 'bg-red-950/80 border-red-500/80 text-red-300 shadow-red-900/40 animate-pulse'
              : 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300 shadow-emerald-900/40'
          }`}
        >
          {settings.mode === 'anarchy' ? (
            <>
              <Flame className="w-3.5 h-3.5 text-red-400" />
              ANARCHY MODE
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              CUSTOM PRESET
            </>
          )}
        </div>
      </div>

      {/* CENTER: Active Player Crown & Secret Timer */}
      <div className="flex flex-col items-center min-w-[340px]">
        {activePlayer ? (
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full animate-ping shadow-[0_0_12px_#34d399]"
              style={{ backgroundColor: activePlayer.color || '#34d399' }}
            />
            <div className="text-center">
              <div className="text-[11px] text-slate-400 font-semibold tracking-wider uppercase">
                {activeCurse === 'tag-team' && copilotPlayer
                  ? `TAG TEAM: ${activePlayer.name.toUpperCase()} & ${copilotPlayer.name.toUpperCase()}`
                  : activeCurse === 'mystery-driver'
                  ? 'MYSTERY DRIVER IN CONTROL'
                  : 'CURRENT CONTROLLER'}
              </div>
              <div className="text-xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400 drop-shadow">
                {activeCurse === 'mystery-driver' ? '???' : activePlayer.name.toUpperCase()}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-slate-400 font-semibold text-sm animate-pulse">
            WAITING FOR PLAYERS...
          </div>
        )}

        {/* Timer Bar or Secret Timer Banner */}
        <div className="w-full mt-1.5 flex items-center gap-2">
          {settings.secretTimer ? (
            <div className="w-full bg-slate-900 border border-slate-800 rounded-full px-3 py-0.5 text-center text-[11px] font-mono text-amber-400 font-bold flex items-center justify-center gap-1 shadow-inner">
              <Lock className="w-3 h-3 text-amber-400" />
              SECRET DURATION (RANDOM 5s - 60s)
            </div>
          ) : (
            <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800 relative">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 transition-all duration-300 rounded-full shadow-[0_0_10px_#34d399]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Quick Modifiers, Skip Turn & Host Buttons */}
      <div className="flex items-center gap-2">
        {/* Quick Modifier Toggles for Host */}
        {isHost && (
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => onToggleCurseQuick('inverted')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                activeCurse === 'inverted'
                  ? 'bg-purple-600 text-white font-bold shadow-[0_0_10px_rgba(168,85,247,0.8)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Toggle Inverted Controls Curse"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onToggleCurseQuick('tag-team')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                activeCurse === 'tag-team'
                  ? 'bg-teal-600 text-white font-bold shadow-[0_0_10px_rgba(45,212,191,0.8)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Toggle Tag Team Dual Control"
            >
              <Users className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onToggleCurseQuick('mystery-driver')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                activeCurse === 'mystery-driver'
                  ? 'bg-indigo-600 text-white font-bold shadow-[0_0_10px_rgba(99,102,241,0.8)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Toggle Mystery Driver Mask"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Awards Leaderboard Button */}
        <button
          onClick={onOpenAwards}
          className="p-2 bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 rounded-xl border border-slate-700 transition-all shadow-md active:scale-95"
          title="View Session Trophies & Leaderboard"
        >
          <Trophy className="w-4 h-4" />
        </button>

        {isHost && (
          <button
            onClick={onSkipTurn}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
            title="Force pass to next random player"
          >
            <SkipForward className="w-3.5 h-3.5 text-amber-400" />
            SKIP TURN
          </button>
        )}

        {isHost && (
          <button
            onClick={onOpenSettings}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-all shadow-md active:scale-95"
            title="Host Randomization Settings"
          >
            <SettingsIcon className="w-4 h-4 text-emerald-400" />
          </button>
        )}
      </div>
    </div>
  );
};
