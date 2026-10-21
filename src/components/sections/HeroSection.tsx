import React from 'react';
import {
  MapPin,
  GraduationCap,
  Award,
  ArrowUpRight,
  ChevronRight,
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
  onNavigateAbout: () => void;
  onNavigateContact: () => void;
  onOpenTerminal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigateWork,
  onNavigateAbout,
  onNavigateContact
}) => {
  const { cmsData } = usePortfolio();
  const { owner } = cmsData;

  const socialIcons = [
    { label: 'GitHub', url: owner.githubUrl, icon: Github },
    { label: 'LinkedIn', url: owner.linkedinUrl, icon: Linkedin },
    { label: 'TryHackMe', url: owner.tryhackmeUrl, icon: Shield },
    { label: 'YouTube', url: owner.youtubeUrl, icon: Youtube },
    { label: 'Medium', url: owner.mediumUrl, icon: BookOpen },
    { label: 'Zooniverse', url: owner.zooniverseUrl, icon: Globe2 }
  ];

  return (
    <section className="relative pt-12 pb-16 md:pt-20 md:pb-20 px-6 md:px-12 max-w-6xl mx-auto">
      <div className="glass-panel rounded-3xl p-8 sm:p-10 md:p-12 border border-[var(--border-strong)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Left: Person Identity, Short Tagline & CTAs */}
          <div className="space-y-5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-page)]/60 border border-[var(--border-color)] font-mono text-xs text-[var(--accent)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
              <span>@{owner.handle}</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[var(--text-main)] leading-[1.08]">
              {owner.name}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl">
              {owner.heroSubheadline}
            </p>

            {/* Compact Person Metadata Pills */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-[var(--text-muted)] pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--cyan)]" />
                <span>{owner.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]">
                <GraduationCap className="w-3.5 h-3.5 text-[var(--violet)]" />
                <span>B.Sc. CSE · NUB</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]">
                <Award className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>TryHackMe Top 6%</span>
              </span>
            </div>

            {/* Clean Navigation Actions */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  soundManager.playTick();
                  onNavigateWork();
                }}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-sm"
              >
                <span>View Projects</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  soundManager.playTick();
                  onNavigateAbout();
                }}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-medium glass-card text-[var(--text-main)]"
              >
                About &amp; Credentials
              </button>

              <button
                onClick={() => {
                  soundManager.playTick();
                  onNavigateContact();
                }}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-medium glass-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                Contact &amp; Feedback
              </button>
            </div>
          </div>

          {/* Right: Clean Profile Portrait & Animated Social Icons */}
          <div className="flex flex-col items-center gap-4 shrink-0 self-center md:self-auto">
            <div className="relative group">
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-emerald-500/30 via-sky-500/20 to-indigo-500/30 blur-md opacity-75 group-hover:opacity-100 transition-opacity" />
              <img
                src={owner.avatarUrl}
                alt={owner.name}
                className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover border-2 border-[var(--border-strong)] shadow-xl"
              />
            </div>

            {/* Fluid Icon Bar for Verified Socials */}
            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]">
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
