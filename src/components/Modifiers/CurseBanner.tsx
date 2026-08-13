import React from 'react';
import type { ActiveCurse, Player } from '../../types';
import { RefreshCw, Users, HelpCircle, Flame } from 'lucide-react';

interface CurseBannerProps {
  activeCurse: ActiveCurse;
  copilotPlayer?: Player | null;
}

export const CurseBanner: React.FC<CurseBannerProps> = ({ activeCurse, copilotPlayer }) => {
  if (activeCurse === 'none') return null;

  const curseDetails = {
    inverted: {
      title: '🙃 INVERTED CONTROLS DETONATED!',
      desc: 'Steering axes are reversed for this turn! (Up = Down, Left = Right)',
      icon: RefreshCw,
      color: 'bg-purple-950/90 border-purple-500 text-purple-300 shadow-purple-900/50',
    },
    'tag-team': {
      title: `🤝 TAG TEAM DUAL CONTROL!`,
      desc: copilotPlayer
        ? `Co-Pilot ${copilotPlayer.name.toUpperCase()} controls Action Buttons!`
        : 'Two players share 1 controller!',
      icon: Users,
      color: 'bg-teal-950/90 border-teal-500 text-teal-300 shadow-teal-900/50',
    },
    'mystery-driver': {
      title: '❓ MYSTERY DRIVER ACTIVATED!',
      desc: 'Driver identity & webcam masked until turn completes!',
      icon: HelpCircle,
      color: 'bg-indigo-950/90 border-indigo-500 text-indigo-300 shadow-indigo-900/50',
    },
    'hot-potato-blitz': {
      title: '🔥 HOT POTATO BLITZ PASS!',
      desc: 'Super fast 2-second panic micro-pass!',
      icon: Flame,
      color: 'bg-red-950/90 border-red-500 text-red-300 shadow-red-900/50',
    },
  }[activeCurse];

  if (!curseDetails) return null;

  const IconComp = curseDetails.icon;

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-bounce">
      <div
        className={`px-4 py-2 rounded-2xl border-2 backdrop-blur-md shadow-2xl flex items-center gap-3 ${curseDetails.color}`}
      >
        <div className="p-1.5 rounded-xl bg-slate-950/60 border border-white/20">
          <IconComp className="w-5 h-5 animate-spin-slow" />
        </div>
        <div>
          <div className="text-xs font-black tracking-wider uppercase">{curseDetails.title}</div>
          <div className="text-[10px] opacity-80">{curseDetails.desc}</div>
        </div>
      </div>
    </div>
  );
};
