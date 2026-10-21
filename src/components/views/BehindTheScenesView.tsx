import React from 'react';
import { Cpu, Layers, Sparkles, Shield, Gauge } from 'lucide-react';

export const BehindTheScenesView: React.FC = () => {
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-8 max-w-5xl mx-auto z-10 relative font-mono text-xs">
      <div className="p-6 sm:p-10 rounded-2xl bg-[var(--void)]/90 border border-[var(--border-color)] backdrop-blur-xl shadow-2xl">
      {/* Header */}
      <div className="border-b border-[var(--border-color)] pb-6 mb-8">
        <div className="text-[10px] tracking-widest text-[var(--accent)] uppercase mb-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--cyan)]" />
          TRANSPARENCY // BEHIND THE SCENES
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-[var(--text-main)]">
          Engineering Craft & Architecture
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)] font-sans max-w-2xl">
          Complete technical transparency on how the Control Plane portfolio was planned, built, hardened, and optimized.
        </p>
      </div>

      <div className="space-y-8">
        {/* Core Stack Breakdown */}
        <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-4">
          <h2 className="font-display font-bold text-xl text-[var(--text-main)] flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[var(--accent)]" />
            Core Technology Stack
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { layer: 'FRAMEWORK', tech: 'React 19 + TypeScript + Vite 8', note: 'Strict typing, modular functional components, sub-millisecond dev server.' },
              { layer: 'GRAPHICS / 3D', tech: 'Three.js (WebGL2 / WebGPU-ready)', note: 'Faceted cyber islands, particle rivers, and physics probe.' },
              { layer: 'AUDIO ENGINE', tech: 'Web Audio API Synthesizer', note: 'Pure in-memory procedural oscillators; 0 KB external sound asset downloads.' },
              { layer: 'STYLING SYSTEM', tech: 'Tailwind CSS v4 + Design Tokens', note: 'Custom CSS variables supporting Dark, Paper, and High-Contrast themes.' },
              { layer: 'EASTER EGGS', tech: 'Custom In-Browser Terminal Shell', note: 'Pure client-side command parser with whoami, nmap, and theme tools.' },
              { layer: 'SECURITY', tech: 'Client Rate Limiter & Sanitizer', note: 'Zero third-party trackers, strict Honeypot bot protection.' }
            ].map((item, idx) => (
              <div key={idx} className="p-3.5 rounded bg-[var(--ink-800)] border border-[var(--border-color)]">
                <div className="text-[10px] text-[var(--cyan)] uppercase font-bold mb-1">{item.layer}</div>
                <div className="font-bold text-[var(--text-main)] mb-1">{item.tech}</div>
                <div className="text-[11px] text-[var(--text-muted)] font-sans">{item.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Budgets */}
        <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-4">
          <h2 className="font-display font-bold text-xl text-[var(--text-main)] flex items-center gap-2">
            <Gauge className="w-5 h-5 text-[var(--signal)]" />
            Performance & Accessibility Budgets
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded bg-[var(--ink-800)] border border-[var(--border-color)]">
              <span className="text-[10px] text-[var(--signal)] font-bold block mb-1">LIGHTHOUSE TARGETS</span>
              <ul className="space-y-1 text-[var(--text-muted)]">
                <li>• Accessibility: 100% WCAG 2.2 AA compliant</li>
                <li>• Best Practices: 100% (Strict security headers & safe links)</li>
                <li>• SEO: 100% (Semantic metadata & OpenGraph tags)</li>
                <li>• 60 FPS hold on desktop · Adaptive degradation on mobile</li>
              </ul>
            </div>

            <div className="p-4 rounded bg-[var(--ink-800)] border border-[var(--border-color)]">
              <span className="text-[10px] text-[var(--cyan)] font-bold block mb-1">ACCESSIBLE PARITY</span>
              <ul className="space-y-1 text-[var(--text-muted)]">
                <li>• All 3D telemetry duplicated in "Text Mode / Accessible Tour"</li>
                <li>• Full keyboard navigation across all views and interactive widgets</li>
                <li>• High contrast theme with 3px focus rings</li>
                <li>• Respects prefers-reduced-motion automatically</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Asset Attribution */}
        <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
          <h2 className="font-display font-bold text-xl text-[var(--text-main)] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[var(--amber)]" />
            Asset & Licensing Ledger (ASSETS.md)
          </h2>
          <p className="text-xs text-[var(--text-muted)] font-sans leading-relaxed">
            All 3D models, procedural shaders, icons, and audio waveforms are 100% original or CC0 / MIT licensed.
            Fonts used: Unbounded (OFL), Geist (OFL), JetBrains Mono (OFL). Icons: Lucide (ISC).
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};
