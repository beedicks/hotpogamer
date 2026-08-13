import React from 'react';
import type { GamepadInputPacket, GamepadType } from '../../types';
import { Gamepad, Keyboard } from 'lucide-react';

interface GamepadDebuggerProps {
  inputPacket: GamepadInputPacket | null;
  controllerType: GamepadType;
  isActivePlayer: boolean;
}

export const GamepadDebugger: React.FC<GamepadDebuggerProps> = ({
  inputPacket,
  controllerType,
  isActivePlayer,
}) => {
  const isConnected = controllerType !== 'keyboard';

  const buttonNames = [
    'A / Cross', 'B / Circle', 'X / Square', 'Y / Triangle',
    'LB / L1', 'RB / R1', 'LT / L2', 'RT / R2',
    'Select', 'Start', 'L3', 'R3',
    'D-Up', 'D-Down', 'D-Left', 'D-Right'
  ];

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl text-slate-100 max-w-sm">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Gamepad className="w-5 h-5 text-emerald-400" />
          ) : (
            <Keyboard className="w-5 h-5 text-blue-400" />
          )}
          <span className="font-bold text-sm uppercase tracking-wide">
            {isConnected ? `${controllerType.toUpperCase()} CONTROLLER` : 'KEYBOARD & MOUSE'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {isActivePlayer ? (
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-500/50 rounded-full text-[10px] uppercase font-bold animate-pulse">
              LIVE CONTROLLER
            </span>
          ) : (
            <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full text-[10px] uppercase font-bold">
              IDLE (WAITING)
            </span>
          )}
        </div>
      </div>

      {inputPacket ? (
        <div className="space-y-3">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              ANALOG STICKS (LX: {inputPacket.axes[0]?.toFixed(2) || '0.00'}, LY: {inputPacket.axes[1]?.toFixed(2) || '0.00'})
            </div>
            <div className="flex items-center justify-around bg-slate-950 p-2 rounded-xl border border-slate-800">
              <div className="w-12 h-12 rounded-full border border-slate-700 bg-slate-900 relative flex items-center justify-center">
                <div
                  className="w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] transition-transform duration-75"
                  style={{
                    transform: `translate(${ (inputPacket.axes[0] || 0) * 16 }px, ${ (inputPacket.axes[1] || 0) * 16 }px)`,
                  }}
                />
              </div>

              {!isConnected && (
                <div className="text-[11px] text-slate-400 font-mono">
                  <div>[W,A,S,D] or [ARROWS] to move</div>
                  <div>[SPACE] to fire/action</div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              BUTTON PRESS FEEDBACK
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-[10px]">
              {buttonNames.slice(0, 8).map((name, idx) => {
                const pressed = inputPacket.buttons[idx];
                return (
                  <div
                    key={idx}
                    className={`px-1.5 py-1 rounded text-center font-semibold truncate transition-colors ${
                      pressed
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-[0_0_8px_#34d399]'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {name}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-400 text-center py-2">
          Press any button or key to activate...
        </div>
      )}
    </div>
  );
};
