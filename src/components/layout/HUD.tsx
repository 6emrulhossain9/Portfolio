import React from 'react';
import {
  Moon,
  Sun,
  Contrast,
  Terminal as TerminalIcon,
  Search,
  Lock
} from 'lucide-react';
import { ThemeMode } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

interface HUDProps {
  currentRoute: string;
  onRouteChange: (route: string) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onOpenTerminal: () => void;
  onOpenCommandPalette: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  currentRoute,
  onRouteChange,
  theme,
  onThemeChange,
  onOpenTerminal,
  onOpenCommandPalette
}) => {
  const { cmsData, isAdminUnlocked } = usePortfolio();

  const cycleTheme = () => {
    soundManager.playTick();
    const order: ThemeMode[] = ['dark', 'paper', 'hc'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    onThemeChange(next);
  };

  const navItems = [
    { id: 'home', label: 'Overview' },
    { id: 'work', label: 'Projects' },
    { id: 'about', label: 'About' },
    { id: 'labs', label: 'Labs' },
    { id: 'notes', label: 'Writing' },
    { id: 'contact', label: 'Contact & Feedback' }
  ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-[var(--border-color)] transition-colors">
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Left: Person Identity & Avatar */}
        <button
          onClick={() => {
            soundManager.playTick();
            onRouteChange('home');
          }}
          className="flex items-center gap-3 text-left group shrink-0"
        >
          <img
            src={cmsData.owner.avatarUrl}
            alt={cmsData.owner.name}
            className="w-9 h-9 rounded-xl object-cover border border-[var(--border-strong)] group-hover:border-[var(--accent)] transition-all duration-300 group-hover:scale-105"
          />
          <div>
            <div className="font-display font-bold text-sm text-[var(--text-main)] leading-tight">
              {cmsData.owner.name}
            </div>
            <div className="font-mono text-[11px] text-[var(--text-muted)] leading-tight">
              @{cmsData.owner.handle}
            </div>
          </div>
        </button>

        {/* Center: Clean Minimal Navigation */}
        <nav
          className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-page)]/50 border border-[var(--border-color)]"
          aria-label="Primary Portfolio Navigation"
        >
          {navItems.map(item => {
            const active =
              currentRoute === item.id ||
              (item.id === 'work' && currentRoute === 'dossier');
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundManager.playTick();
                  onRouteChange(item.id);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  active
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent)] font-semibold shadow-sm border border-[var(--border-strong)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Clean Animated Icon Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdminUnlocked && (
            <button
              onClick={() => {
                soundManager.playTick();
                onRouteChange('admin');
              }}
              className={`icon-btn-fluid p-2.5 rounded-xl border transition-all ${
                currentRoute === 'admin'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                  : 'glass-card text-[var(--accent)] border-[var(--accent)]/50'
              }`}
              title="Owner Dashboard"
              aria-label="Owner Dashboard"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}

          {/* Terminal Icon Trigger (`) */}
          <button
            onClick={() => {
              soundManager.playTick();
              onOpenTerminal();
            }}
            className="icon-btn-fluid group p-2.5 rounded-xl glass-card text-[var(--text-main)] hover:text-[var(--accent)]"
            title="Interactive Terminal (`)"
            aria-label="Open Interactive Terminal"
          >
            <TerminalIcon className="w-4 h-4 text-[var(--accent)] transition-transform duration-300 group-hover:scale-110" />
          </button>

          {/* Command Palette Icon Trigger */}
          <button
            onClick={() => {
              soundManager.playTick();
              onOpenCommandPalette();
            }}
            className="icon-btn-fluid group p-2.5 rounded-xl glass-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
            title="Quick Search (Ctrl+K)"
            aria-label="Open Command Palette"
          >
            <Search className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
          </button>

          {/* Fluid Animated Theme Icon Switcher */}
          <button
            onClick={cycleTheme}
            className="icon-btn-fluid group p-2.5 rounded-xl glass-card text-[var(--text-main)]"
            title={`Switch Theme (${theme === 'paper' ? 'Light' : theme === 'hc' ? 'High Contrast' : 'Dark'})`}
            aria-label="Toggle color theme"
          >
            <div className="relative w-4 h-4 flex items-center justify-center transition-transform duration-500 group-hover:rotate-45">
              {theme === 'dark' && <Moon className="w-4 h-4 text-[var(--cyan)]" />}
              {theme === 'paper' && <Sun className="w-4 h-4 text-[var(--amber)]" />}
              {theme === 'hc' && <Contrast className="w-4 h-4 text-[var(--accent)]" />}
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <div className="md:hidden border-t border-[var(--border-color)] px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {navItems.map(item => {
          const active =
            currentRoute === item.id ||
            (item.id === 'work' && currentRoute === 'dossier');
          return (
            <button
              key={item.id}
              onClick={() => {
                soundManager.playTick();
                onRouteChange(item.id);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
