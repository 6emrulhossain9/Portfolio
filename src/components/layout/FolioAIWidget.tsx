import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  MessageSquare,
  ChevronRight,
  Bot
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';
import type { PortfolioCMSData } from '../../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface FolioAIWidgetProps {
  onNavigateRoute?: (route: string) => void;
}

function synthesizeLocalAnswer(question: string, cmsData: PortfolioCMSData): string {
  const q = question.toLowerCase();
  const { owner, projects, skills, notes, folioTraining } = cmsData;

  for (const item of folioTraining.knowledgeItems) {
    const keywords = item.topic
      .toLowerCase()
      .split(/\W+/)
      .filter(w => w.length > 2);
    if (q.includes(item.topic.toLowerCase()) || keywords.some(w => q.includes(w))) {
      return item.content;
    }
  }

  if (q.includes('who') || q.includes('emrul') || q.includes('about') || q.includes('introduce')) {
    return `${owner.name} (@${owner.handle}) is a Cybersecurity Practitioner and B.Sc. CSE student at Northern University Bangladesh in Dhaka. He ranks in the Top 6% globally on TryHackMe and focuses on AWS Cloud Security, Terraform IaC, and DevSecOps automation.`;
  }

  if (q.includes('project') || q.includes('work') || q.includes('case') || q.includes('built')) {
    const top = projects
      .slice(0, 3)
      .map(p => `• ${p.title} (${p.outcomeMetric})`)
      .join('\n');
    return `Here are Emrul's highlighted security projects:\n${top}\n\nOpen the Projects page to inspect full architecture & code.`;
  }

  if (q.includes('tryhackme') || q.includes('rank') || q.includes('ctf') || q.includes('hack')) {
    return `Emrul (@${owner.handle}) ranks in the Top 6% globally on TryHackMe, solving offensive and defensive labs in SQL injection, Linux privilege escalation, OWASP Top 10, and SIEM log triage.`;
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('aws') || q.includes('tool')) {
    const topSkills = skills
      .slice(0, 5)
      .map(s => s.area)
      .join(', ');
    return `Emrul's core technical stack includes: ${topSkills}.`;
  }

  if (q.includes('education') || q.includes('university') || q.includes('degree') || q.includes('study')) {
    const edu = owner.education[0];
    return edu
      ? `Emrul is studying ${edu.degree} at ${edu.institution} (${edu.period}).`
      : 'Emrul is studying B.Sc. in CSE at Northern University Bangladesh.';
  }

  if (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('reach')) {
    return `You can reach ${owner.name} at ${owner.emailScrambled}, connect on LinkedIn (@${owner.handle}), or drop a message or recommendation on the Contact & Feedback page.`;
  }

  if (q.includes('write') || q.includes('medium') || q.includes('youtube') || q.includes('blog')) {
    const topNotes = notes
      .slice(0, 2)
      .map(n => `"${n.title}"`)
      .join(' and ');
    return `Emrul publishes practical tutorials on YouTube and Medium (@${owner.handle}), including ${topNotes}.`;
  }

  return `${owner.name} (@${owner.handle}) is a Cybersecurity Practitioner (TryHackMe Top 6%) and CSE student in Dhaka specializing in AWS Cloud Security, DevSecOps CI/CD, and Web VAPT. Ask me about his projects, skills, TryHackMe labs, education, or how to get in touch!`;
}

export const FolioAIWidget: React.FC<FolioAIWidgetProps> = ({ onNavigateRoute }) => {
  const { cmsData } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);
  const [isBubbleDismissed, setIsBubbleDismissed] = useState(false);

  // Typewriter state for hovering ambient corner bubble
  const bubbles =
    cmsData.folioTraining.greetingBubbles.length > 0
      ? cmsData.folioTraining.greetingBubbles
      : ["Hi, I'm folio — ask me anything about Emrul."];

  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [typedBubble, setTypedBubble] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm **folio**, ${cmsData.owner.name}'s personal AI. Ask me anything about his background, security projects, TryHackMe rank, or skills.`
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
          history: messages.slice(-6).map(m => ({ role: m.role, text: m.text })),
          context: {
            owner: cmsData.owner,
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
            text: data.reply || synthesizeLocalAnswer(trimmed, cmsData)
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: synthesizeLocalAnswer(trimmed, cmsData)
          }
        ]);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: synthesizeLocalAnswer(trimmed, cmsData)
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
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Expanded Glassmorphic Chat Interface */}
      {isOpen && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] rounded-2xl glass-panel border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col max-h-[540px] animate-in fade-in slide-in-from-bottom-4 duration-200"
          role="dialog"
          aria-label="folio AI Assistant"
        >
          {/* Top Furbished Header */}
          <div className="px-4 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/80 backdrop-blur-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/25 via-sky-500/20 to-indigo-500/25 border border-[var(--accent)]/50 flex items-center justify-center text-[var(--accent)]">
                <Sparkles className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold text-sm text-[var(--text-main)] tracking-tight">
                    folio
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30">
                    AI
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[var(--text-muted)] leading-none mt-0.5">
                  Trained on @{cmsData.owner.handle}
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
                      id: 'welcome-reset',
                      role: 'assistant',
                      text: `Hi! I'm **folio**, ${cmsData.owner.name}'s personal AI. Ask me anything about his background, projects, or skills.`
                    }
                  ]);
                }}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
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
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-elevated)] transition-colors"
                title="Minimize folio"
                aria-label="Minimize folio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="p-4 overflow-y-auto flex-1 space-y-3 min-h-[250px] max-h-[330px]">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-medium rounded-br-sm'
                      : 'bg-[var(--bg-surface-elevated)]/90 text-[var(--text-main)] border border-[var(--border-color)] rounded-bl-sm'
                  }`}
                >
                  {msg.text.replace(/\*\*(.*?)\*\*/g, '$1')}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[var(--bg-surface-elevated)]/90 border border-[var(--border-color)] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--violet)] animate-bounce [animation-delay:300ms]" />
                  <span className="font-mono text-[11px] text-[var(--text-muted)] ml-1">
                    folio is thinking...
                  </span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Starter Prompt Chips */}
          <div className="px-3.5 py-2 border-t border-[var(--border-color)] bg-[var(--bg-page)]/50 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {cmsData.folioTraining.starterPrompts.map(prompt => (
              <button
                key={prompt}
                type="button"
                onClick={() => askFolio(prompt)}
                className="px-2.5 py-1 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] hover:border-[var(--accent)] font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] whitespace-nowrap transition-all shrink-0"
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
              placeholder={`Ask folio anything about ${cmsData.owner.name.split(' ')[1] || 'Emrul'}...`}
              className="flex-1 bg-[var(--bg-page)]/80 border border-[var(--border-color)] focus:border-[var(--accent)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-dim)] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="p-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] disabled:opacity-40 hover:opacity-90 transition-all shrink-0"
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
              if (e.key === 'Enter') setIsOpen(true);
            }}
            className="group cursor-pointer hidden sm:flex items-center gap-2.5 pl-3.5 pr-2.5 py-2 rounded-2xl glass-panel border border-[var(--border-strong)] hover:border-[var(--accent)] shadow-lg transition-all max-w-[310px]"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 animate-pulse" />
            <span className="font-mono text-xs text-[var(--text-main)] truncate">
              {typedBubble}
              <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[var(--accent)] animate-pulse" />
            </span>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setIsBubbleDismissed(true);
              }}
              className="p-0.5 rounded text-[var(--text-dim)] hover:text-[var(--text-main)]"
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
          className="group relative flex items-center gap-2 px-4 py-3 rounded-2xl glass-panel border border-[var(--accent)]/60 hover:border-[var(--accent)] bg-[var(--bg-surface)]/90 text-[var(--text-main)] shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
          aria-label="Toggle folio AI assistant"
          title="Ask folio AI about Md. Emrul Hossain"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
          </span>
          <Sparkles className="w-4 h-4 text-[var(--accent)] group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-display font-bold text-xs tracking-wide">folio</span>
        </button>
      </div>
    </div>
  );
};
