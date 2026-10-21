import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Terminal,
  Moon,
  Sun,
  Contrast,
  ShieldCheck,
  FileText,
  Layers,
  Mail,
  Home,
  User,
  Cpu
} from 'lucide-react';
import { soundManager } from '../../lib/sound';
import { ThemeMode } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onRouteChange: (route: string) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onOpenTerminal: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onRouteChange,
  onThemeChange,
  onOpenTerminal
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const actions = [
    { id: 'nav-home', label: 'Go to Overview (Home)', icon: Home, run: () => onRouteChange('home') },
    { id: 'nav-work', label: 'Go to Case Studies & Projects', icon: Layers, run: () => onRouteChange('work') },
    { id: 'nav-about', label: 'Go to About, Experience & Skills', icon: User, run: () => onRouteChange('about') },
    { id: 'nav-labs', label: 'Go to IAM Policy Analyzer & Zooniverse Labs', icon: Cpu, run: () => onRouteChange('labs') },
    { id: 'nav-notes', label: 'Go to Writeups, Medium & YouTube', icon: FileText, run: () => onRouteChange('notes') },
    { id: 'nav-contact', label: 'Go to Contact & Collaboration', icon: Mail, run: () => onRouteChange('contact') },
    { id: 'act-terminal', label: 'Open Interactive Terminal (`)', icon: Terminal, run: onOpenTerminal },
    { id: 'act-theme-dark', label: 'Switch Theme: Dark Mode', icon: Moon, run: () => onThemeChange('dark') },
    { id: 'act-theme-paper', label: 'Switch Theme: Light (Paper) Mode', icon: Sun, run: () => onThemeChange('paper') },
    { id: 'act-theme-hc', label: 'Switch Theme: High Contrast Mode', icon: Contrast, run: () => onThemeChange('hc') },
    { id: 'nav-security', label: 'View Security Posture & security.txt', icon: ShieldCheck, run: () => onRouteChange('security') }
  ];

  const filtered = actions.filter(a => a.label.toLowerCase().includes(query.toLowerCase()));

  const handleRun = (fn: () => void) => {
    soundManager.playTick();
    fn();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-main)] shadow-2xl overflow-hidden font-mono text-xs"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-3.5 border-b border-[var(--border-color)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--accent)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, themes, or tools..."
            className="flex-1 bg-transparent text-[var(--text-main)] focus:outline-none placeholder:text-[var(--text-dim)]"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-page)] text-[10px] text-[var(--text-muted)] border border-[var(--border-color)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[var(--border-color)]">
          {filtered.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleRun(action.run)}
                className="w-full text-left p-3 rounded-lg hover:bg-[var(--bg-surface-elevated)] flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-[var(--cyan)] group-hover:text-[var(--accent)]" />
                  <span className="font-semibold text-[var(--text-main)]">{action.label}</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] uppercase">Select ↵</span>
              </button>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-6 text-center text-[var(--text-muted)]">
              No command matches &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
