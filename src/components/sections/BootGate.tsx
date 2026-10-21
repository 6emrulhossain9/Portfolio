import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Key, ArrowRight, ShieldAlert, Cpu } from 'lucide-react';
import { OWNER_INFO } from '../../data/portfolioData';
import { soundManager } from '../../lib/sound';

interface BootGateProps {
  onEnter: (reduced: boolean) => void;
}

export const BootGate: React.FC<BootGateProps> = ({ onEnter }) => {
  const [progress, setProgress] = useState(12);
  const [sessionPhase, setSessionPhase] = useState('VERIFYING CRYPTOGRAPHIC HANDSHAKE');
  const [isBadgeSlotted, setIsBadgeSlotted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setSessionPhase('OPERATOR IDENTITY READY');
          return 100;
        }
        const next = prev + Math.floor(Math.random() * 15) + 6;
        if (next > 40 && next < 70) {
          setSessionPhase('LOADING IMMUTABLE CLOUD REGION ASSETS');
        } else if (next >= 70 && next < 100) {
          setSessionPhase('INITIALIZING RECON TELEMETRY BUS');
        }
        return Math.min(next, 100);
      });
    }, 110);

    return () => clearInterval(timer);
  }, []);

  const handleEnterClick = (reduced: boolean) => {
    setIsBadgeSlotted(true);
    soundManager.playKeyInsert();
    setTimeout(() => {
      onEnter(reduced);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070A] text-[#E8EEF5] px-4 select-none font-mono">
      {/* Background cyber grid & scanline */}
      <div className="absolute inset-0 bg-grid-cyber opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none" />

      <div className="relative w-full max-w-xl p-6 sm:p-8 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#0B0F14]/90 backdrop-blur-xl shadow-2xl text-center">
        {/* Top Terminal Status */}
        <div className="flex items-center justify-between text-xs text-[#8A96A6] border-b border-[rgba(255,255,255,0.08)] pb-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#C6FF3D] animate-ping" />
            <span className="text-[#C6FF3D] font-bold">CLEARANCE GATE // DHK-1</span>
          </div>
          <div>TLS 1.3 · ZERO TRUST</div>
        </div>

        {/* Loading Progress Bar */}
        <div className="mb-6 text-left">
          <div className="flex justify-between text-xs text-[#8A96A6] mb-1.5">
            <span>[ {sessionPhase} ]</span>
            <span className="text-[#3DE0FF] font-bold">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#121821] rounded overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#3DE0FF] to-[#C6FF3D] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Manifesto */}
        <div className="my-6 py-4 px-4 rounded bg-[#121821]/80 border border-[rgba(255,255,255,0.06)] text-center">
          <p className="text-sm sm:text-base font-display text-[#E8EEF5] tracking-wide">
            "Systems fail in the gaps between teams."
          </p>
          <p className="text-xs sm:text-sm text-[#C6FF3D] font-mono mt-1">
            "I live in the gaps — securing every stage from code to cloud."
          </p>
        </div>

        {/* Interactive Holographic Access Badge */}
        <div
          onClick={() => handleEnterClick(false)}
          className={`group cursor-pointer mx-auto max-w-sm p-4 rounded-xl border transition-all duration-300 relative overflow-hidden text-left mb-8 ${
            isBadgeSlotted
              ? 'border-[#C6FF3D] bg-[#1B2430] scale-95 shadow-[0_0_30px_rgba(198,255,61,0.3)]'
              : 'border-[#3DE0FF]/30 bg-[#121821] hover:border-[#3DE0FF] hover:shadow-[0_0_20px_rgba(61,224,255,0.15)]'
          }`}
          title="Click to Authenticate & Insert Key"
          role="button"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterClick(false);
            }
          }}
        >
          {/* Badge Hologram Shimmer */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(61,224,255,0.05)] to-transparent group-hover:translate-x-full transition-transform duration-1000 -translate-x-full" />

          <div className="flex items-start gap-4">
            {/* Mascot / Avatar Frame */}
            <div className="w-16 h-20 rounded bg-[#0B0F14] border border-[#3DE0FF]/40 flex flex-col items-center justify-center p-1 text-center relative overflow-hidden shrink-0">
              <Cpu className="w-7 h-7 text-[#3DE0FF] mb-1 animate-pulse" />
              <span className="text-[8px] text-[#8A96A6] tracking-tighter">SENTINEL-ID</span>
              <div className="absolute bottom-0 inset-x-0 h-1 bg-[#C6FF3D]" />
            </div>

            {/* Operator Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[10px] text-[#8A96A6]">
                <span>KEY // {OWNER_INFO.pgpKeyId}</span>
                <span className="text-[#C6FF3D] font-bold">AUTHORIZED</span>
              </div>
              <h2 className="text-base font-display font-bold text-white truncate mt-0.5">
                {OWNER_INFO.name}
              </h2>
              <div className="text-[10px] text-[#3DE0FF] font-mono tracking-wider mt-0.5">
                CLOUD SEC · DEVSECOPS · PRACTITIONER
              </div>

              {/* Clearance bar */}
              <div className="mt-2.5 flex items-center gap-1">
                <span className="text-[9px] text-[#8A96A6] mr-1">LEVEL:</span>
                {[1, 2, 3, 4, 5].map(lvl => (
                  <span
                    key={lvl}
                    className="w-3.5 h-1.5 rounded-xs bg-[#C6FF3D]"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between text-[11px] text-[#8A96A6]">
            <span className="flex items-center gap-1.5">
              <Key className="w-3 h-3 text-[#C6FF3D]" />
              Click or press Enter to slot badge
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#3DE0FF] group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Action Button Pair */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => handleEnterClick(false)}
            className="w-full sm:w-auto px-6 py-2.5 rounded font-display font-semibold text-xs tracking-wider uppercase bg-[#C6FF3D] text-[#05070A] hover:bg-[#b0f52b] transition-all flex items-center justify-center gap-2 shadow-lg shadow-lime-500/20"
          >
            <Sparkles className="w-4 h-4" />
            ENTER (FULL 3D & AUDIO)
          </button>

          <button
            onClick={() => handleEnterClick(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded font-mono text-xs tracking-wider uppercase text-[#8A96A6] bg-[#121821] hover:text-[#E8EEF5] hover:bg-[#1B2430] border border-[rgba(255,255,255,0.08)] transition-all flex items-center justify-center gap-2"
          >
            ENTER (REDUCED / 2D)
          </button>
        </div>

        <div className="mt-6 text-[10px] text-[#8A96A6]">
          WebGPU & WebGL2 Accelerated · WCAG 2.2 AA Compliant · Zero Telemetry Trackers
        </div>
      </div>
    </div>
  );
};
