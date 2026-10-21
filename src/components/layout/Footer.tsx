import React from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

export const Footer: React.FC = () => {
  const { cmsData } = usePortfolio();
  const { owner } = cmsData;

  const socialLinks = [
    { label: 'GitHub', url: owner.githubUrl },
    { label: 'LinkedIn', url: owner.linkedinUrl },
    { label: 'TryHackMe', url: owner.tryhackmeUrl },
    { label: 'Medium', url: owner.mediumUrl },
    { label: 'YouTube', url: owner.youtubeUrl },
    { label: 'Zooniverse', url: owner.zooniverseUrl }
  ].filter(l => Boolean(l.url && l.url.trim()));

  const scrollToTop = () => {
    soundManager.playTick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--border-color)] text-[var(--text-muted)] text-xs py-7 px-4 sm:px-8 md:px-12 mt-16 relative z-10 print:hidden">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--text-muted)]">
          <span className="text-[var(--text-main)] font-medium">
            © {new Date().getFullYear()} {owner.name}
          </span>
          <span aria-hidden="true" className="text-[var(--text-dim)]">
            ·
          </span>
          <span>{owner.location}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 font-mono text-xs">
          {socialLinks.map(link => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-0.5 transition-colors py-1"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="w-3 h-3 text-[var(--text-dim)]" />
            </a>
          ))}

          <button
            type="button"
            onClick={scrollToTop}
            className="ml-1 px-2.5 py-1 rounded-lg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)] inline-flex items-center gap-1 transition-colors"
            title="Scroll to top"
            aria-label="Scroll to top"
          >
            <span>Top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
};
