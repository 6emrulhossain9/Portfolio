import React, { useState, useEffect } from 'react';
import { ThemeMode, CustomThemeConfig } from './types';
import { soundManager } from './lib/sound';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { HUD } from './components/layout/HUD';
import { Footer } from './components/layout/Footer';
import { FluidCursorBackground } from './components/layout/FluidCursorBackground';
import { FolioAIWidget } from './components/layout/FolioAIWidget';
import { HeroSection } from './components/sections/HeroSection';
import { KillChainJourney } from './components/sections/KillChainJourney';
import { FeaturedWork } from './components/sections/FeaturedWork';
import { WorkIndexView } from './components/views/WorkIndexView';
import { CaseStudyDossierView } from './components/views/CaseStudyDossierView';
import { AboutView } from './components/views/AboutView';
import { ResumeView } from './components/views/ResumeView';
import { LabsView } from './components/views/LabsView';
import { NotesView } from './components/views/NotesView';
import { ContactView } from './components/views/ContactView';
import { TerminalModal } from './components/views/TerminalModal';
import { CommandPalette } from './components/layout/CommandPalette';
import { SecurityPostureView } from './components/views/SecurityPostureView';
import { AdminDashboardView } from './components/views/AdminDashboardView';

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#111827').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getContrastText(hex: string): string {
  const clean = (hex || '#10B981').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#041E16' : '#FFFFFF';
}

const CUSTOM_CSS_VARS = [
  '--bg-page',
  '--bg-surface',
  '--bg-surface-solid',
  '--bg-surface-elevated',
  '--text-main',
  '--text-muted',
  '--text-dim',
  '--accent',
  '--accent-fg',
  '--signal',
  '--cyan',
  '--border-color',
  '--border-strong',
  '--glass-bg',
  '--glass-border',
  '--glass-blur',
  '--glass-saturate',
  '--card-radius'
];

function applyCustomThemeVariables(root: HTMLElement, cfg: CustomThemeConfig) {
  const isLight = getContrastText(cfg.bgPage) === '#041E16';
  const borderBase = isLight ? '#0F172A' : '#FFFFFF';
  const alpha = Math.max(0.05, Math.min(0.6, cfg.borderAlpha ?? 0.16));
  const surfaceAlpha = Math.max(0.05, Math.min(0.98, cfg.surfaceOpacity ?? 0.72));

  root.style.setProperty('--bg-page', cfg.bgPage);
  root.style.setProperty('--bg-surface', hexToRgba(cfg.bgSurface, surfaceAlpha));
  root.style.setProperty('--bg-surface-solid', cfg.bgSurface);
  root.style.setProperty(
    '--bg-surface-elevated',
    hexToRgba(cfg.bgElevated, Math.min(0.98, surfaceAlpha + 0.12))
  );
  root.style.setProperty('--text-main', cfg.textMain);
  root.style.setProperty('--text-muted', cfg.textMuted);
  root.style.setProperty('--text-dim', hexToRgba(cfg.textMuted, 0.78));
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--accent-fg', getContrastText(cfg.accent));
  root.style.setProperty('--signal', cfg.accent);
  root.style.setProperty('--cyan', cfg.accentSecondary);
  root.style.setProperty('--border-color', hexToRgba(borderBase, alpha));
  root.style.setProperty('--border-strong', hexToRgba(borderBase, Math.min(0.85, alpha * 1.85)));
  root.style.setProperty(
    '--glass-bg',
    hexToRgba(cfg.bgSurface, Math.min(0.95, surfaceAlpha + 0.06))
  );
  root.style.setProperty('--glass-border', hexToRgba(borderBase, Math.min(0.7, alpha * 1.35)));
  root.style.setProperty('--glass-blur', `${cfg.glassBlurPx ?? 28}px`);
  root.style.setProperty('--glass-saturate', `${cfg.glassSaturation ?? 185}%`);
  root.style.setProperty('--card-radius', `${cfg.cardRadiusPx ?? 20}px`);
}

function clearCustomThemeVariables(root: HTMLElement) {
  for (const prop of CUSTOM_CSS_VARS) {
    root.style.removeProperty(prop);
  }
}

function PortfolioAppShell() {
  const { cmsData } = usePortfolio();
  const [currentRoute, setCurrentRoute] = useState<string>('home');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('control_plane_theme') as ThemeMode;
        if (
          stored === 'liquid' ||
          stored === 'dark' ||
          stored === 'paper' ||
          stored === 'custom'
        ) {
          return stored;
        }
      } catch {}
    }
    return cmsData.defaultTheme || 'liquid';
  });

  const [isTerminalOpen, setIsTerminalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Sync theme if owner updates defaultTheme in Admin Panel
  useEffect(() => {
    if (cmsData.defaultTheme) {
      setTheme(cmsData.defaultTheme);
    }
  }, [cmsData.defaultTheme]);

  // Apply Theme CSS class and optional Custom Theme Builder tokens to <html> element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-liquid', 'theme-dark', 'theme-paper', 'theme-custom');

    if (theme === 'custom') {
      const baseClass =
        cmsData.customTheme.basePreset === 'paper'
          ? 'theme-paper'
          : cmsData.customTheme.basePreset === 'dark'
          ? 'theme-dark'
          : 'theme-liquid';
      root.classList.add(baseClass, 'theme-custom');
      applyCustomThemeVariables(root, cmsData.customTheme);
    } else {
      clearCustomThemeVariables(root);
      if (theme === 'liquid') root.classList.add('theme-liquid');
      else if (theme === 'paper') root.classList.add('theme-paper');
      else root.classList.add('theme-dark');
    }

    try {
      localStorage.setItem('control_plane_theme', theme);
    } catch {}
  }, [theme, cmsData.customTheme]);

  // Dynamically sync document.title with CMS owner name & headline
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${cmsData.owner.name} (@${cmsData.owner.handle}) — ${cmsData.owner.headline}`;
    }
  }, [cmsData.owner.name, cmsData.owner.handle, cmsData.owner.headline]);

  // Global Keyboard Shortcuts (Backtick ` for terminal, Cmd+K / ? for command palette)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName);

      if ((e.key === '`' || e.key === '~') && !isInput) {
        e.preventDefault();
        soundManager.playTick();
        setIsTerminalOpen(prev => !prev);
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundManager.playTick();
        setIsCommandPaletteOpen(prev => !prev);
      } else if (e.key === '?' && !isInput) {
        e.preventDefault();
        soundManager.playTick();
        setIsCommandPaletteOpen(prev => !prev);
      }

      if (e.key === 'Escape') {
        if (isTerminalOpen) setIsTerminalOpen(false);
        if (isCommandPaletteOpen) setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTerminalOpen, isCommandPaletteOpen]);

  const handleRouteNavigation = (route: string) => {
    soundManager.playTick();
    setActiveProjectSlug(null);
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProject = (slug: string) => {
    soundManager.playTick();
    setActiveProjectSlug(slug);
    setCurrentRoute('dossier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedDossier =
    cmsData.projects.find(p => p.slug === activeProjectSlug) || cmsData.projects[0];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-main)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)] font-sans antialiased transition-colors relative overflow-x-hidden">
      {/* Interactive Fluid Cursor Background Animation */}
      <FluidCursorBackground theme={theme} customTheme={cmsData.customTheme} />

      {/* Top Glassmorphic Navigation Header */}
      <HUD
        currentRoute={currentRoute}
        onRouteChange={handleRouteNavigation}
        theme={theme}
        onThemeChange={setTheme}
        onOpenTerminal={() => setIsTerminalOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1 relative z-10">
        {currentRoute === 'home' && (
          <>
            <HeroSection
              onNavigateWork={() => handleRouteNavigation('work')}
              onNavigateAbout={() => handleRouteNavigation('about')}
              onNavigateResume={() => handleRouteNavigation('resume')}
              onNavigateContact={() => handleRouteNavigation('contact')}
              onOpenTerminal={() => setIsTerminalOpen(true)}
            />
            <FeaturedWork
              onSelectProject={handleSelectProject}
              onViewAllWork={() => handleRouteNavigation('work')}
            />
            <KillChainJourney
              onSelectProject={handleSelectProject}
              onNavigateNotes={() => handleRouteNavigation('notes')}
            />
          </>
        )}

        {currentRoute === 'work' && (
          <WorkIndexView
            onSelectProject={handleSelectProject}
            onBackToHome={() => handleRouteNavigation('home')}
          />
        )}

        {currentRoute === 'dossier' && selectedDossier && (
          <CaseStudyDossierView
            project={selectedDossier}
            onBackToIndex={() => handleRouteNavigation('work')}
            onSelectProject={handleSelectProject}
          />
        )}

        {currentRoute === 'about' && <AboutView />}

        {currentRoute === 'resume' && (
          <ResumeView
            onSelectProject={handleSelectProject}
            onNavigateContact={() => handleRouteNavigation('contact')}
          />
        )}

        {currentRoute === 'labs' && <LabsView />}

        {currentRoute === 'notes' && <NotesView />}

        {currentRoute === 'contact' && <ContactView />}

        {currentRoute === 'security' && <SecurityPostureView />}

        {currentRoute === 'admin' && (
          <AdminDashboardView
            onExitAdmin={() => handleRouteNavigation('home')}
            onPreviewProject={handleSelectProject}
            activeTheme={theme}
            onThemeChange={setTheme}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <Footer />

      {/* Hovering "folio" Personal AI Assistant */}
      <FolioAIWidget onNavigateRoute={handleRouteNavigation} />

      {/* Interactive Terminal Modal */}
      <TerminalModal
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
        onThemeChange={setTheme}
        onNavigateContact={() => handleRouteNavigation('contact')}
        onNavigateResume={() => handleRouteNavigation('resume')}
        onOpenAdmin={() => handleRouteNavigation('admin')}
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onRouteChange={handleRouteNavigation}
        onThemeChange={setTheme}
        onOpenTerminal={() => setIsTerminalOpen(true)}
      />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioAppShell />
    </PortfolioProvider>
  );
}
