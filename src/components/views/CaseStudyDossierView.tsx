import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Copy,
  Check,
  Printer,
  ExternalLink,
  Code2
} from 'lucide-react';
import { ProjectDossier } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface CaseStudyDossierViewProps {
  project: ProjectDossier;
  onBackToIndex: () => void;
  onSelectProject: (slug: string) => void;
}

export const CaseStudyDossierView: React.FC<CaseStudyDossierViewProps> = ({
  project,
  onBackToIndex,
  onSelectProject
}) => {
  const { cmsData } = usePortfolio();
  const [copiedCode, setCopiedCode] = useState(false);

  const currentIndex = cmsData.projects.findIndex(p => p.slug === project.slug);
  const prevProject = currentIndex > 0 ? cmsData.projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex < cmsData.projects.length - 1 ? cmsData.projects[currentIndex + 1] : null;

  const handleCopyCode = () => {
    soundManager.playTick();
    navigator.clipboard.writeText(project.codeSnippet.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return 'bg-[var(--threat)]/15 text-[var(--threat)] border-[var(--threat)]/40';
      case 'medium':
        return 'bg-[var(--amber)]/15 text-[var(--amber)] border-[var(--amber)]/40';
      default:
        return 'bg-[var(--cyan)]/15 text-[var(--cyan)] border-[var(--cyan)]/40';
    }
  };

  return (
    <article className="py-12 md:py-16 px-6 md:px-12 max-w-6xl mx-auto">
      {/* Top Breadcrumb Bar */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-8 text-xs font-mono">
        <button
          onClick={() => {
            soundManager.playTick();
            onBackToIndex();
          }}
          className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Projects</span>
        </button>

        <div className="flex items-center gap-2.5">
          {project.externalUrl && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] transition-colors"
            >
              <span>External Resource</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
            </a>
          )}
          <button
            onClick={() => window.print()}
            className="p-1.5 rounded-lg bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)]"
            title="Print Case Study"
            aria-label="Print Case Study"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Case Study Header */}
      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)] mb-3">
          <span className="text-[var(--accent)] font-semibold uppercase">{project.domain}</span>
          <span>·</span>
          <span>{project.year}</span>
          <span>·</span>
          <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--text-main)] border border-[var(--border-color)]">
            {project.status}
          </span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--text-main)] tracking-tight leading-tight">
          {project.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-3xl">
          {project.subtitle}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)]">
          <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
          <span>{project.statusNote}</span>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sidebar Metadata */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono text-xs">
          <div>
            <span className="text-[11px] text-[var(--text-dim)] uppercase block mb-1">
              ROLE &amp; SCOPE
            </span>
            <div className="text-[var(--text-main)] font-semibold">{project.role}</div>
          </div>

          <div>
            <span className="text-[11px] text-[var(--text-dim)] uppercase block mb-1">
              KEY OUTCOME
            </span>
            <div className="text-[var(--accent)] font-semibold">{project.outcomeMetric}</div>
          </div>

          <div>
            <span className="text-[11px] text-[var(--text-dim)] uppercase block mb-2">
              STANDARDS &amp; FRAMEWORKS
            </span>
            <div className="flex flex-wrap gap-1.5">
              {project.standards.map((std, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-[var(--bg-page)] text-[var(--cyan)] border border-[var(--border-color)]"
                >
                  {std}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="text-[11px] text-[var(--text-dim)] uppercase block mb-2">
              TOOLS &amp; STACK
            </span>
            <div className="flex flex-wrap gap-1.5">
              {project.tools.map((t, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--text-main)] border border-[var(--border-color)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Narrative Body */}
        <div className="lg:col-span-8 space-y-10">
          {/* 1. Problem & Threat Context */}
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              1. Problem &amp; Threat Context
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">
              {project.problem}
            </p>

            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono text-xs">
              <div className="text-[var(--threat)] font-semibold mb-1.5 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>THREAT MODEL &amp; RISK VECTOR</span>
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed">
                {project.threatModelNotes}
              </p>
            </div>
          </section>

          {/* 2. Engineering Approach */}
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              2. Architecture &amp; Engineering Approach
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">
              {project.approach}
            </p>

            {/* Theme-safe Architecture Flow Diagram */}
            <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
              <div className="text-xs font-mono text-[var(--text-muted)] uppercase mb-4">
                DEFENSIVE CONTROL FLOW
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center font-mono text-xs">
                <div className="p-3.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)]">
                  <div className="text-[10px] text-[var(--cyan)] uppercase">STAGE 01</div>
                  <div className="font-bold text-[var(--text-main)] mt-1">Perimeter &amp; Network</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Segmentation &amp; Input Filtering
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)]">
                  <div className="text-[10px] text-[var(--accent)] uppercase">STAGE 02</div>
                  <div className="font-bold text-[var(--text-main)] mt-1">Identity &amp; Policy</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Least-Privilege Enforcement
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)]">
                  <div className="text-[10px] text-[var(--violet)] uppercase">STAGE 03</div>
                  <div className="font-bold text-[var(--text-main)] mt-1">Telemetry &amp; CI Gate</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Continuous Verification
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Findings & Remediations */}
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              3. Key Findings &amp; Remediations
            </h2>
            <div className="space-y-3">
              {project.findings.map(f => (
                <div
                  key={f.id}
                  className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-[var(--text-main)]">{f.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded font-mono text-[10px] font-semibold uppercase border ${getSeverityBadgeClass(
                        f.severity
                      )}`}
                    >
                      {f.severity}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-3 leading-relaxed">
                    {f.description}
                  </p>
                  <div className="pt-2.5 border-t border-[var(--border-color)] font-mono text-xs text-[var(--accent)]">
                    <strong>Remediation:</strong> {f.remediation}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Deployed Safeguards */}
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              4. Implemented Safeguards
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.controls.map((ctrl, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-start gap-2.5 text-xs sm:text-sm"
                >
                  <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span className="text-[var(--text-main)]">{ctrl}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Code Artifact */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
                5. Technical Artifact
              </h2>
              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--accent)] text-xs font-mono text-[var(--text-main)] inline-flex items-center gap-1.5"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedCode ? 'Copied' : 'Copy Snippet'}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#090D16] text-slate-100">
              <div className="px-4 py-2.5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
                <span className="flex items-center gap-2 text-sky-400">
                  <Code2 className="w-3.5 h-3.5" />
                  {project.codeSnippet.filename}
                </span>
                <span className="uppercase text-[10px] text-slate-400">
                  {project.codeSnippet.language}
                </span>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
                <code>{project.codeSnippet.code}</code>
              </pre>
            </div>
          </section>

          {/* Takeaways */}
          <section className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
            <div className="font-mono text-xs text-[var(--accent)] font-semibold uppercase">
              LESSONS LEARNED
            </div>
            <p className="text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
              {project.lessons}
            </p>
          </section>

          {/* Footer Navigation */}
          <div className="pt-8 border-t border-[var(--border-color)] flex items-center justify-between font-mono text-xs">
            {prevProject ? (
              <button
                onClick={() => {
                  soundManager.playTick();
                  onSelectProject(prevProject.slug);
                }}
                className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous: {prevProject.title}</span>
              </button>
            ) : (
              <div />
            )}

            {nextProject && (
              <button
                onClick={() => {
                  soundManager.playTick();
                  onSelectProject(nextProject.slug);
                }}
                className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:underline ml-auto"
              >
                <span>Next: {nextProject.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
