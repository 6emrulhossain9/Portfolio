import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, X, CornerDownLeft } from 'lucide-react';
import { executeCommand } from '../../lib/terminal';
import { ThemeMode } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onThemeChange: (theme: ThemeMode) => void;
  onNavigateContact: () => void;
  onOpenAdmin: () => void;
}

interface HistoryEntry {
  command: string;
  type: 'output' | 'error' | 'success' | 'info';
  lines: string[];
}

export const TerminalModal: React.FC<TerminalModalProps> = ({
  isOpen,
  onClose,
  onThemeChange,
  onNavigateContact,
  onOpenAdmin
}) => {
  const { cmsData, setIsAdminUnlocked } = usePortfolio();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      command: 'banner',
      type: 'info',
      lines: [
        'EMRUL HOSSAIN (@6emrulhossain9) — INTERACTIVE SHELL',
        'Type "help" to list commands, "whoami" for identity, or "socials" for verified links.'
      ]
    }
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  if (!isOpen) return null;

  const runCmd = (cmdStr: string) => {
    soundManager.playTick();
    const res = executeCommand(cmdStr, cmsData.adminPasscode);

    if (res.action === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    if (res.action === 'close') {
      setInput('');
      onClose();
      return;
    }

    if (res.action === 'theme' && res.payload) {
      onThemeChange(res.payload as ThemeMode);
    }

    if (res.action === 'hire') {
      setTimeout(() => {
        onClose();
        onNavigateContact();
      }, 500);
    }

    if (res.action === 'admin') {
      setIsAdminUnlocked(true);
      setInput('');
      setTimeout(() => {
        onClose();
        onOpenAdmin();
      }, 300);
      return;
    }

    setHistory(prev => [
      ...prev,
      {
        command: cmdStr,
        type: res.type,
        lines: res.lines
      }
    ]);
    setInput('');
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCmd(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Interactive Terminal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#090D16]/95 text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[80vh] backdrop-blur-xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Terminal Header Bar */}
        <div className="px-4 py-3 bg-[#0F172A]/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TerminalIcon className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs text-slate-200 font-medium">
              6emrulhossain9@portfolio:~
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-slate-400 hidden sm:inline">
              ESC to close
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
              aria-label="Close Terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Command Pills (Zero mention of admin) */}
        <div className="px-4 py-2 bg-[#0B101B]/90 border-b border-slate-800/80 flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[11px] text-slate-400 mr-1">Quick run:</span>
          {['help', 'whoami', 'socials', 'ls work', 'sudo hire-me'].map(q => (
            <button
              key={q}
              type="button"
              onClick={() => runCmd(q)}
              className="px-2.5 py-0.5 rounded-md font-mono text-[11px] transition-colors border border-slate-700/80 bg-slate-800/60 text-slate-300 hover:text-white hover:border-emerald-500/50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Output Buffer */}
        <div
          className="p-5 font-mono text-xs md:text-sm overflow-y-auto flex-1 space-y-4 min-h-[260px]"
          onClick={() => inputRef.current?.focus()}
        >
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              {item.command !== 'banner' && (
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-emerald-400 font-semibold">emrul@dhaka:~$</span>
                  <span className="text-slate-100">{item.command}</span>
                </div>
              )}
              <div
                className={`space-y-1 pl-2.5 border-l-2 ${
                  item.type === 'error'
                    ? 'border-rose-500 text-rose-400'
                    : item.type === 'success'
                    ? 'border-emerald-400 text-emerald-300'
                    : item.type === 'info'
                    ? 'border-sky-400 text-sky-300'
                    : 'border-slate-700 text-slate-300'
                }`}
              >
                {item.lines.map((line, lIdx) => (
                  <div key={lIdx} className="leading-relaxed whitespace-pre-wrap break-words">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleCommandSubmit}
          className="px-4 py-3 bg-[#0F172A]/90 border-t border-slate-800 flex items-center gap-2"
        >
          <span className="font-mono text-xs md:text-sm text-emerald-400 font-semibold shrink-0">
            emrul@dhaka:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type a command (help, whoami, socials)..."
            className="w-full bg-transparent font-mono text-xs md:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            aria-label="Terminal Command Input"
          />
          <button
            type="submit"
            className="p-1.5 text-slate-400 hover:text-emerald-400 transition-colors"
            title="Execute Command"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
