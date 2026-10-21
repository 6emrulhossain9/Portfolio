# ARCHITECTURE.md — CONTROL PLANE PORTFOLIO

## 1. System Overview
"Control Plane" is an interactive portfolio and living threat model for **Md. Emrul Hossain**, a cybersecurity practitioner growing into Cloud Security and DevSecOps.

The site is built as a floating 3D Cloud Region with availability-zone islands, data river particles, and a sentinel probe. It combines cinematic 3D storytelling with strict zero-trust engineering, WCAG 2.2 AA accessibility parity, and privacy-preserving client-side execution.

## 2. Directory Layout
```
/src
  /components
    /layout
      HUD.tsx                 # Real-time telemetry: geo-coords, Dhaka time (UTC+6), uptime, theme/sound toggles
      Footer.tsx              # Clean footer with RFC 9116 security links and navigation
      CommandPalette.tsx      # Cmd+K quick launcher for commands, pages, and themes
    /sections
      BootGate.tsx            # Cryptographic authorization gate with holographic access badge
      HeroSection.tsx         # Brand statement, status chips, quick actions, responsive typography
      KillChainJourney.tsx    # 5-stage interactive threat model (Discover, Model, Break, Fix, Automate)
      FeaturedWork.tsx        # High-impact typographic project list with dynamic preview
    /views
      WorkIndexView.tsx       # Grid / Linear / Matrix layouts, domain filters, search
      CaseStudyDossierView.tsx # Typographic dossier: problem, findings, topology SVG, code snippet
      AboutView.tsx           # Story, honest skill roadmap (Practicing/Learning/Next up), milestones, extras
      LabsView.tsx            # Client-side privacy-first IAM Policy Analyzer demo & open-source tools
      NotesView.tsx           # Field notes and learning writeups with reading times
      ContactView.tsx         # Anti-scraping email reveal, PGP key, honeypot validation & rate limiter
      ExploreModeView.tsx     # Sentinel flight controls, minimap, 14 collectible POIs, accessible text tour
      TerminalModal.tsx       # Hidden interactive terminal shell (` backtick easter egg)
      SecurityPostureView.tsx # Comprehensive site defense posture, CSP rules, RFC 9116 security.txt
      BehindTheScenesView.tsx # Engineering craft, performance budgets, and asset ledger
  /data
    portfolioData.ts          # Authentic data: Northern University BD, TryHackMe Top 6%, Zooniverse volunteer
  /lib
    sound.ts                  # Procedural Web Audio API sound generator (0 KB downloaded sound assets)
    terminal.ts               # Pure client-side command parser (help, whoami, ls, cat, theme, nmap, sudo hire-me)
    validation.ts             # Contact form input validation, sanitization, and client rate limiting
    achievements.ts           # POI collection and achievements state manager
  /three
    CloudRegionCanvas.tsx     # Single persistent Three.js canvas across all routes with graceful headless path
  /types
    index.ts                  # Core TypeScript types and data models
```

## 3. 3D Graphics & Lifecycle Management
- **Persistent Canvas**: The Three.js canvas is mounted once at the root level and persisted across all view changes.
- **Headless & Low-Power Fallback**: Autodetects headless environments and `saveData` flags to switch to low-power rendering without postprocessing or heavy loops.
- **Background Throttling**: Automatically halts render loops on `visibilitychange` to conserve client CPU and battery.
- **Disposal Guarantee**: Geometries, materials, and canvas references are cleanly disposed upon unmount.
