import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Terminal,
  Moon,
  Sun,
  Palette,
  Droplets,
  ShieldCheck,
  FileText,
  Layers,
  Mail,
  Home,
  User,
  Cpu,
  Download,
  X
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
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const actions = [
    { id: 'nav-home', label: 'Go to Overview (Home)', icon: Home, run: () => onRouteChange('home') },
    { id: 'nav-work', label: 'Go to Case Studies & Projects', icon: Layers, run: () => onRouteChange('work') },
    { id: 'nav-resume', label: 'View & Download Resume / CV', icon: Download, run: () => onRouteChange('resume') },
    { id: 'nav-about', label: 'Go to About, Experience & Skills', icon: User, run: () => onRouteChange('about') },
    { id: 'nav-labs', label: 'Go to IAM Policy Analyzer & Zooniverse Labs', icon: Cpu, run: () => onRouteChange('labs') },
    { id: 'nav-notes', label: 'Go to Writeups, Medium & YouTube', icon: FileText, run: () => onRouteChange('notes') },
    { id: 'nav-contact', label: 'Go to Contact & Feedback', icon: Mail, run: () => onRouteChange('contact') },
    { id: 'act-terminal', label: 'Open Interactive Terminal (`)', icon: Terminal, run: onOpenTerminal },
    { id: 'act-theme-liquid', label: 'Switch Theme: Apple Liquid Glass', icon: Droplets, run: () => onThemeChange('liquid') },
    { id: 'act-theme-dark', label: 'Switch Theme: Obsidian Dark', icon: Moon, run: () => onThemeChange('dark') },
    { id: 'act-theme-paper', label: 'Switch Theme: Daylight Paper (Light)', icon: Sun, run: () => onThemeChange('paper') },
    { id: 'act-theme-custom', label: 'Switch Theme: Custom Studio Theme', icon: Palette, run: () => onThemeChange('custom') },
    { id: 'nav-security', label: 'View Security Posture & security.txt', icon: ShieldCheck, run: () => onRouteChange('security') }
  ];

  const filtered = actions.filter(a => a.label.toLowerCase().includes(query.toLowerCase()));

  const handleRun = (fn: () => void) => {
    soundManager.playTick();
    fn();
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex(prev => (prev + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex(prev => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      handleRun(filtered[selectedIndex].run);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl glass-panel text-[var(--text-main)] shadow-2xl overflow-hidden font-mono text-xs"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-3.5 border-b border-[var(--border-color)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search pages, Resume/CV, themes, or tools..."
            className="flex-1 bg-transparent text-[var(--text-main)] focus:outline-none placeholder:text-[var(--text-dim)]"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)]"
            aria-label="Close Command Palette"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.map((action, idx) => {
            const Icon = action.icon;
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={action.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => handleRun(action.run)}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between group transition-colors ${
                  isSelected
                    ? 'bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)]'
                    : 'hover:bg-[var(--bg-surface-elevated)]/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-[var(--cyan)] group-hover:text-[var(--accent)] shrink-0" />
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
