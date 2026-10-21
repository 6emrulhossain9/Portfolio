import React, { useState } from 'react';
import {
  LayoutGrid,
  List,
  Table as TableIcon,
  Search,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface WorkIndexViewProps {
  onSelectProject: (slug: string) => void;
  onBackToHome: () => void;
}

export const WorkIndexView: React.FC<WorkIndexViewProps> = ({
  onSelectProject
}) => {
  const { cmsData } = usePortfolio();
  const [layoutMode, setLayoutMode] = useState<'grid' | 'linear' | 'matrix'>('grid');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const domains: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Projects' },
    { id: 'cloud', label: 'Cloud / AWS' },
    { id: 'pentest', label: 'VAPT / Pentest' },
    { id: 'networking', label: 'Networking' },
    { id: 'devsecops', label: 'DevSecOps' },
    { id: 'appsec', label: 'AppSec' },
    { id: 'research', label: 'Research' }
  ];

  const filteredProjects = cmsData.projects.filter(p => {
    const matchesDomain = selectedDomain === 'all' || p.domain === selectedDomain;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tools.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDomain && matchesSearch;
  });

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-[var(--border-color)] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-2">
            TECHNICAL ARCHIVE // @6EMRULHOSSAIN9
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-main)]">
            Case Studies &amp; Security Labs
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
            Hands-on security engineering builds, network topologies, vulnerability assessments, and
            DevSecOps automation pipelines.
          </p>
        </div>

        {/* Layout Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] self-start md:self-auto font-mono text-xs">
          {[
            { id: 'grid', label: 'Grid', icon: LayoutGrid },
            { id: 'linear', label: 'List', icon: List },
            { id: 'matrix', label: 'Table', icon: TableIcon }
          ].map(mode => {
            const Icon = mode.icon;
            const active = layoutMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => {
                  soundManager.playTick();
                  setLayoutMode(mode.id as 'grid' | 'linear' | 'matrix');
                }}
                className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
          {domains.map(d => {
            const active = selectedDomain === d.id;
            return (
              <button
                key={d.id}
                onClick={() => {
                  soundManager.playTick();
                  setSelectedDomain(d.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 border ${
                  active
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter by tool, topic, or title..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--text-dim)]"
            aria-label="Filter projects by search query"
          />
        </div>
      </div>

      {/* GRID VIEW */}
      {layoutMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(project => (
            <div
              key={project.id}
              onClick={() => {
                soundManager.playTick();
                onSelectProject(project.slug);
              }}
              tabIndex={0}
              role="button"
              onKeyDown={e => e.key === 'Enter' && onSelectProject(project.slug)}
              className="group cursor-pointer rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--accent)] p-6 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-3">
                  <span className="text-[var(--cyan)] uppercase font-semibold">
                    {project.domain} · {project.year}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] bg-[var(--bg-surface-elevated)] text-[var(--accent)] border border-[var(--border-color)]">
                    {project.status}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                  {project.title}
                </h3>

                <p className="mt-2 text-xs text-[var(--text-muted)] leading-relaxed">
                  {project.subtitle}
                </p>

                <div className="mt-4 p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-mono">
                  <span className="text-[var(--text-dim)] block text-[10px] uppercase mb-0.5">
                    KEY OUTCOME
                  </span>
                  <span className="text-[var(--text-main)]">{project.outcomeMetric}</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--text-dim)] truncate max-w-[180px]">
                  {project.tools.slice(0, 2).join(' · ')}
                </span>
                <span className="text-[var(--accent)] font-semibold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Open</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LIST VIEW */}
      {layoutMode === 'linear' && (
        <div className="space-y-4">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              onClick={() => {
                soundManager.playTick();
                onSelectProject(project.slug);
              }}
              tabIndex={0}
              role="button"
              onKeyDown={e => e.key === 'Enter' && onSelectProject(project.slug)}
              className="group cursor-pointer p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 text-xs font-mono text-[var(--text-muted)]">
                  <span className="text-[var(--accent)] font-bold">0{idx + 1}</span>
                  <span className="uppercase text-[var(--cyan)]">{project.domain}</span>
                  <span>·</span>
                  <span>{project.year}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[var(--text-main)] group-hover:text-[var(--accent)]">
                  {project.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-3xl">{project.subtitle}</p>
              </div>

              <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-elevated)] text-[var(--text-main)] border border-[var(--border-color)] inline-flex items-center gap-1.5 group-hover:border-[var(--accent)]">
                  <span>Read Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)]" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TABLE VIEW */}
      {layoutMode === 'matrix' && (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] uppercase border-b border-[var(--border-color)]">
              <tr>
                <th className="py-3.5 px-4">Year</th>
                <th className="py-3.5 px-4">Case Study</th>
                <th className="py-3.5 px-4">Domain</th>
                <th className="py-3.5 px-4">Tools</th>
                <th className="py-3.5 px-4">Outcome</th>
                <th className="py-3.5 px-4 text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {filteredProjects.map(project => (
                <tr
                  key={project.id}
                  onClick={() => {
                    soundManager.playTick();
                    onSelectProject(project.slug);
                  }}
                  className="hover:bg-[var(--bg-surface-elevated)]/60 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 text-[var(--text-muted)]">{project.year}</td>
                  <td className="py-3.5 px-4 font-bold text-[var(--text-main)]">
                    {project.title}
                  </td>
                  <td className="py-3.5 px-4 uppercase text-[var(--cyan)]">{project.domain}</td>
                  <td className="py-3.5 px-4 text-[var(--text-muted)]">
                    {project.tools.slice(0, 3).join(', ')}
                  </td>
                  <td className="py-3.5 px-4 text-[var(--text-main)]">{project.outcomeMetric}</td>
                  <td className="py-3.5 px-4 text-right text-[var(--accent)] font-semibold">
                    Open →
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredProjects.length === 0 && (
        <div className="py-16 text-center font-mono text-xs text-[var(--text-muted)]">
          No projects matched &ldquo;{searchQuery}&rdquo;.
        </div>
      )}
    </div>
  );
};
