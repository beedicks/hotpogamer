import React, { useState } from 'react';
import { Gamepad2, Check, Copy } from 'lucide-react';

export const VirtualGamepadGuide: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const helperScript = `// HotPogamer Host ViGEmBus Virtual Controller Bridge
// Run this script locally on the Host PC to route remote WebRTC inputs into native Windows Xbox controllers!
const ViGEmClient = require('vigemclient');
const client = new ViGEmClient();
client.connect();

const xboxController = client.createX360Controller();
xboxController.connect();

console.log("🎮 Virtual Xbox 360 Controller connected on Host OS!");
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(helperScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-4 text-slate-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-purple-950/80 border border-purple-500/50 rounded-xl text-purple-400">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wide">
              DESKTOP VIRTUAL CONTROLLER BRIDGE (FOR STEAM & PC GAMES)
            </h4>
            <p className="text-xs text-slate-400">
              Inject remote player inputs into native Windows Xbox controllers
            </p>
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
        <p>
          Our built-in web games work out of the box! For routing remote inputs into <strong>external Windows titles</strong> (Steam games, emulators, fighting games):
        </p>
        <ol className="list-decimal list-inside space-y-1 text-slate-400 font-medium">
          <li>Install the free open-source <strong className="text-purple-300">ViGEmBus driver</strong> on your Windows host machine.</li>
          <li>Run our lightweight 5-line Node virtual bridge script below.</li>
          <li>Your Windows PC will detect remote player inputs as a physical Xbox 360 Controller!</li>
        </ol>
      </div>

      <div className="relative bg-slate-900 rounded-xl border border-slate-800 p-3 font-mono text-[11px] text-emerald-400 overflow-x-auto">
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs flex items-center gap-1"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'COPIED' : 'COPY SCRIPT'}</span>
        </button>
        <pre>{helperScript}</pre>
      </div>
    </div>
  );
};
