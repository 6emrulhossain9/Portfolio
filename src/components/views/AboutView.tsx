import React, { useState } from 'react';
import {
  Shield,
  Award,
  GraduationCap,
  Camera,
  Globe2,
  Sparkles,
  ExternalLink,
  Briefcase
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

export const AboutView: React.FC = () => {
  const { cmsData } = usePortfolio();
  const { owner, skills, zooniverseProjects } = cmsData;
  const [activeTab, setActiveTab] = useState<'story' | 'roadmap' | 'extras'>('story');

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-6xl mx-auto">
      {/* Header with Profile Image */}
      <div className="border-b border-[var(--border-color)] pb-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={owner.avatarUrl}
            alt={owner.name}
            className="w-16 h-16 rounded-2xl object-cover border border-[var(--border-strong)] shadow-md shrink-0"
          />
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-1">
              Profile &amp; Background
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-main)]">
              {owner.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {owner.headline}
            </p>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl glass-card font-mono text-xs self-start md:self-auto">
          {[
            { id: 'story', label: 'Background' },
            { id: 'roadmap', label: `Skills (${skills.length})` },
            { id: 'extras', label: 'Research & More' }
          ].map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundManager.playTick();
                  setActiveTab(tab.id as 'story' | 'roadmap' | 'extras');
                }}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: STORY, EXPERIENCE & EDUCATION */}
      {activeTab === 'story' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Bio Narrative */}
            <div className="p-6 rounded-2xl glass-card space-y-3">
              <h2 className="font-display font-bold text-lg text-[var(--text-main)]">
                Summary
              </h2>
              {owner.bioParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm text-[var(--text-muted)] leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Hands-on Experience */}
            <div className="p-6 rounded-2xl glass-card">
              <h2 className="font-display font-bold text-lg text-[var(--text-main)] mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[var(--accent)]" />
                <span>Experience</span>
              </h2>
              <div className="space-y-3">
                {owner.experience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-sm text-[var(--text-main)]">
                        {exp.role}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--accent)]">
                        {exp.badge}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-[var(--cyan)] mb-1.5">
                      {exp.organization} · {exp.period}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Academic Education */}
            <div className="p-6 rounded-2xl glass-card">
              <h2 className="font-display font-bold text-lg text-[var(--text-main)] mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[var(--cyan)]" />
                <span>Education</span>
              </h2>
              <div className="space-y-3">
                {owner.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)]"
                  >
                    <div className="font-bold text-sm text-[var(--text-main)]">
                      {edu.degree}
                    </div>
                    <div className="font-mono text-xs text-[var(--accent)] mt-0.5">
                      {edu.institution}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-dim)] mt-0.5">
                      {edu.period}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications & Courses */}
            <div className="p-6 rounded-2xl glass-card">
              <h2 className="font-display font-bold text-lg text-[var(--text-main)] mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--amber)]" />
                <span>Certifications</span>
              </h2>
              <div className="space-y-2.5">
                {owner.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-xs text-[var(--text-main)]">
                        {cert.title}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {cert.issuer}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[var(--cyan)] shrink-0">
                      {cert.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SKILLS */}
      {activeTab === 'roadmap' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map(item => {
            const isPracticing = item.level === 'Practicing';
            const isLearning = item.level === 'Learning';
            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl glass-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] text-[var(--text-dim)] uppercase">
                      {item.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold border ${
                        isPracticing
                          ? 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30'
                          : isLearning
                          ? 'bg-[var(--cyan)]/15 text-[var(--cyan)] border-[var(--cyan)]/30'
                          : 'bg-[var(--amber)]/15 text-[var(--amber)] border-[var(--amber)]/30'
                      }`}
                    >
                      {item.level}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--text-main)] mb-1.5">
                    {item.area}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {item.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: EXTRAS & VOLUNTEERING */}
      {activeTab === 'extras' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--cyan)] font-semibold uppercase">
              <Globe2 className="w-4 h-4" />
              <span>Zooniverse ({zooniverseProjects.length} Active Projects)</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--text-main)]">
              Citizen Science Research
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Volunteering across Planet Hunters TESS, Bursts from Space, Baby Star Search, and
              HumBug on Zooniverse.
            </p>
            <a
              href={owner.zooniverseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline pt-1"
            >
              <span>Zooniverse Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-6 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)] font-semibold uppercase">
              <Shield className="w-4 h-4" />
              <span>TryHackMe</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--text-main)]">
              Top 6% Global Rank
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Hands-on offensive &amp; defensive labs in web exploitation, privilege escalation, and
              network security.
            </p>
            <a
              href={owner.tryhackmeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline pt-1"
            >
              <span>TryHackMe Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-6 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--amber)] font-semibold uppercase">
              <Camera className="w-4 h-4" />
              <span>Photography</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--text-main)]">
              Visual Storytelling
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Certified in Mobile Photography and Videography (2023), capturing geometry and street
              scenes in Dhaka.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--violet)] font-semibold uppercase">
              <Sparkles className="w-4 h-4" />
              <span>Languages</span>
            </div>
            <div className="space-y-1.5 font-mono text-xs pt-1">
              <div className="flex justify-between p-2 rounded-lg bg-[var(--bg-page)]/60">
                <span className="text-[var(--text-main)]">Bengali</span>
                <span className="text-[var(--accent)]">Native</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-[var(--bg-page)]/60">
                <span className="text-[var(--text-main)]">English</span>
                <span className="text-[var(--cyan)]">Professional</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-[var(--bg-page)]/60">
                <span className="text-[var(--text-main)]">German</span>
                <span className="text-[var(--text-muted)]">Elementary (A1)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
