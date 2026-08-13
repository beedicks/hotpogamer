import React, { useState } from 'react';
import type { HostGameMode, RandomizationSettings } from '../../types';
import { VirtualGamepadGuide } from './VirtualGamepadGuide';
import { twitchConnector, type TwitchCommandType } from '../../utils/twitchConnector';
import { Flame, Sliders, Zap, Monitor, Gamepad2, X, RefreshCw, Users, HelpCircle, Radio, Sparkles } from 'lucide-react';

interface HostControlsPanelProps {
  settings: RandomizationSettings;
  gameMode: HostGameMode;
  onUpdateSettings: (newSettings: RandomizationSettings) => void;
  onUpdateGameMode: (newMode: HostGameMode) => void;
  onClose: () => void;
}

export const HostControlsPanel: React.FC<HostControlsPanelProps> = ({
  settings,
  gameMode,
  onUpdateSettings,
  onUpdateGameMode,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'randomization' | 'modifiers' | 'twitch' | 'desktop'>('randomization');

  const loadPreset = (preset: 'anarchy' | 'tournament' | 'chaos-curses') => {
    if (preset === 'anarchy') {
      onUpdateSettings({
        mode: 'anarchy',
        minDuration: 5,
        maxDuration: 60,
        secretTimer: true,
        soundEffects: true,
        allowMicroTurns: true,
        preventBackToBack: true,
        fixedRoundRobin: false,
        modifiers: {
          allowInvertedControls: true,
          allowTagTeam: true,
          allowMysteryDriver: true,
          allowHotPotatoBlitz: true,
          curseChance: 0.35,
        },
        twitch: settings.twitch,
      });
    } else if (preset === 'tournament') {
      onUpdateSettings({
        mode: 'custom',
        minDuration: 15,
        maxDuration: 30,
        secretTimer: false,
        soundEffects: true,
        allowMicroTurns: false,
        preventBackToBack: true,
        fixedRoundRobin: true,
        modifiers: {
          allowInvertedControls: false,
          allowTagTeam: false,
          allowMysteryDriver: false,
          allowHotPotatoBlitz: false,
          curseChance: 0.0,
        },
        twitch: settings.twitch,
      });
    } else if (preset === 'chaos-curses') {
      onUpdateSettings({
        mode: 'anarchy',
        minDuration: 3,
        maxDuration: 25,
        secretTimer: true,
        soundEffects: true,
        allowMicroTurns: true,
        preventBackToBack: false,
        fixedRoundRobin: false,
        modifiers: {
          allowInvertedControls: true,
          allowTagTeam: true,
          allowMysteryDriver: true,
          allowHotPotatoBlitz: true,
          curseChance: 0.65,
        },
        twitch: settings.twitch,
      });
    }
  };

  const handleSimulateCommand = (cmd: TwitchCommandType) => {
    twitchConnector.simulateCommand('ChatViewer_99', cmd);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-100 uppercase tracking-wide">
                HOST CONTROL PANEL & RULE MODIFIERS
              </h2>
              <p className="text-xs text-slate-400">
                Adjust turn timing, live curses, Twitch chat bots, and stream overlays on the fly
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-4 px-6 pt-3 bg-slate-950/60 border-b border-slate-800/80 gap-2">
          <button
            onClick={() => setActiveTab('randomization')}
            className={`py-2 text-xs font-bold rounded-t-xl uppercase tracking-wider transition-all border-b-2 ${
              activeTab === 'randomization'
                ? 'border-emerald-400 text-emerald-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            TIMING & PRESETS
          </button>
          <button
            onClick={() => setActiveTab('modifiers')}
            className={`py-2 text-xs font-bold rounded-t-xl uppercase tracking-wider transition-all border-b-2 ${
              activeTab === 'modifiers'
                ? 'border-purple-400 text-purple-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            CURSES & MODIFIERS
          </button>
          <button
            onClick={() => setActiveTab('twitch')}
            className={`py-2 text-xs font-bold rounded-t-xl uppercase tracking-wider transition-all border-b-2 ${
              activeTab === 'twitch'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            TWITCH CROWD CHAOS
          </button>
          <button
            onClick={() => setActiveTab('desktop')}
            className={`py-2 text-xs font-bold rounded-t-xl uppercase tracking-wider transition-all border-b-2 ${
              activeTab === 'desktop'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            DESKTOP BRIDGE
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          {activeTab === 'randomization' && (
            <div className="space-y-6">
              <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  1-CLICK PRESET LOADERS
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => loadPreset('anarchy')}
                    className="p-3 bg-red-950/40 border border-red-500/50 hover:bg-red-900/50 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-black text-red-300 uppercase flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> PURE ANARCHY
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      5-60s secret durations, 35% curses, micro-turns
                    </div>
                  </button>

                  <button
                    onClick={() => loadPreset('tournament')}
                    className="p-3 bg-emerald-950/40 border border-emerald-500/50 hover:bg-emerald-900/50 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-black text-emerald-300 uppercase flex items-center gap-1">
                      <Sliders className="w-3.5 h-3.5" /> COMPETITIVE
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Fixed 20s turns, visible timer, no curses
                    </div>
                  </button>

                  <button
                    onClick={() => loadPreset('chaos-curses')}
                    className="p-3 bg-purple-950/40 border border-purple-500/50 hover:bg-purple-900/50 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-black text-purple-300 uppercase flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> MAX CURSES
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Rapid 3-25s turns, 65% curses & inversions
                    </div>
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  TURN DURATION PER PASS
                </h4>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5 font-bold">
                      <span className="text-slate-300">MIN TURN TIME</span>
                      <span className="text-emerald-400 font-mono text-sm">{settings.minDuration} sec</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={30}
                      value={settings.minDuration}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          minDuration: Number(e.target.value),
                          maxDuration: Math.max(Number(e.target.value) + 1, settings.maxDuration),
                        })
                      }
                      className="w-full accent-emerald-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5 font-bold">
                      <span className="text-slate-300">MAX TURN TIME</span>
                      <span className="text-emerald-400 font-mono text-sm">{settings.maxDuration} sec</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={180}
                      value={settings.maxDuration}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          maxDuration: Math.max(settings.minDuration + 1, Number(e.target.value)),
                        })
                      }
                      className="w-full accent-emerald-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-emerald-400" />
                  HOST GAME STAGE
                </h4>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => onUpdateGameMode('builtin-tanks')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      gameMode === 'builtin-tanks'
                        ? 'border-emerald-500 bg-emerald-950/50 text-emerald-300 font-bold'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">CYBER TANKS</div>
                    <div className="text-[10px] opacity-70">Built-in Party Arena</div>
                  </button>

                  <button
                    onClick={() => onUpdateGameMode('builtin-racer')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      gameMode === 'builtin-racer'
                        ? 'border-cyan-500 bg-cyan-950/50 text-cyan-300 font-bold'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">NEON RACER</div>
                    <div className="text-[10px] opacity-70">High-Speed Highway</div>
                  </button>

                  <button
                    onClick={() => onUpdateGameMode('screenshare')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      gameMode === 'screenshare'
                        ? 'border-purple-500 bg-purple-950/50 text-purple-300 font-bold'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1">
                      <Monitor className="w-3 h-3" />
                      SCREEN SHARE
                    </div>
                    <div className="text-[10px] opacity-70">Stream Desktop / PC Game</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'modifiers' && (
            <div className="space-y-6">
              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    CURSE TRIGGER CHANCE PER TURN
                  </span>
                  <span className="text-purple-400 font-mono text-sm">
                    {Math.round(settings.modifiers.curseChance * 100)}% CHANCE
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.modifiers.curseChance * 100)}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      modifiers: {
                        ...settings.modifiers,
                        curseChance: Number(e.target.value) / 100,
                      },
                    })
                  }
                  className="w-full accent-purple-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-4 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-950/80 border border-purple-500/50 rounded-xl text-purple-400">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">INVERTED CONTROLS</div>
                      <div className="text-[10px] text-slate-400">Reverse stick axes & WASD</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.modifiers.allowInvertedControls}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        modifiers: {
                          ...settings.modifiers,
                          allowInvertedControls: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-purple-400 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-950/80 border border-teal-500/50 rounded-xl text-teal-400">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">TAG TEAM (DUAL CONTROL)</div>
                      <div className="text-[10px] text-slate-400">2 players co-pilot 1 controller</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.modifiers.allowTagTeam}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        modifiers: {
                          ...settings.modifiers,
                          allowTagTeam: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-teal-400 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-950/80 border border-indigo-500/50 rounded-xl text-indigo-400">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">MYSTERY DRIVER</div>
                      <div className="text-[10px] text-slate-400">Blur camera & name until end</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.modifiers.allowMysteryDriver}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        modifiers: {
                          ...settings.modifiers,
                          allowMysteryDriver: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-indigo-400 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-950/60 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-950/80 border border-red-500/50 rounded-xl text-red-400">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">HOT POTATO BLITZ</div>
                      <div className="text-[10px] text-slate-400">Allow rapid 2-second passes</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.modifiers.allowHotPotatoBlitz}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        modifiers: {
                          ...settings.modifiers,
                          allowHotPotatoBlitz: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-red-400 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'twitch' && (
            <div className="space-y-6">
              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        TWITCH / YOUTUBE CHAT CONNECTOR
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        Allow stream chat viewers to trigger live curses with !curse, !steal, !pass
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">TWITCH CHANNEL NAME</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.twitch.channelName}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          twitch: {
                            ...settings.twitch,
                            channelName: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. your_twitch_username"
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      onClick={() => twitchConnector.connect(settings.twitch.channelName)}
                      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider"
                    >
                      CONNECT CHAT
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  TEST CHAT COMMAND SIMULATION (LIVE TRIGGER)
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => handleSimulateCommand('curse')}
                    className="p-2.5 bg-purple-950/60 border border-purple-500/50 hover:bg-purple-900/60 rounded-xl text-xs font-bold text-purple-300 uppercase"
                  >
                    !curse
                  </button>
                  <button
                    onClick={() => handleSimulateCommand('steal')}
                    className="p-2.5 bg-red-950/60 border border-red-500/50 hover:bg-red-900/60 rounded-xl text-xs font-bold text-red-300 uppercase"
                  >
                    !steal
                  </button>
                  <button
                    onClick={() => handleSimulateCommand('pass')}
                    className="p-2.5 bg-emerald-950/60 border border-emerald-500/50 hover:bg-emerald-900/60 rounded-xl text-xs font-bold text-emerald-300 uppercase"
                  >
                    !pass
                  </button>
                  <button
                    onClick={() => handleSimulateCommand('invert')}
                    className="p-2.5 bg-teal-950/60 border border-teal-500/50 hover:bg-teal-900/60 rounded-xl text-xs font-bold text-teal-300 uppercase"
                  >
                    !invert
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'desktop' && <VirtualGamepadGuide />}
        </div>

        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black rounded-xl hover:brightness-110 transition-all shadow-lg active:scale-95 text-sm uppercase tracking-wide"
          >
            APPLY & SAVE SETTINGS
          </button>
        </div>
      </div>
    </div>
  );
};
