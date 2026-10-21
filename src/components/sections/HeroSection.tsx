import React from 'react';
import {
  ChevronRight,
  FileText,
  Github,
  Linkedin,
  Youtube,
  BookOpen,
  Globe2,
  Shield
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface HeroSectionProps {
  onNavigateWork: () => void;
  onNavigateResume: () => void;
  onNavigateAbout: () => void;
  onNavigateContact: () => void;
  onOpenTerminal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigateWork,
  onNavigateResume,
  onNavigateAbout,
  onNavigateContact
}) => {
  const { cmsData } = usePortfolio();
  const { owner } = cmsData;

  const primaryEdu = owner.education[0];

  const socialIcons = [
    { label: 'GitHub', url: owner.githubUrl, icon: Github },
    { label: 'LinkedIn', url: owner.linkedinUrl, icon: Linkedin },
    { label: 'TryHackMe', url: owner.tryhackmeUrl, icon: Shield },
    { label: 'YouTube', url: owner.youtubeUrl, icon: Youtube },
    { label: 'Medium', url: owner.mediumUrl, icon: BookOpen },
    { label: 'Zooniverse', url: owner.zooniverseUrl, icon: Globe2 }
  ].filter(s => Boolean(s.url && s.url.trim()));

  return (
    <section className="relative pt-8 pb-12 sm:pt-14 sm:pb-16 md:pt-16 md:pb-20 px-4 sm:px-8 md:px-12 max-w-6xl mx-auto">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 md:p-12">
        <div className="flex flex-col-reverse md:flex-row items-center md:items-center justify-between gap-8 md:gap-12">
          {/* Left: Person Identity, Concise Tagline & Actions */}
          <div className="space-y-5 max-w-2xl text-center md:text-left">
            <div className="font-mono text-xs text-[var(--accent)] tracking-wide">
              @{owner.handle} · {owner.headline}
            </div>

            <h1
              className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[var(--text-main)] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {owner.name}
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl mx-auto md:mx-0">
              {owner.heroSubheadline}
            </p>

            {/* Unboxed Clean Editorial Metadata with Typographic Separators */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1 text-xs font-mono text-[var(--text-muted)] pt-1">
              <span>{owner.location}</span>
              {primaryEdu && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{primaryEdu.institution}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{owner.positioning}</span>
            </div>

            {/* Clean Primary & Secondary Navigation Actions */}
            <div className="pt-3 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  onNavigateWork();
                }}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-sm whitespace-nowrap shrink-0"
              >
                <span>View Projects</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  onNavigateResume();
                }}
                className="px-4 py-2.5 rounded-xl font-mono text-xs font-medium glass-card text-[var(--text-main)] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--cyan)]" />
                <span>Resume / CV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  onNavigateAbout();
                }}
                className="px-4 py-2.5 rounded-xl font-mono text-xs font-medium glass-card text-[var(--text-muted)] hover:text-[var(--text-main)] whitespace-nowrap shrink-0"
              >
                About &amp; Experience
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  onNavigateContact();
                }}
                className="px-4 py-2.5 rounded-xl font-mono text-xs font-medium glass-card text-[var(--text-muted)] hover:text-[var(--text-main)] whitespace-nowrap shrink-0"
              >
                Contact
              </button>
            </div>
          </div>

          {/* Right: Profile Portrait & Animated Social Icons */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <div className="relative group">
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-emerald-500/25 via-sky-500/20 to-indigo-500/25 blur-md opacity-75 group-hover:opacity-100 transition-opacity" />
              <img
                src={owner.avatarUrl}
                alt={owner.name}
                referrerPolicy="no-referrer"
                className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-3xl object-cover border border-[var(--border-strong)] shadow-xl"
              />
            </div>

            {/* Fluid Icon Bar for Verified Socials */}
            <div className="flex items-center gap-1 p-1.5 rounded-2xl glass-card">
              {socialIcons.map(s => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-btn-fluid p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-elevated)]"
                    title={s.label}
                    aria-label={s.label}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
