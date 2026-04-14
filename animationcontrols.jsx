import React from 'react';
import { PlayCircle, PauseCircle, Zap } from 'lucide-react';

const AnimationControls = ({ isAnimating, setIsAnimating, animationType, setAnimationType }) => {
  const animationTypes = [
    { value: 'draw', label: 'Draw', icon: '✏️' },
    { value: 'zoom', label: 'Zoom', icon: '🔍' },
    { value: 'pulse', label: 'Pulse', icon: '💓' },
    { value: 'none', label: 'Static', icon: '⏸️' }
  ];

  return (
    <div className="bg-[#0D0D0D] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-[0_0_30px_rgba(255,0,127,0.05)]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#FF007F]/5 to-transparent opacity-20 pointer-events-none rounded-2xl" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} className="text-[#E0FF00]" />
          <p className="text-xs tracking-[0.2em] uppercase text-[#8A8A8A]">Animation</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs tracking-[0.1em] uppercase text-[#8A8A8A] block mb-2">
              Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {animationTypes.map((type) => (
                <button
                  key={type.value}
                  data-testid={`animation-${type.value}-btn`}
                  onClick={() => setAnimationType(type.value)}
                  className={`px-3 py-2 text-xs font-mono uppercase rounded-lg border transition-all focus:outline-none transform hover:-translate-y-0.5 ${
                    animationType === type.value
                      ? 'bg-[#E0FF00]/20 border-[#E0FF00] text-white shadow-[0_0_15px_rgba(224,255,0,0.3)]'
                      : 'bg-transparent border-white/20 text-[#8A8A8A] hover:border-[#E0FF00]/50 hover:text-white'
                  }`}
                >
                  <span className="mr-1">{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              data-testid="play-animation-btn"
              onClick={() => setIsAnimating(true)}
              disabled={isAnimating}
              className="flex-1 bg-transparent border border-[#39FF14]/50 text-[#39FF14] font-mono uppercase text-sm px-4 py-3 rounded-xl hover:border-[#39FF14] hover:bg-[#39FF14]/10 hover:shadow-[0_0_15px_rgba(57,255,20,0.2)] transition-all focus:outline-none focus:ring-2 focus:ring-[#39FF14]/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
            >
              <PlayCircle size={16} />
              Play
            </button>
            <button
              data-testid="pause-animation-btn"
              onClick={() => setIsAnimating(false)}
              disabled={!isAnimating}
              className="flex-1 bg-transparent border border-[#FF007F]/50 text-[#FF007F] font-mono uppercase text-sm px-4 py-3 rounded-xl hover:border-[#FF007F] hover:bg-[#FF007F]/10 hover:shadow-[0_0_15px_rgba(255,0,127,0.2)] transition-all focus:outline-none focus:ring-2 focus:ring-[#FF007F]/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
            >
              <PauseCircle size={16} />
              Pause
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimationControls;