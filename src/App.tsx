import React, { useState, useEffect } from 'react';
import { ThemeMode } from './types';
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
import { LabsView } from './components/views/LabsView';
import { NotesView } from './components/views/NotesView';
import { ContactView } from './components/views/ContactView';
import { TerminalModal } from './components/views/TerminalModal';
import { CommandPalette } from './components/layout/CommandPalette';
import { SecurityPostureView } from './components/views/SecurityPostureView';
import { AdminDashboardView } from './components/views/AdminDashboardView';

function PortfolioAppShell() {
  const { cmsData } = usePortfolio();
  const [currentRoute, setCurrentRoute] = useState<string>('home');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('control_plane_theme') as ThemeMode;
        if (stored === 'dark' || stored === 'paper' || stored === 'hc') return stored;
      } catch {}
    }
    return 'dark';
  });

  const [isTerminalOpen, setIsTerminalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Apply Theme CSS class to <html> element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-paper', 'theme-hc');
    if (theme === 'paper') root.classList.add('theme-paper');
    else if (theme === 'hc') root.classList.add('theme-hc');
    else root.classList.add('theme-dark');

    try {
      localStorage.setItem('control_plane_theme', theme);
    } catch {}
  }, [theme]);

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
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-main)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)] font-sans antialiased transition-colors relative">
      {/* Interactive Fluid Cursor Background Animation */}
      <FluidCursorBackground theme={theme} />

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

        {currentRoute === 'labs' && <LabsView />}

        {currentRoute === 'notes' && <NotesView />}

        {currentRoute === 'contact' && <ContactView />}

        {currentRoute === 'security' && <SecurityPostureView />}

        {currentRoute === 'admin' && (
          <AdminDashboardView
            onExitAdmin={() => handleRouteNavigation('home')}
            onPreviewProject={handleSelectProject}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onRouteChange={handleRouteNavigation}
        onOpenTerminal={() => setIsTerminalOpen(true)}
      />

      {/* Hovering "folio" Personal AI Assistant */}
      <FolioAIWidget onNavigateRoute={handleRouteNavigation} />

      {/* Interactive Terminal Modal */}
      <TerminalModal
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
        onThemeChange={setTheme}
        onNavigateContact={() => handleRouteNavigation('contact')}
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
