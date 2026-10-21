import React from 'react';
import {
  Moon,
  Sun,
  Droplets,
  Palette,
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
    const order: ThemeMode[] = ['liquid', 'dark', 'paper', 'custom'];
    const currentIndex = order.indexOf(theme);
    const next = order[(currentIndex + 1) % order.length];
    onThemeChange(next);
  };

  const themeLabel =
    theme === 'liquid'
      ? 'Liquid Glass'
      : theme === 'paper'
      ? 'Light'
      : theme === 'custom'
      ? cmsData.customTheme?.name || 'Custom'
      : 'Dark';

  const navItems = [
    { id: 'home', label: 'Overview' },
    { id: 'work', label: 'Projects' },
    { id: 'resume', label: 'Resume' },
    { id: 'about', label: 'About' },
    { id: 'labs', label: 'Labs' },
    { id: 'notes', label: 'Writing' },
    { id: 'contact', label: 'Contact' }
  ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-[var(--border-color)] transition-colors">
      <div className="max-w-6xl mx-auto h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            soundManager.playTick();
            onRouteChange('home');
          }}
          className="font-display font-bold text-base sm:text-lg tracking-tight text-[var(--text-main)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
        >
          {cmsData.owner.name}
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-6 text-xs sm:text-sm font-medium text-[var(--text-muted)]"
          aria-label="Primary Portfolio Navigation"
        >
          {navItems.map(item => {
            const active =
              currentRoute === item.id ||
              (item.id === 'work' && currentRoute === 'dossier');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  onRouteChange(item.id);
                }}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  active
                    ? 'text-[var(--text-main)] font-semibold border-[var(--accent)]'
                    : 'border-transparent hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isAdminUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundManager.playTick();
                onRouteChange('admin');
              }}
              className={`icon-btn-fluid p-2 sm:p-2.5 rounded-xl border transition-all ${
                currentRoute === 'admin'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                  : 'glass-card text-[var(--accent)] border-[var(--accent)]/50'
              }`}
              title="Owner Studio"
              aria-label="Owner Studio"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}

          {/* Terminal Icon Trigger (`) */}
          <button
            type="button"
            onClick={() => {
              soundManager.playTick();
              onOpenTerminal();
            }}
            className="icon-btn-fluid group p-2 sm:p-2.5 rounded-xl glass-card text-[var(--text-main)] hover:text-[var(--accent)]"
            title="Interactive Terminal (`)"
            aria-label="Open Interactive Terminal"
          >
            <TerminalIcon className="w-4 h-4 text-[var(--accent)] transition-transform duration-200 group-hover:scale-105" />
          </button>

          {/* Command Palette Icon Trigger */}
          <button
            type="button"
            onClick={() => {
              soundManager.playTick();
              onOpenCommandPalette();
            }}
            className="icon-btn-fluid group p-2 sm:p-2.5 rounded-xl glass-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
            title="Quick Search (Ctrl+K)"
            aria-label="Open Command Palette"
          >
            <Search className="w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
          </button>

          {/* Fluid Theme Switcher (Liquid Glass, Dark, Light, Custom) */}
          <button
            type="button"
            onClick={cycleTheme}
            className="icon-btn-fluid group px-2.5 py-2 rounded-xl glass-card text-[var(--text-main)] flex items-center gap-1.5"
            title={`Theme: ${themeLabel} (Click to switch)`}
            aria-label={`Switch theme, current is ${themeLabel}`}
          >
            <div className="relative w-4 h-4 flex items-center justify-center">
              {theme === 'liquid' && <Droplets className="w-4 h-4 text-[var(--cyan)]" />}
              {theme === 'dark' && <Moon className="w-4 h-4 text-[var(--accent)]" />}
              {theme === 'paper' && <Sun className="w-4 h-4 text-[var(--amber)]" />}
              {theme === 'custom' && <Palette className="w-4 h-4 text-[var(--accent)]" />}
            </div>
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-main)] whitespace-nowrap">
              {themeLabel}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Bar (Wraps cleanly — no trackpad swipe required) */}
      <nav
        className="lg:hidden border-t border-[var(--border-color)] px-3 py-2 flex flex-wrap items-center justify-center sm:justify-start gap-1.5"
        aria-label="Mobile Navigation"
      >
        {navItems.map(item => {
          const active =
            currentRoute === item.id ||
            (item.id === 'work' && currentRoute === 'dossier');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundManager.playTick();
                onRouteChange(item.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
