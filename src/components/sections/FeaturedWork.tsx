import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface FeaturedWorkProps {
  onSelectProject: (slug: string) => void;
  onViewAllWork: () => void;
}

export const FeaturedWork: React.FC<FeaturedWorkProps> = ({
  onSelectProject,
  onViewAllWork
}) => {
  const { cmsData } = usePortfolio();
  const featured = cmsData.projects.slice(0, 4);

  return (
    <section className="py-10 md:py-14 px-6 md:px-12 max-w-6xl mx-auto">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-1">
            SELECTED WORK
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-main)]">
            Highlighted Projects
          </h2>
        </div>

        <button
          onClick={() => {
            soundManager.playTick();
            onViewAllWork();
          }}
          className="font-mono text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1"
        >
          <span>All Projects ({cmsData.projects.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {featured.map(project => (
          <article
            key={project.id}
            onClick={() => {
              soundManager.playTick();
              onSelectProject(project.slug);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProject(project.slug);
              }
            }}
            tabIndex={0}
            role="button"
            className="group cursor-pointer rounded-2xl glass-card p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-xs mb-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-surface-elevated)] text-[var(--cyan)] uppercase text-[11px]">
                  {project.domain}
                </span>
                <span className="text-[var(--text-dim)]">{project.year}</span>
              </div>

              <h3 className="font-display font-bold text-lg text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                {project.title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] line-clamp-2">
                {project.subtitle}
              </p>
            </div>

            <div className="mt-5 pt-3.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {project.tools.slice(0, 3).map(tool => (
                  <span
                    key={tool}
                    className="px-2 py-0.5 rounded-md bg-[var(--bg-page)]/60 font-mono text-[11px] text-[var(--text-muted)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
              <ArrowUpRight className="w-4 h-4 text-[var(--text-dim)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
