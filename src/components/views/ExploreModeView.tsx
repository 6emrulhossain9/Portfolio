import React, { useState, useEffect } from 'react';
import { 
  X, 
  Compass, 
  MapPin, 
  Award, 
  Layers, 
  ArrowRight, 
  ShieldCheck, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  Sliders,
  List
} from 'lucide-react';
import { POI_FINDINGS, INITIAL_ACHIEVEMENTS } from '../../data/portfolioData';
import { FindingPOI, Achievement } from '../../types';
import { calculateCompletion } from '../../lib/achievements';
import { soundManager } from '../../lib/sound';

interface ExploreModeViewProps {
  onExit: () => void;
  probeInputRef: React.RefObject<{ x: number; y: number; z: number }>;
  focusedPOI: FindingPOI | null;
  onClearFocusedPOI: () => void;
  collectedPOIIds: string[];
  onSelectProject: (slug: string) => void;
  achievements: Achievement[];
}

export const ExploreModeView: React.FC<ExploreModeViewProps> = ({
  onExit,
  probeInputRef,
  focusedPOI,
  onClearFocusedPOI,
  collectedPOIIds,
  onSelectProject,
  achievements
}) => {
  const [showAccessibleTour, setShowAccessibleTour] = useState(false);
  const [showAchievementsPanel, setShowAchievementsPanel] = useState(false);

  // Keyboard navigation for probe flight
  useEffect(() => {
    const keysPressed: Record<string, boolean> = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed[e.key.toLowerCase()] = true;
      if (e.key === 'Escape') {
        onExit();
      }
      updateInput();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed[e.key.toLowerCase()] = false;
      updateInput();
    };

    const updateInput = () => {
      if (!probeInputRef.current) return;
      let x = 0;
      let y = 0;
      let z = 0;

      // WASD / Arrow Keys
      if (keysPressed['w'] || keysPressed['arrowup']) z += 1;
      if (keysPressed['s'] || keysPressed['arrowdown']) z -= 1;
      if (keysPressed['a'] || keysPressed['arrowleft']) x -= 1;
      if (keysPressed['d'] || keysPressed['arrowright']) x += 1;

      // Space to Ascend, C or Shift to Descend
      if (keysPressed[' ']) y += 1;
      if (keysPressed['c'] || keysPressed['control']) y -= 1;

      probeInputRef.current.x = x;
      probeInputRef.current.y = y;
      probeInputRef.current.z = z;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (probeInputRef.current) {
        probeInputRef.current.x = 0;
        probeInputRef.current.y = 0;
        probeInputRef.current.z = 0;
      }
    };
  }, [onExit, probeInputRef]);

  // Touch controls helpers
  const handleTouchDir = (axis: 'x' | 'y' | 'z', val: number) => {
    if (!probeInputRef.current) return;
    probeInputRef.current[axis] = val;
  };

  const { percent, unlockedCount, total } = calculateCompletion(achievements);

  return (
    <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-4 sm:p-6 font-mono select-none">
      {/* Top HUD Overlay */}
      <div className="pointer-events-auto flex items-center justify-between">
        <div className="flex items-center gap-3 bg-[var(--bg-surface)]/90 border border-[var(--border-color)] px-3 py-2 rounded-lg backdrop-blur">
          <Compass className="w-4 h-4 text-[var(--cyan)] animate-spin" />
          <div className="text-xs">
            <span className="text-[var(--accent)] font-bold">EXPLORE MODE ACTIVE</span>
            <div className="text-[10px] text-[var(--text-muted)]">PILOTING SENTINEL PROBE // DHAKA REGION</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Accessible Tour Mode Toggle */}
          <button
            onClick={() => {
              soundManager.playTick();
              setShowAccessibleTour(!showAccessibleTour);
            }}
            className="bg-[var(--bg-surface)]/90 hover:bg-[var(--ink-700)] text-[var(--cyan)] border border-[var(--border-color)] px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Text Mode / Accessible Tour</span>
          </button>

          {/* Achievements progress button */}
          <button
            onClick={() => {
              soundManager.playTick();
              setShowAchievementsPanel(!showAchievementsPanel);
            }}
            className="bg-[var(--bg-surface)]/90 hover:bg-[var(--ink-700)] text-[var(--accent)] border border-[var(--border-color)] px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Findings: {collectedPOIIds.length}/{POI_FINDINGS.length}</span>
          </button>

          {/* Exit Explore Mode */}
          <button
            onClick={() => {
              soundManager.playTick();
              onExit();
            }}
            className="bg-[var(--ink-800)]/90 hover:bg-[var(--threat)] text-[var(--text-main)] border border-[var(--border-color)] p-2 rounded-lg transition-colors"
            title="Exit Explore Mode (Esc)"
            aria-label="Exit Explore Mode"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center: Inspected Finding POI Modal Card */}
      {focusedPOI && (
        <div className="pointer-events-auto self-center max-w-md w-full p-5 rounded-xl bg-[var(--bg-surface)]/95 border border-[var(--cyan)] shadow-2xl backdrop-blur-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[var(--cyan)]/20 text-[var(--cyan)]">
              {focusedPOI.category} POI DISCOVERED
            </span>
            <button
              onClick={onClearFocusedPOI}
              className="text-[var(--text-muted)] hover:text-white"
              aria-label="Dismiss finding"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="font-display font-bold text-xl text-[var(--text-main)] mb-2">
            {focusedPOI.title}
          </h3>

          <p className="text-xs text-[var(--text-muted)] font-sans leading-relaxed mb-4">
            {focusedPOI.summary}
          </p>

          {focusedPOI.relatedSlug ? (
            <button
              onClick={() => {
                soundManager.playTick();
                onSelectProject(focusedPOI.relatedSlug!);
                onExit();
              }}
              className="w-full py-2 px-3 rounded bg-[var(--accent)] text-[var(--void)] font-display font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>Inspect Related Case Study Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onClearFocusedPOI}
              className="w-full py-2 px-3 rounded bg-[var(--ink-700)] text-[var(--cyan)] text-xs font-mono text-center hover:bg-[var(--ink-600)]"
            >
              Resume Sentinel Flight
            </button>
          )}
        </div>
      )}

      {/* Accessible Tour View Overlay */}
      {showAccessibleTour && (
        <div className="pointer-events-auto fixed inset-4 sm:inset-12 z-50 bg-[var(--void)]/95 border border-[var(--border-color)] rounded-xl p-6 overflow-y-auto backdrop-blur-xl font-mono text-xs">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-color)]">
            <div>
              <h2 className="font-display font-bold text-xl text-[var(--text-main)]">
                Accessible Text Tour (All 14 Findings)
              </h2>
              <p className="text-[var(--text-muted)] mt-1">
                Keyboard-accessible list of all security telemetry nodes in the Dhaka Cloud Region.
              </p>
            </div>
            <button
              onClick={() => setShowAccessibleTour(false)}
              className="p-1.5 rounded bg-[var(--ink-800)] text-[var(--text-muted)] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {POI_FINDINGS.map(poi => (
              <div
                key={poi.id}
                className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]"
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--cyan)] uppercase font-bold mb-1">
                  <span>{poi.category}</span>
                  <span style={{ color: poi.color }}>NODE #{poi.id}</span>
                </div>
                <h3 className="font-bold text-sm text-[var(--text-main)] mb-1">{poi.title}</h3>
                <p className="text-xs text-[var(--text-muted)] font-sans mb-3">{poi.summary}</p>
                {poi.relatedSlug && (
                  <button
                    onClick={() => {
                      soundManager.playTick();
                      onSelectProject(poi.relatedSlug!);
                      onExit();
                    }}
                    className="text-xs text-[var(--accent)] font-bold hover:underline inline-flex items-center gap-1"
                  >
                    Open Dossier <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Controls Overlay */}
      <div className="pointer-events-auto flex items-end justify-between">
        {/* Desktop Controls Legend */}
        <div className="hidden sm:flex items-center gap-3 bg-[var(--bg-surface)]/80 border border-[var(--border-color)] px-3 py-2 rounded-lg text-[11px] text-[var(--text-muted)] backdrop-blur">
          <span><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded">W</kbd><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded ml-1">S</kbd> Pitch</span>
          <span><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded">A</kbd><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded ml-1">D</kbd> Turn</span>
          <span><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded">Space</kbd> Ascend</span>
          <span><kbd className="px-1.5 py-0.5 bg-[var(--ink-800)] text-white rounded">C</kbd> Descend</span>
        </div>

        {/* Mobile Touch Controller (Visible on touch/small viewports) */}
        <div className="sm:hidden flex items-center gap-4 bg-[var(--bg-surface)]/90 border border-[var(--border-color)] p-2 rounded-xl backdrop-blur">
          <div className="grid grid-cols-3 gap-1 text-xs">
            <div />
            <button
              onTouchStart={() => handleTouchDir('z', 1)}
              onTouchEnd={() => handleTouchDir('z', 0)}
              className="p-2 rounded bg-[var(--ink-700)] text-white flex items-center justify-center active:bg-[var(--cyan)]"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onTouchStart={() => handleTouchDir('x', -1)}
              onTouchEnd={() => handleTouchDir('x', 0)}
              className="p-2 rounded bg-[var(--ink-700)] text-white flex items-center justify-center active:bg-[var(--cyan)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onTouchStart={() => handleTouchDir('z', -1)}
              onTouchEnd={() => handleTouchDir('z', 0)}
              className="p-2 rounded bg-[var(--ink-700)] text-white flex items-center justify-center active:bg-[var(--cyan)]"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <button
              onTouchStart={() => handleTouchDir('x', 1)}
              onTouchEnd={() => handleTouchDir('x', 0)}
              className="p-2 rounded bg-[var(--ink-700)] text-white flex items-center justify-center active:bg-[var(--cyan)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <button
              onTouchStart={() => handleTouchDir('y', 1)}
              onTouchEnd={() => handleTouchDir('y', 0)}
              className="px-3 py-1.5 rounded bg-[var(--ink-800)] text-[10px] text-[var(--signal)] active:bg-[var(--signal)] active:text-black font-bold"
            >
              UP
            </button>
            <button
              onTouchStart={() => handleTouchDir('y', -1)}
              onTouchEnd={() => handleTouchDir('y', 0)}
              className="px-3 py-1.5 rounded bg-[var(--ink-800)] text-[10px] text-[var(--threat)] active:bg-[var(--threat)] active:text-white font-bold"
            >
              DOWN
            </button>
          </div>
        </div>

        {/* Minimap / Radar Preview */}
        <div className="w-28 h-28 rounded-xl bg-[var(--ink-900)]/90 border border-[var(--cyan)]/40 p-2 relative flex items-center justify-center backdrop-blur overflow-hidden">
          <div className="absolute inset-0 bg-grid-cyber opacity-20" />
          {/* Radar sweep */}
          <div className="w-24 h-24 rounded-full border border-[var(--cyan)]/30 flex items-center justify-center relative">
            <div className="w-12 h-12 rounded-full border border-[var(--cyan)]/20" />
            <div className="w-2 h-2 rounded-full bg-[var(--signal)] animate-ping" />
            <span className="text-[8px] text-[var(--text-muted)] absolute bottom-1 font-mono">RADAR</span>
          </div>
        </div>
      </div>
    </div>
  );
};
