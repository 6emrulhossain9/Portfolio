import React, { useState } from 'react';
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  Share2,
  Check,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { NotePost } from '../../types';
import { soundManager } from '../../lib/sound';

export const NotesView: React.FC = () => {
  const { cmsData } = usePortfolio();
  const { notes, owner } = cmsData;
  const [selectedNote, setSelectedNote] = useState<NotePost | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = () => {
    soundManager.playTick();
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-5xl mx-auto">
      {selectedNote ? (
        <article className="space-y-8">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <button
              onClick={() => {
                soundManager.playTick();
                setSelectedNote(null);
              }}
              className="inline-flex items-center gap-2 text-xs font-mono text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Writeups</span>
            </button>

            {selectedNote.externalUrl && (
              <a
                href={selectedNote.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-mono text-[var(--accent)] hover:border-[var(--accent)]"
              >
                <span>View Original on Medium / YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <header className="border-b border-[var(--border-color)] pb-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--text-muted)] mb-3">
              <span className="inline-flex items-center gap-1.5 text-[var(--accent)] font-semibold">
                <Calendar className="w-3.5 h-3.5" />
                {selectedNote.date}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {selectedNote.readingTime}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--text-main)] leading-tight">
              {selectedNote.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              {selectedNote.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded text-xs font-mono bg-[var(--bg-surface)] text-[var(--cyan)] border border-[var(--border-color)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </header>

          <div className="space-y-8">
            <p className="text-base sm:text-lg text-[var(--text-main)] border-l-2 border-[var(--accent)] pl-4 py-1">
              {selectedNote.summary}
            </p>

            {selectedNote.sections.map((section, idx) => (
              <section
                key={idx}
                className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2.5"
              >
                <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--text-main)]">
                  {section.heading}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-6 border-t border-[var(--border-color)] flex items-center justify-between font-mono text-xs">
            <button
              onClick={() => {
                soundManager.playTick();
                setSelectedNote(null);
              }}
              className="text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Writeups</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-color)] hover:border-[var(--accent)] inline-flex items-center gap-1.5"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copiedLink ? 'Link Copied' : 'Share Writeup'}</span>
            </button>
          </div>
        </article>
      ) : (
        <div>
          <div className="border-b border-[var(--border-color)] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-2">
                WRITING, MEDIUM &amp; YOUTUBE // @{owner.handle}
              </span>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-main)]">
                Technical Writeups &amp; Video Tutorials
              </h1>
              <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
                Walkthroughs on TryHackMe SQL Injection exploitation, Cisco Packet Tracer network
                topologies, AWS IAM security, and DevSecOps automation.
              </p>
            </div>

            <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
              <a
                href={owner.mediumUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] inline-flex items-center gap-1.5"
              >
                <span>Medium</span>
                <ExternalLink className="w-3 h-3 text-[var(--accent)]" />
              </a>
              <a
                href={owner.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] inline-flex items-center gap-1.5"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3 h-3 text-[var(--cyan)]" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            {notes.map(note => (
              <div
                key={note.id}
                onClick={() => {
                  soundManager.playTick();
                  setSelectedNote(note);
                }}
                tabIndex={0}
                role="button"
                onKeyDown={e => e.key === 'Enter' && setSelectedNote(note)}
                className="group cursor-pointer p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] mb-2">
                    <span className="text-[var(--accent)] font-semibold">{note.date}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {note.readingTime}
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-xl text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                    {note.title}
                  </h2>

                  <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {note.summary}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-mono">
                  <div className="flex flex-wrap gap-2">
                    {note.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[11px] text-[var(--cyan)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[var(--accent)] font-semibold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Read Writeup</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
