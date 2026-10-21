import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, RotateCcw } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';
import { synthesizeIntelligentFolioReply } from '../../lib/folioEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface FolioAIWidgetProps {
  onNavigateRoute?: (route: string) => void;
}

export const FolioAIWidget: React.FC<FolioAIWidgetProps> = () => {
  const { cmsData } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);
  const [isBubbleDismissed, setIsBubbleDismissed] = useState(false);

  // Typewriter state for hovering ambient corner bubble
  const bubbles =
    cmsData.folioTraining.greetingBubbles.length > 0
      ? cmsData.folioTraining.greetingBubbles
      : [`Ask folio anything about ${cmsData.owner.name}.`];

  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [typedBubble, setTypedBubble] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm folio, ${cmsData.owner.name}'s portfolio assistant. Ask me about any security project, skill, CV/Resume detail, or research contribution.`
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep welcome message synced if owner name is updated in Admin Panel
  useEffect(() => {
    setMessages(prev =>
      prev.map(m =>
        m.id === 'welcome'
          ? {
              ...m,
              text: `Hi! I'm folio, ${cmsData.owner.name}'s portfolio assistant. Ask me about any security project, skill, CV/Resume detail, or research contribution.`
            }
          : m
      )
    );
  }, [cmsData.owner.name]);

  // Ambient typewriter effect when widget is closed
  useEffect(() => {
    if (isOpen || isBubbleDismissed) return;

    const currentFullText = bubbles[bubbleIndex % bubbles.length] || '';
    const typingSpeed = isDeleting ? 22 : 42;

    const timer = setTimeout(() => {
      if (!isDeleting && typedBubble.length < currentFullText.length) {
        setTypedBubble(currentFullText.slice(0, typedBubble.length + 1));
      } else if (!isDeleting && typedBubble.length === currentFullText.length) {
        setTimeout(() => setIsDeleting(true), 2400);
      } else if (isDeleting && typedBubble.length > 0) {
        setTypedBubble(currentFullText.slice(0, typedBubble.length - 1));
      } else if (isDeleting && typedBubble.length === 0) {
        setIsDeleting(false);
        setBubbleIndex(prev => (prev + 1) % bubbles.length);
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [typedBubble, isDeleting, bubbleIndex, bubbles, isOpen, isBubbleDismissed]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isThinking]);

  const askFolio = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isThinking) return;

    soundManager.playTick();
    const historyTurns = messages.slice(-6).map(m => ({ role: m.role, text: m.text }));
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const response = await fetch('/api/folio/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: historyTurns,
          context: {
            owner: cmsData.owner,
            resume: cmsData.resume,
            projects: cmsData.projects,
            skills: cmsData.skills,
            notes: cmsData.notes,
            zooniverseProjects: cmsData.zooniverseProjects,
            folioTraining: cmsData.folioTraining
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text:
              data.reply ||
              synthesizeIntelligentFolioReply(trimmed, cmsData, historyTurns)
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: synthesizeIntelligentFolioReply(trimmed, cmsData, historyTurns)
          }
        ]);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: synthesizeIntelligentFolioReply(trimmed, cmsData, historyTurns)
        }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askFolio(input);
  };

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end print:hidden">
      {/* Expanded Glassmorphic Chat Interface */}
      {isOpen && (
        <div
          className="mb-3 w-[calc(100vw-1.5rem)] sm:w-[400px] rounded-2xl glass-panel border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] sm:max-h-[560px]"
          role="dialog"
          aria-label="folio AI Assistant"
        >
          {/* Clean Studio Header */}
          <div className="px-4 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/80 backdrop-blur-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--accent)]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-sm text-[var(--text-main)] tracking-tight">
                    folio
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    @{cmsData.owner.handle}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-dim)] leading-none mt-0.5">
                  Personal portfolio intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  setMessages([
                    {
                      id: 'welcome',
                      role: 'assistant',
                      text: `Hi! I'm folio, ${cmsData.owner.name}'s portfolio assistant. Ask me about any security project, skill, CV/Resume detail, or research contribution.`
                    }
                  ]);
                }}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  setIsOpen(false);
                }}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
                title="Minimize folio"
                aria-label="Minimize folio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="p-4 overflow-y-auto flex-1 space-y-3 min-h-[220px] max-h-[320px]">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-medium rounded-br-sm'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-main)] border border-[var(--border-color)] rounded-bl-sm'
                  }`}
                >
                  {msg.text.replace(/\*\*(.*?)\*\*/g, '$1')}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] font-mono text-[11px] text-[var(--text-muted)]">
                  Synthesizing response...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Starter Prompt Chips (Wraps cleanly so mouse & touch users never need horizontal swiping) */}
          <div className="px-3.5 py-2.5 border-t border-[var(--border-color)] bg-[var(--bg-page)]/40 flex flex-wrap items-center gap-1.5">
            {cmsData.folioTraining.starterPrompts.map(prompt => (
              <button
                key={prompt}
                type="button"
                onClick={() => askFolio(prompt)}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] hover:border-[var(--accent)] font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-[var(--border-color)] bg-[var(--bg-surface)]/90 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={`Ask folio about ${cmsData.owner.name.split(' ')[1] || cmsData.owner.name}...`}
              className="flex-1 bg-[var(--bg-page)]/80 border border-[var(--border-color)] focus:border-[var(--accent)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-dim)] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="p-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] disabled:opacity-40 hover:opacity-90 transition-all shrink-0"
              aria-label="Send question to folio"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Hovering Corner Launcher + Typewriter Insight Bubble */}
      <div className="flex items-center gap-2.5">
        {!isOpen && !isBubbleDismissed && (
          <div
            onClick={() => {
              soundManager.playTick();
              setIsOpen(true);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen(true);
              }
            }}
            className="group cursor-pointer hidden sm:flex items-center gap-2.5 pl-3.5 pr-2.5 py-2 rounded-2xl glass-panel border border-[var(--border-color)] hover:border-[var(--border-strong)] shadow-lg transition-all max-w-[310px]"
          >
            <span className="font-mono text-xs text-[var(--text-main)] truncate">
              {typedBubble}
              <span className="inline-block w-1 h-3.5 ml-0.5 align-middle bg-[var(--accent)]" />
            </span>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setIsBubbleDismissed(true);
              }}
              className="p-1 rounded text-[var(--text-dim)] hover:text-[var(--text-main)]"
              title="Hide bubble"
              aria-label="Hide folio greeting bubble"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            soundManager.playTick();
            setIsOpen(prev => !prev);
          }}
          className="group relative flex items-center gap-2 px-4 py-3 rounded-2xl glass-panel border border-[var(--border-strong)] hover:border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-main)] shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
          aria-label="Toggle folio AI assistant"
          title={`Ask folio AI about ${cmsData.owner.name}`}
        >
          <Sparkles className="w-4 h-4 text-[var(--accent)] transition-transform duration-300 group-hover:scale-110" />
          <span className="font-display font-bold text-xs tracking-wide">folio</span>
        </button>
      </div>
    </div>
  );
};
