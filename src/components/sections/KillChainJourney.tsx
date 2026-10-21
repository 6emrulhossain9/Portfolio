import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface KillChainJourneyProps {
  onSelectProject: (slug: string) => void;
  onNavigateNotes: () => void;
}

export const KillChainJourney: React.FC<KillChainJourneyProps> = ({
  onNavigateNotes
}) => {
  const { cmsData } = usePortfolio();
  const recentNotes = cmsData.notes.slice(0, 3);

  return (
    <section className="py-10 md:py-14 px-6 md:px-12 max-w-6xl mx-auto">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--cyan)] block mb-1">
            WRITING &amp; TUTORIALS
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-main)]">
            Recent Notes
          </h2>
        </div>

        <button
          onClick={() => {
            soundManager.playTick();
            onNavigateNotes();
          }}
          className="font-mono text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1"
        >
          <span>All Writing ({cmsData.notes.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {recentNotes.map(note => (
          <div
            key={note.id}
            onClick={() => {
              soundManager.playTick();
              onNavigateNotes();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter') onNavigateNotes();
            }}
            className="group cursor-pointer p-5 rounded-2xl glass-card flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-[11px] text-[var(--text-dim)] mb-2">
                {note.date} · {note.readingTime}
              </div>
              <h3 className="font-display font-bold text-base text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                {note.title}
              </h3>
              <p className="mt-1.5 text-xs text-[var(--text-muted)] line-clamp-2">
                {note.summary}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-between font-mono text-xs text-[var(--cyan)]">
              <span>{note.tags[0] || 'Security'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
