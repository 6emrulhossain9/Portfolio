import React, { useState } from 'react';
import {
  Download,
  Printer,
  FileText,
  ExternalLink,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  Cpu,
  FolderGit2,
  CheckCircle2
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';
import { sanitizeUrl } from '../../lib/validation';

interface ResumeViewProps {
  onSelectProject?: (slug: string) => void;
  onNavigateContact?: () => void;
}

export const ResumeView: React.FC<ResumeViewProps> = ({
  onSelectProject,
  onNavigateContact
}) => {
  const { cmsData } = usePortfolio();
  const { owner, resume, skills, projects, zooniverseProjects } = cmsData;
  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');

  const hasCustomPdf = Boolean(resume.customPdfDataUrl && resume.customPdfDataUrl.trim().length > 0);
  const safeCustomPdfUrl = hasCustomPdf ? sanitizeUrl(resume.customPdfDataUrl, true) : '';

  const generatePrintableHtmlDocument = (): string => {
    const expHtml = owner.experience
      .map(
        e => `
        <div class="item">
          <div class="row">
            <strong>${e.role} — ${e.organization}</strong>
            <span>${e.period} · ${e.badge}</span>
          </div>
          <p>${e.description}</p>
        </div>`
      )
      .join('');

    const eduHtml = owner.education
      .map(
        ed => `
        <div class="item">
          <div class="row">
            <strong>${ed.degree} — ${ed.institution}</strong>
            <span>${ed.period}</span>
          </div>
          <p>${ed.details}</p>
        </div>`
      )
      .join('');

    const projHtml = projects
      .map(
        p => `
        <div class="item">
          <div class="row">
            <strong>${p.title}</strong>
            <span>${p.domain.toUpperCase()} · ${p.year}</span>
          </div>
          <p>${p.subtitle} — <em>${p.outcomeMetric}</em></p>
          <small>Tools: ${p.tools.join(', ')}</small>
        </div>`
      )
      .join('');

    const skillsHtml = skills
      .map(s => `<li><strong>${s.area}</strong> (${s.level}): ${s.note}</li>`)
      .join('');

    const certsHtml = owner.certifications
      .map(c => `<li><strong>${c.title}</strong> — ${c.issuer} (${c.year})</li>`)
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${owner.name} — Curriculum Vitae</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; max-width: 840px; margin: 36px auto; padding: 0 24px; line-height: 1.55; font-size: 14px; }
    h1 { font-size: 28px; margin: 0 0 4px 0; letter-spacing: -0.02em; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: #059669; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 24px; margin-bottom: 12px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 16px; }
    .item { margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    p { margin: 4px 0; color: #334155; }
    ul { margin: 6px 0; padding-left: 20px; color: #334155; }
    li { margin-bottom: 4px; }
    small { color: #64748b; }
  </style>
</head>
<body>
  <h1>${owner.name}</h1>
  <div class="meta">
    <strong>${owner.headline}</strong><br/>
    ${owner.location} · ${owner.emailScrambled} · ${owner.githubUrl} · ${owner.linkedinUrl}
  </div>
  <h2>Executive Summary</h2>
  <p>${resume.summary}</p>
  <ul>
    ${resume.highlights.map(h => `<li>${h}</li>`).join('')}
  </ul>
  ${resume.showExperience ? `<h2>Experience & Practice</h2>${expHtml}` : ''}
  ${resume.showProjects ? `<h2>Selected Security & Engineering Projects</h2>${projHtml}` : ''}
  ${resume.showSkills ? `<h2>Technical Skills</h2><ul>${skillsHtml}</ul>` : ''}
  ${resume.showEducation ? `<h2>Education</h2>${eduHtml}` : ''}
  ${resume.showCertifications ? `<h2>Certifications</h2><ul>${certsHtml}</ul>` : ''}
</body>
</html>`;
  };

  const handleDownloadResume = () => {
    soundManager.playTick();
    if (safeCustomPdfUrl) {
      const a = document.createElement('a');
      a.href = safeCustomPdfUrl;
      a.download = resume.customPdfFileName || `${owner.handle}-resume.pdf`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }

    // Download clean standalone formatted HTML CV that opens in any browser or Word/PDF viewer
    const htmlContent = generatePrintableHtmlDocument();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${owner.name.replace(/\s+/g, '_')}_Resume_CV.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    soundManager.playTick();
    window.print();
  };

  const skillCategories: Array<
    | 'Cloud & Infrastructure'
    | 'Application & Offensive Security'
    | 'DevSecOps & Automation'
    | 'Networking & Foundations'
  > = [
    'Cloud & Infrastructure',
    'Application & Offensive Security',
    'DevSecOps & Automation',
    'Networking & Foundations'
  ];

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-8 md:px-12 max-w-6xl mx-auto space-y-8">
      {/* Top Action & Download Bar (Hidden on print) */}
      <div className="no-print glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="font-mono text-xs text-[var(--accent)] flex items-center gap-2">
            <span>Curriculum Vitae</span>
            <span>·</span>
            <span>Updated {resume.lastUpdated}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-[var(--text-main)] tracking-tight">
            {resume.title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {resume.targetRole} · <span className="text-[var(--cyan)]">{resume.availability}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {safeCustomPdfUrl && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] font-mono text-xs">
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  viewMode === 'interactive'
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Live CV
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  viewMode === 'pdf'
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                PDF Viewer
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card font-mono text-xs text-[var(--text-main)] hover:border-[var(--accent)] whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[var(--cyan)]" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadResume}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold hover:opacity-90 transition-all shadow-sm whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{safeCustomPdfUrl ? 'Download PDF Resume' : 'Download Resume'}</span>
          </button>
        </div>
      </div>

      {/* Embedded Custom PDF Preview if Owner Uploaded a PDF and Selected PDF Mode */}
      {viewMode === 'pdf' && safeCustomPdfUrl ? (
        <div className="glass-panel rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--accent)]" />
              <span>{resume.customPdfFileName || 'Uploaded Resume Document'}</span>
            </span>
            <a
              href={safeCustomPdfUrl}
              download={resume.customPdfFileName || 'Resume.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <iframe
            src={safeCustomPdfUrl}
            title="Uploaded Resume Document"
            className="w-full h-[760px] rounded-2xl border border-[var(--border-color)] bg-white"
          />
        </div>
      ) : (
        /* Interactive & Printable CV Sheet */
        <article className="print-sheet glass-panel rounded-3xl p-6 sm:p-10 md:p-12 space-y-10">
          {/* CV Sheet Header */}
          <header className="pb-8 border-b border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={owner.avatarUrl}
                alt={owner.name}
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border border-[var(--border-strong)] shrink-0"
              />
              <div className="space-y-1.5">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--text-main)] tracking-tight">
                  {owner.name}
                </h2>
                <p className="font-medium text-sm sm:text-base text-[var(--accent)]">
                  {owner.headline}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[var(--text-muted)] pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--cyan)]" />
                    <span>{owner.location}</span>
                  </span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => onNavigateContact?.()}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>{owner.emailScrambled}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap md:flex-col items-start md:items-end gap-1.5 font-mono text-xs text-[var(--text-muted)]">
              <a
                href={owner.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] inline-flex items-center gap-1"
              >
                <span>github.com/{owner.handle}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={owner.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] inline-flex items-center gap-1"
              >
                <span>linkedin.com/in/{owner.handle}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={owner.tryhackmeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] inline-flex items-center gap-1"
              >
                <span>tryhackme.com/p/{owner.handle}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </header>

          {/* Executive Summary & Highlights */}
          <section className="space-y-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
              <span>Executive Summary</span>
            </h3>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {resume.summary}
            </p>
            {resume.highlights.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {resume.highlights.map((highlight, idx) => (
                  <li
                    key={idx}
                    className="p-3.5 rounded-2xl glass-card text-xs sm:text-sm text-[var(--text-main)] leading-relaxed flex items-start gap-2.5"
                  >
                    <span className="font-mono text-xs text-[var(--accent)] font-bold mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Experience Section */}
          {resume.showExperience && owner.experience.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-[var(--border-color)]">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[var(--accent)]" />
                <span>Experience &amp; Applied Practice</span>
              </h3>
              <div className="space-y-4">
                {owner.experience.map((exp, idx) => (
                  <div key={idx} className="p-5 rounded-2xl glass-card space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="font-display font-bold text-base text-[var(--text-main)]">
                        {exp.role}
                      </div>
                      <div className="font-mono text-xs text-[var(--text-muted)]">
                        <span className="text-[var(--accent)] font-semibold">{exp.badge}</span>
                        <span> · </span>
                        <span>{exp.period}</span>
                      </div>
                    </div>
                    <div className="font-mono text-xs text-[var(--cyan)]">{exp.organization}</div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Selected Technical Projects */}
          {resume.showProjects && projects.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-[var(--border-color)]">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[var(--cyan)]" />
                <span>Selected Engineering &amp; Security Projects</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map(proj => (
                  <div
                    key={proj.id}
                    onClick={() => onSelectProject?.(proj.slug)}
                    role={onSelectProject ? 'button' : undefined}
                    tabIndex={onSelectProject ? 0 : undefined}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && onSelectProject) onSelectProject(proj.slug);
                    }}
                    className={`p-5 rounded-2xl glass-card flex flex-col justify-between space-y-3 ${
                      onSelectProject ? 'cursor-pointer' : ''
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
                        <span className="text-[var(--cyan)] uppercase">{proj.domain}</span>
                        <span>{proj.year}</span>
                      </div>
                      <h4 className="font-display font-bold text-base text-[var(--text-main)]">
                        {proj.title}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {proj.outcomeMetric}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-color)] font-mono text-[11px] text-[var(--text-dim)]">
                      {proj.tools.slice(0, 4).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technical Skills Matrix */}
          {resume.showSkills && skills.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-[var(--border-color)]">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[var(--violet)]" />
                <span>Technical Competencies</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skillCategories.map(category => {
                  const categorySkills = skills.filter(s => s.category === category);
                  if (categorySkills.length === 0) return null;
                  return (
                    <div key={category} className="p-5 rounded-2xl glass-card space-y-3">
                      <div className="font-mono text-xs text-[var(--accent)] font-semibold">
                        {category}
                      </div>
                      <div className="space-y-2.5">
                        {categorySkills.map(sk => (
                          <div key={sk.id} className="space-y-0.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[var(--text-main)]">
                                {sk.area}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                {sk.level}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                              {sk.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education & Certifications Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-[var(--border-color)]">
            {resume.showEducation && (
              <section className="lg:col-span-6 space-y-4">
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[var(--cyan)]" />
                  <span>Education</span>
                </h3>
                <div className="space-y-3">
                  {owner.education.map((edu, idx) => (
                    <div key={idx} className="p-5 rounded-2xl glass-card space-y-1">
                      <div className="font-display font-bold text-sm sm:text-base text-[var(--text-main)]">
                        {edu.degree}
                      </div>
                      <div className="font-mono text-xs text-[var(--accent)]">
                        {edu.institution} · {edu.period}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                        {edu.details}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {resume.showCertifications && (
              <section className="lg:col-span-6 space-y-4">
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[var(--amber)]" />
                  <span>Certifications &amp; Training</span>
                </h3>
                <div className="space-y-2.5">
                  {owner.certifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl glass-card flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-xs sm:text-sm text-[var(--text-main)]">
                          {cert.title}
                        </div>
                        <div className="font-mono text-xs text-[var(--text-muted)]">
                          {cert.issuer}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[var(--cyan)] shrink-0">
                        {cert.year}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Citizen Science Summary */}
          {resume.showResearch && zooniverseProjects.length > 0 && (
            <section className="pt-6 border-t border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-main)]">
                  Citizen Science Research ({zooniverseProjects.length} Active Projects)
                </h3>
                <span className="font-mono text-xs text-[var(--text-muted)]">Zooniverse</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Contributing data classifications across{' '}
                {zooniverseProjects.map(z => z.name).join(' · ')}.
              </p>
            </section>
          )}
        </article>
      )}
    </div>
  );
};
