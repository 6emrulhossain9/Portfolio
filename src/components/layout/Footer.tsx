import React from 'react';
import { ExternalLink, Terminal } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface FooterProps {
  onRouteChange: (route: string) => void;
  onOpenTerminal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onRouteChange, onOpenTerminal }) => {
  const { cmsData } = usePortfolio();
  const { owner } = cmsData;

  const handleNav = (route: string) => {
    soundManager.playTick();
    onRouteChange(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] text-xs py-12 px-6 md:px-12 mt-20 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start justify-between gap-10">
        {/* Identity & Social Profiles */}
        <div className="space-y-3 max-w-md">
          <div className="flex items-center gap-2.5 text-[var(--text-main)] font-display font-bold text-base">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />
            <span>{owner.name}</span>
            <span className="font-mono text-xs text-[var(--text-muted)] font-normal">
              (@{owner.handle})
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {owner.positioning} {owner.location} · {owner.timezone}.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
            {[
              { label: 'GitHub', url: owner.githubUrl },
              { label: 'LinkedIn', url: owner.linkedinUrl },
              { label: 'TryHackMe (Top 6%)', url: owner.tryhackmeUrl },
              { label: 'Medium', url: owner.mediumUrl },
              { label: 'YouTube', url: owner.youtubeUrl },
              { label: 'Zooniverse', url: owner.zooniverseUrl },
              { label: 'Bluesky', url: owner.blueskyUrl }
            ].map(link => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3 h-3 text-[var(--text-dim)]" />
              </a>
            ))}
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs">
          <button
            onClick={() => handleNav('home')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Overview
          </button>
          <button
            onClick={() => handleNav('work')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Case Studies
          </button>
          <button
            onClick={() => handleNav('about')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            About &amp; Skills
          </button>
          <button
            onClick={() => handleNav('labs')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Labs &amp; Citizen Science
          </button>
          <button
            onClick={() => handleNav('notes')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Writing &amp; Media
          </button>
          <button
            onClick={() => handleNav('contact')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Contact
          </button>
          <button
            onClick={() => handleNav('security')}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Security Posture
          </button>
          <button
            onClick={() => {
              soundManager.playTick();
              onOpenTerminal();
            }}
            className="text-[var(--accent)] hover:underline inline-flex items-center gap-1.5"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Terminal (`)</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[var(--text-dim)] gap-2">
        <div>
          © {new Date().getFullYear()} {owner.name} (@{owner.handle}). Built with security-first
          engineering.
        </div>
        <div>Northern University Bangladesh · CSE (2023–2027)</div>
      </div>
    </footer>
  );
};
