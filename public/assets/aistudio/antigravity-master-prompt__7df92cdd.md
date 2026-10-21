# FINAL ANTIGRAVITY KIT — "CONTROL PLANE" PORTFOLIO FOR MD. EMRUL HOSSAIN

# PART A — HOW TO RUN THIS (for you, not for the agent)

## A1. Before you start (5 minutes)

1. Create an empty folder, e.g. 6emrulhossain9`/`, and open it in Antigravity.
2. Inside it create `public/images/source/` and copy your two photos there with these exact names:
    - `portrait-formal.jpg` — the front-facing photo with the grey-blue gradient background and light-blue shirt.
    - `portrait-arms-crossed.jpg` — the arms-crossed photo with the soft blurred background and blue shirt.
3. (Optional but recommended) Save your LinkedIn PDF into the folder as `docs/linkedin-profile.pdf` so the agent can re-read your facts instead of guessing.
4. Open a new Planning-mode conversation, select the model for Phase 0 (see A2), and paste **Part B** in full.
5. Your first message after the paste: *"Run Phase 0 only. Produce the Implementation Plan and wait for my approval before writing code."*

Yes, you can give your photos directly to Antigravity. Putting them in the project folder is the right way, because the agent can then read them, resize them, and wire them into the site. You do not need to send them to me again.

## A2. Which model for which phase

Your list: Claude Opus 4.6 (Thinking), Claude Sonnet 4.6 (Thinking), Gemini 3.8 Flash High, GPT-OSS 120B (Medium). Three of them have limits, so spend the strongest model only where mistakes are expensive.

| Phase | What happens | Best model | If that is out of quota |
| --- | --- | --- | --- |
| 0 | Plan, architecture, budgets, risk list | **Opus 4.6 (Thinking)** | Sonnet 4.6 (Thinking) |
| 1 | Scaffold, tooling, tokens, themes, headers, CI | **Sonnet 4.6 (Thinking)** | Gemini 3.8 Flash High |
| 2 | All 2D pages, content, forms, a11y, SEO | **Sonnet 4.6 (Thinking)** | Gemini 3.8 Flash High |
| 3 | WebGPU/TSL renderer, hero particles, scroll camera | **Opus 4.6 (Thinking)** | Sonnet 4.6 (Thinking) |
| 4 | Explore Mode, physics, achievements, easter eggs | **Opus 4.6 (Thinking)** | Sonnet 4.6 (Thinking) |
| 5 | Polish, copy edit, micro-interactions | **Gemini 3.8 Flash High** | Sonnet 4.6 |
| 6 | Tests, security scans, docs, deploy | **Gemini 3.8 Flash High**, then one Sonnet review pass | Sonnet 4.6 |

Rules of thumb:

- **Opus** only for planning and for shader, physics, and camera code. That is where bugs are hardest to find.
- **Sonnet** for the bulk of normal engineering.
- **Gemini Flash High** is your fallback with no shown limit. Use it for content, tests, lint and type fixes, and docs. Have a stronger model review any shader or physics code it writes.
- **GPT-OSS 120B**: skip it for this project, or use it only for small isolated tasks like writing a test file.
- Switching models mid-phase is fine because the prompt makes the agent keep `HANDOFF.md` (Section 20). Tell the new model: *"Read HANDOFF.md, ARCHITECTURE.md, and the latest walkthrough, then continue."*

## A3. What to expect from the result

- The 3D hero uses an original mascot and a stylized cloud region. Your photo appears on the About page and on a 3D "access badge" in the intro, never on the hero scene itself, and the site works fully without it.
- Case studies are built from your real lab work and projects. The agent will insert clearly marked placeholders where you still need to add your own results. It must not invent clients or numbers.
- Replace every item in `CONTENT_TODO.md` before you publish.

---

# PART B — THE MASTER PROMPT (copy everything from this line to the end of the file into Antigravity)

> Paste into Google Antigravity (Planning mode, agent-first).

---

## 0. PROJECT BRIEF AND INPUTS

**Role you are playing:** You are a senior creative technologist, WebGL/WebGPU engineer, UX designer, and application-security engineer in one. You will plan, build, verify, and polish a complete production-ready portfolio website end to end. Work autonomously, but follow the phase gates in Section 17.

**Owner (real data from the owner's LinkedIn profile; do not embellish)**

- Name: **Md. Emrul Hossain** · Handle: `[HANDLE, e.g. emrul]` (LinkedIn slug: `6emrulhossain9`)
- Headline: Cybersecurity Enthusiast / Practitioner · Computer Science Student · TryHackMe Top 6%
- Positioning line for the site: **"Cybersecurity practitioner growing into Cloud Security and DevSecOps."**
- Location / time zone: Dhaka, Bangladesh · `Asia/Dhaka` (UTC+06:00)
- LinkedIn: `https://www.linkedin.com/in/6emrulhossain9` · GitHub: `[github.com/6emrulhossain9]` · TryHackMe profile: `[`https://tryhackme.com/p/6emrulhossain9`]` · Blog: built in `/notes`
- Email: 6`emrulhossain9@gmail.com` — **never print it in plain HTML**; show it only via click-to-reveal and the contact form (anti-scraping).
- Phone: **do not publish** on the site.
- Domain: `[DOMAIN]`
- Education: B.Sc. in Computer Science Engineering, Northern University Bangladesh (Sept 2023 – Aug 2027, expected); HSC Science, Bera Govt College (2020–2022).
- Experience (list exactly as stated, no inflation):
    - TryHackMe — hands-on cybersecurity challenges, Nov 2024 – present (Top 6%).
    - Zooniverse — Citizen Science Volunteer, Jul 2025 – present (classifying research data for multiple scientific projects).
- Certifications / courses (list exactly these): Introduction to Dark Web, Anonymity, and Cryptocurrency · Ethical Hacking Certification Live Course · Mastercard Cybersecurity Job Simulation · Introduction to Cybersecurity Awareness · Mobile Photography and Videography.
- Skills stated on profile: Formal Communication, Computer Networking, Data Visualization Tools; practical areas: Web Application Security, AWS Cloud Security, DevSecOps fundamentals, VAPT, Network Security, Linux administration and Bash, Python for security automation, Docker and container security, Git/GitHub.
- Current focus (shown as a live "In progress" roadmap on the site): AWS Security Services · Secure CI/CD pipelines · Infrastructure as Code (Terraform) · Container and Kubernetes security · Security automation · Cloud architecture best practices.
- Career objective: Cloud Security Engineer or DevSecOps Engineer — strengthening cloud infrastructure, automating security, promoting secure-by-design.
- Languages: English (elementary), German (elementary), `[ADD others, e.g. Bengali]`.
- Personal brand (use as the voice): *"Security belongs in every stage, not at the end."* Curious, hands-on, steadily leveling up.
- Tone of voice: precise, confident but humble, quietly witty, never hype, never fear-mongering, never pretending to seniority.

**Positioning and honesty rules (override anything below that implies otherwise)**

- The owner is a **student and early-career practitioner**. Never write "senior", "expert", "years of professional experience", or imply employment, clients, or engagements that are not listed above.
- Case studies are **personal projects, home-lab builds, TryHackMe learning paths, simulation tasks, and open-source work**. Anything not yet built is shown with a status badge: `Planned`, `In progress`, or `Completed`. Never fabricate results, metrics, repos, or screenshots.
- Where this prompt says "client", read "project / lab / simulation".
- Respect platform rules: no spoilers or walkthroughs for active TryHackMe rooms; no real credentials, flags, or live-target details.
- Strength to lean into: consistent hands-on learning, breadth across cloud + AppSec + automation, clear communication, and the maturity to build the site itself securely.

**Goal of the site:** In 10 seconds a recruiter, CISO, or client understands what I do, in 60 seconds they feel I am exceptional, and in 3 minutes they have a reason to contact me. The experience must be memorable enough to be shared and awards-worthy, while remaining fast, accessible, and credible for a security professional.

**Hard rule:** Original work only. The references below inspire *ideas and craft levels*. Do not copy layouts, copy text, assets, characters, code, brand marks, or distinctive visual identities from any reference.

---

## 1. REFERENCE ANALYSIS — WHAT TO LEARN (AND NOT COPY)

Extract the principle, then reinterpret it in a cloud-security language.

| Reference | Strongest idea observed | How to reinterpret it |
| --- | --- | --- |
| bruno-simon.com | A fully explorable 3D world where the portfolio is a game-like space; an in-world HUD with map, options, controls, achievements, a timed circuit, and visitor "whispers"; Three.js with WebGPU/TSL renderer choice and a quality toggle; physics (Rapier) and audio (Howler); a transparent "Behind the scene" credits panel. | A drivable/flyable "probe" exploring a 3D cloud region. Quality toggle, audio toggle, achievements as "findings", and a "Behind the scene" panel. Whispers become an optional, heavily moderated "signal wall" (see Section 11). |
| samsy.ninja | Graphics-engineer-grade WebGPU/WebGL experiments; full-bleed, black, minimal chrome so the render is the interface. | Hero scene runs on a WebGPU renderer with graceful WebGL2 fallback; GPU particle/field simulation as the signature visual. |
| lusion.co | Cinematic scroll storytelling, bold large headline, "scroll to explore", reel playback, project index with discipline tags (concept, web, design, development, 3D, animation), a "Labs" R\&D space, mute/play controls and a strong 3D-to-page-transition language. | Scroll-driven 3D narrative; discipline tags on each case study; a `/labs` area for R\&D (detection rules, tools, experiments). |
| jayransijn.com | Personal character/mascot inside a 3D world, a "Loading world…" state, concise one-line positioning, tiny link row. | A small original mascot (a low-poly "sentinel" drone or fox — original design only) with idle behaviours that react to cursor and scroll. |
| studiodialect.com | Loader with percentage readout, live X/Y cursor coordinate HUD in the nav, numbered capabilities `[01]`–`[05]`, uppercase technical typography, Labs, a hidden "Let's Play" easter egg, local time on the "HQ" block. | Terminal-grade HUD: live coordinates, numbered capabilities, local-time/uptime chip, a hidden playable easter egg. |
| locomotive.ca | Smooth, inertial scroll craft (they author Locomotive Scroll), playful emoji-laden humor in an otherwise serious agency, featured-work list with large type, a "dynasty/extras" section, articles, culture and store. | Lenis smooth-scroll, a witty "Extras" area (hardware, home lab, CTF history), and a notes/writeups section. Humor kept dry and sparing. |
| yuenye.com | Counted loader, **Grid vs Linear layout toggle** for works, simple Home/Works/Info/Archive IA, two-city live clocks, full-bleed project video previews. | Grid/Linear/Matrix toggle for the Work index; an Archive for older engagements; live clock chip. |
| hellomonday.com | Playful, joyful tone; filterable work (Branding / Experiences / Platform / Products); confident big statement headings such as "We make digital (and magical)". | Filter chips by domain (Cloud / AppSec / Pentest / DevSecOps / Research) with animated list reflow; a bold tagline. |
| theycallmegiulio.com | Poetic boot sequence ("Technology accelerates time. Emotions slow it down…"), loader with progress, an **ENTER** gate that unlocks audio and motion. | A terminal-style boot sequence with a single-line manifesto and an `ENTER` / `ENTER (reduced)` gate. |
| goodgrowth.com | Skeuomorphic "Insert Disc" boot intro, "Best with sound on", designed sound, a persistent detail panel (Details / Role / Credits / Up Next), "Keep scrolling ↓ 0%" progress, a currently-playing block, a press/case-study credit. | "Insert Key / Authenticate" intro interaction, sound design, a case-study side panel (Context / Role / Controls / Outcome / Up next), "Currently reading/building" block. |
| justinesoulie.fr | Very restrained, typographic, text-led index; strong art direction in project pages. | Typography-first case-study pages with generous whitespace for contrast against the 3D landing. |
| haoqi.design | Theme toggle, sound toggle, live GMT clock in nav, "Coding Project" labels with years, systems thinking, tools published alongside design. | Theme (Dark / Light / High-contrast) and sound toggles in the nav; year-tagged project list; open-source tools listed with equal weight to client work. |
| yichenxie.com | Interactive **particle field** (drag to draw, double-click to pop), on-page "Particle Tuner" with Text/Image modes, a visible **Content editor** with Add project / Export JSON, playground area, WebGL-unsupported fallback message. | Particle system that morphs between a shield, a lock, a graph, and my name; a hidden "Tune" panel; content stored as JSON/MDX schema; explicit WebGL fallback UI. |
| david-hckh.com | WebGL + TypeScript + Node.js positioning, warm paper-toned theme-color as a counterpoint, clean SEO metadata. | A light "paper" theme variant for readability; rigorous metadata and structured data. |

**Synthesis in one sentence:** *A navigable, cinematic 3D "cloud region" that doubles as a living threat model — gamified like Bruno Simon, cinematic like Lusion, technical-HUD like Studio Dialect, playful like Locomotive/Hello Monday, and underpinned by an engineer's transparency (open "Behind the scene", content-as-JSON, performance budgets).*

---

## 2. CREATIVE CONCEPT — "CONTROL PLANE"

**Metaphor:** The visitor is an authorized operator entering my environment. The site is a stylized, floating **cloud region** made of glowing availability-zone islands, VPC "fences," IAM-key constellations, and data-flow rivers. As they scroll or fly through it, the narrative follows a **defender's loop**: *Discover → Model threats → Break it (pentest) → Fix it (cloud/AWS hardening) → Automate (DevSecOps) → Monitor → Prove it*.

**Brand statement (hero H1 candidates, pick or refine):**

- "Secure by design. Proven by attack."
- "Learning to think like an attacker. Building like a defender."
- "Cloud security, built in from the first commit."

**Emotional targets:** awe on arrival, trust within seconds, delight through hidden details, calm authority in the case studies.

**Signature moments (must all exist):**

1. **Boot / Authenticate intro** (Section 6.1).
2. **Hero particle-to-shield morph** over a live GPU-driven cloud-region scene.
3. **Scroll-driven kill-chain journey** through five 3D "zones" (Section 6.3).
4. **Explore Mode** — free-fly/drive a probe around the region to discover findings, achievements and secrets (Section 7).
5. **Case-study "dossier" transitions** where the 3D camera dives into a node and resolves into a typographic page.
6. **Hidden terminal easter egg** (Section 8).
7. **Reduced-motion/low-power version** that is still beautiful (Section 12).

---

## 3. VISUAL DESIGN SYSTEM

### 3.1 Color (CSS custom properties on `:root`, themeable)

- `--void: #05070A` (primary background)
- `--ink-900: #0B0F14`, `--ink-800: #121821`, `--ink-700: #1B2430` (surfaces)
- `--line: rgba(255,255,255,0.08)` (hairlines/grids)
- `--text: #E8EEF5`, `--text-dim: #8A96A6`
- `--signal: #C6FF3D` (primary accent — "secure/ok", CTAs)
- `--cyan: #3DE0FF` (data flow, links, focus rings)
- `--threat: #FF3D5A` (attack paths, critical findings — use sparingly)
- `--amber: #FFB020` (warnings; a quiet nod to AWS orange)
- `--violet: #8B7CFF` (IAM/identity layer)
- **Paper theme:** `--paper: #E9E2D3`, `--paper-ink: #12151A` with the same accents darkened for AA contrast.
- **High-contrast theme:** pure black/white with 3px focus outlines.
- All text/background pairs must meet **WCAG 2.2 AA** (AAA for body copy in the high-contrast theme). Verify with automated contrast checks.

### 3.2 Typography

- Display: **Unbounded** (Google Fonts, variable) — large, wide, futuristic headings. Fallback: `"Arial Black", system-ui`.
- Body/UI: **Geist** (or Inter if unavailable). Fallback: `system-ui`.
- HUD/code: **JetBrains Mono** (variable). Fallback: `ui-monospace`.
- Self-host with `font-display: swap`, subset to Latin (+ any needed glyphs), preload the 2 critical files, use `size-adjust` fallback metrics to prevent layout shift.
- Fluid type scale with `clamp()`: hero `clamp(3rem, 9vw, 9rem)`, h2 `clamp(2rem, 5vw, 4.5rem)`, body `clamp(1rem, 0.95rem + 0.3vw, 1.125rem)`, HUD text 11–13px uppercase with `letter-spacing: .08em`.

### 3.3 Layout language

- 12-column grid (desktop), 6 (tablet), 4 (mobile). Max content width 1440px; the 3D canvas is full-bleed.
- 8px spacing scale. Hairline borders, subtle corner brackets `⌜ ⌝` on cards, numbered section markers `[01]`.
- Persistent **HUD chrome** (never blocks content): top-left wordmark, top-center live X/Y cursor coordinates and scene "region" label, top-right nav + theme + sound toggles + local-time/uptime chip, bottom-left scroll progress `0–100%`, bottom-right "Explore Mode" toggle.
- Surfaces use restrained glassmorphism (backdrop-blur 12–20px, 6–10% white fill, 1px hairline) only where it improves legibility over 3D.

### 3.4 Iconography and graphics

- 1.5px-stroke custom SVG icon set (draw with `lucide` as a base, then customize), animated via stroke-dashoffset.
- Generative grid, scanline, and noise overlays (2–4% opacity) implemented in shaders, not images, to avoid weight.

### 3.5 Original mascot

Design an original low-poly "Sentinel" (a small floating drone with a single visor eye). It must be authored from scratch (Blender) — no resemblance to any existing character or brand. Behaviours: tracks cursor with its eye, idles with a gentle bob, reacts to hover on findings, "scans" (cone of light) when Explore Mode starts, goes dim/sleepy in low-power mode.

---

## 4. TECHNOLOGY STACK (opinionated; justify any deviation in the plan)

**Framework \& language**

- **Next.js (App Router) + React + TypeScript (strict)**; static export where possible, ISR for notes. Node LTS. `pnpm`.
- Tailwind CSS (v4) + CSS variables for tokens; component primitives with Radix UI; `clsx` + `tailwind-merge`.

**3D / graphics**

- **three.js** with the **WebGPURenderer and TSL (Three Shading Language)**, automatic fallback to WebGL2. Feature-detect `navigator.gpu`, then fall back; expose a visible **Quality: High / Medium / Low / Off** control.
- **@react-three/fiber** + **@react-three/drei** (Environment, Float, Html, ScrollControls only if it does not fight Lenis, PerformanceMonitor, AdaptiveDpr, useGLTF, MeshTransmissionMaterial sparingly).
- **@react-three/postprocessing** (Bloom, Chromatic Aberration light, Vignette, Noise, optional SMAA) — gated by quality tier.
- **@react-three/rapier** (Rapier physics) for the Explore Mode probe and collisions.
- **GPGPU particles** via TSL compute (WebGPU) with a WebGL2 `GPUComputationRenderer`-style fallback.
- Optional: **Theatre.js** for authoring camera/scroll choreography; **troika-three-text** (SDF text) for in-world labels.
- Optimization: **gltf-transform** (Draco/Meshopt geometry, KTX2/Basis texture compression), instancing, LODs, baked lighting/AO from Blender, `drei/PerformanceMonitor` for dynamic resolution.

**Motion / interaction**

- **Lenis** (smooth scroll, synced to GSAP ticker).
- **GSAP + ScrollTrigger + SplitText + Flip** (text reveals, pinned sections, layout transitions). Use `gsap.matchMedia()` for responsive and reduced-motion variants.
- **Motion (framer-motion successor)** for UI micro-interactions and route-level transitions.
- **@use-gesture/react** for drag/touch in Explore Mode.
- **Zustand** for global state (quality tier, audio, theme, explore state, achievements).

**Audio**

- **Howler.js**; sounds are *off until the visitor opts in* via the ENTER gate; master mute, volume, and per-bus controls. Source from CC0 libraries (see Section 15). Ambient loop under 600 KB, UI sfx under 40 KB each.

**Content**

- **MDX** with **Velite** (or Contentlayer successor) + **Zod** schemas; all case studies, notes, and site copy live in `/content` as typed files. Also provide an **Export JSON** admin-lite view in dev only (inspired by the visible content editor idea).
- **Shiki** for syntax highlighting of code/IaC/policy snippets (Terraform, CloudFormation, IAM JSON, Rego, Sigma, Bash, Python).

**Forms / email / analytics**

- Contact form: Server Action or edge function + **Resend** (or similar) + **Cloudflare Turnstile** (privacy-friendlier than reCAPTCHA) + rate limiting (Upstash Redis or edge KV).
- Analytics: **Plausible** or **Umami** (cookieless). No third-party trackers → no cookie banner needed; state this in `/privacy`.

**Quality tooling**

- ESLint + Prettier + `eslint-plugin-jsx-a11y`, TypeScript strict, `lint-staged` + Husky.
- Vitest + Testing Library (unit), **Playwright** (e2e + visual snapshots), **axe-core/@axe-core/playwright** (a11y), **Lighthouse CI**, **size-limit** (bundle budgets), `web-vitals` reporting.

**Hosting / delivery**

- **Vercel** or **Cloudflare Pages/Workers**; Brotli, HTTP/3, immutable asset caching, `Link: preload` for fonts and the hero model. Preview deployments per PR. Include IaC for any cloud resources used (see Section 11.4).

---

## 5. INFORMATION ARCHITECTURE AND PAGES

```
/                    Home — boot gate, hero, kill-chain journey, featured work, contact CTA
/explore             Full-screen Explore Mode (also launchable as an overlay from any page)
/work                Work index (Grid / Linear / Matrix toggle + domain filters)
/work/[slug]         Case-study dossiers (typographic, with 3D hero and diagrams)
/about               Story, principles, timeline, certifications, stack, "Extras"
/labs                R&D: tools, detection rules, scripts, experiments (year-tagged)
/notes               Writeups/blog (MDX): AWS security, DevSecOps, pentest methodology, CTFs
/notes/[slug]
/archive             Older engagements, talks, CTFs, bug-bounty acknowledgements (list view)
/contact             Contact form, PGP key, response expectations, scheduling link
/uses                Tooling, home lab, hardware (optional "Extras" flavor)
/behind-the-scenes   Transparent credits: stack, libraries, asset sources, perf and security notes
/security            Site security posture + responsible disclosure policy
/privacy             Plain-language privacy
/404                 Themed 404 with a mini-game ("lost in the region")
/.well-known/security.txt, /humans.txt, /robots.txt, /sitemap.xml, /feed.xml (RSS/Atom)
```

**Global navigation:** Work · Labs · Notes · About · Contact, plus `Explore` toggle. Keyboard shortcut overlay on `?`. Command palette on `Cmd/Ctrl+K` (search pages, notes, projects; run "toggle theme", "mute", "reduced motion", "open terminal").

---

## 6. EXPERIENCE DESIGN — PAGE-BY-PAGE

### 6.1 Boot / ENTER gate (first load)

- Black screen, monospace **loading readout with real percentage** driven by actual asset progress (`THREE.LoadingManager`/drei `useProgress`), e.g. `[ ESTABLISHING SESSION … 37% ]`.
- A two-line manifesto types in (SplitText), something like: *"Systems fail in the gaps between teams. / I live in the gaps."* (refine to match brand.)
- Interaction: a physical-feeling **access badge** — a holographic ID card (the owner's formal portrait from `portrait-formal.jpg` as a texture, name, role line "CLOUD SECURITY · DEVSECOPS · IN TRAINING", a clearance-level bar) that the visitor drags into a reader slot (or presses Enter) to authenticate. If the portrait fails to load, show the Sentinel mascot on the badge instead. On success: soft click + low hum, scanline wipe, camera dolly into the scene.
- Two buttons: **`ENTER`** (full motion + opt-in sound) and **`ENTER (REDUCED)`** (no heavy 3D, no sound, minimal motion). Remember choice in `localStorage` (wrapped in try/catch).
- Respect `prefers-reduced-motion` by defaulting to REDUCED.
- Show an explicit message if neither WebGPU nor WebGL2 is available, then render the 2D fallback (Section 12.4).
- Total JS before the gate is interactive: **≤ 120 KB gzip**; the 3D chunks stream in behind the loader.

### 6.2 Hero

- Full-viewport canvas: a slowly rotating stylized cloud region seen from a high isometric-ish angle; \~100k–300k GPU particles forming drifting "data rivers" between nodes.
- **Particle morph:** on load and on idle loops, particles assemble into **\[shield → padlock → graph → my name\]**; cursor repels/attracts them; drag to draw trails, double-click/tap to "pop" a burst (rewarding micro-interaction).
- Overlay text: H1 from Section 2, one-line sub ("Cloud Security · AWS · DevSecOps · Pen Testing"), CTA pair: `View work` and `Enter Explore Mode`. "Scroll to explore" cue with animated chevron and live percent.
- HUD chips: local time (via `Intl.DateTimeFormat`), "Region: dhk-1 (fictional)", FPS/quality indicator (toggleable).

### 6.3 Kill-chain scroll journey (home, pinned scenes)

Five zones, each = one pinned scroll segment with its own camera move, lighting palette, copy, and tiny interactive moment. Camera path authored as a spline (Theatre.js or CatmullRom) and scrubbed by ScrollTrigger progress.

1. **\[01\] DISCOVER — Attack-surface mapping.** Fog lifts; nodes appear as the scanner sweeps. *Interaction:* hover nodes to reveal exposed-service tooltips (S3 bucket, public ALB, forgotten IAM user). Copy: asset discovery, external recon, cloud inventory (Config, Security Hub, Steampipe-style queries).
2. **\[02\] MODEL — Threat modeling.** Nodes link with trust-boundary rings; red attack paths glow. *Interaction:* toggle STRIDE categories to highlight different edges. Copy: threat modeling, architecture review, blast-radius analysis.
3. **\[03\] BREAK — Penetration testing.** Camera moves along the red path; a stylized "exploit chain" animates (SSRF → IMDS → role assumption → data access) as *abstract icons and labels only — no real payloads, commands, or exploit code*. *Interaction:* step through the chain with next/prev. Copy: web/app/API/cloud pentesting, privilege-escalation paths, reporting that engineers love.
4. **\[04\] FIX — AWS hardening.** Red edges turn signal-green as controls snap on: SCPs, IAM boundaries, least-privilege roles, KMS, VPC endpoints, GuardDuty, Security Hub, WAF, Config rules. *Interaction:* a "Before/After" scrubber slider on the region. Copy: landing zones, Organizations/SCPs, IAM Access Analyzer, detective/preventive controls.
5. **\[05\] AUTOMATE \& PROVE — DevSecOps.** A CI/CD pipeline ribbon flows through the scene: SAST, SCA, secrets scan, IaC scan, container scan, policy-as-code gates, DAST, SBOM/signing, runtime detection. *Interaction:* click a stage to see a one-line "what it catches". Copy: shift-left without slowing teams, measurable results (placeholders for real metrics).

Each zone also has: numbered label `[0X]`, a short 2–3 sentence description, a "Read the related case study →" link, and a calm text-only fallback when 3D is off.

### 6.4 Featured work (home)

- Large typographic list (Locomotive/Justine-style): project name huge, discipline tags (`cloud · appsec · pentest · devsecops · research`), year, a hover-reveal preview (video/WebGL plane with a displacement shader on hover).
- `View all work →` link; staggered text reveals; keyboard focus produces the same preview as hover.

### 6.5 Work index `/work`

- Three layouts via a persistent toggle: **Grid** (cards), **Linear** (big list), **Matrix** (a compact table: Year / Project / Domain / Tools / Impact).
- Filter chips by domain with animated reflow (GSAP Flip). URL query sync (`?domain=pentest&layout=linear`).
- Sort by Year / Impact. Empty-state microcopy with humor.

### 6.6 Case-study dossier `/work/[slug]`

Structure (typography-first, calm, scannable):

1. 3D/hero image or looped video with title, domain tags, year, role, duration.
2. **Side detail panel (sticky):** Context · My role · Tools · Standards (e.g., CIS, NIST, OWASP) · Outcome metric · "Up next".
3. **Narrative sections:** Problem → Threat model → Approach → Findings (severity chips, sanitized) → Remediation/controls → Automation → Results → Lessons.
4. Diagrams (architecture, attack path, pipeline) as inline SVG with scroll-triggered draw-in; code/IaC/policy snippets with Shiki and copy buttons.
5. **Redaction and honesty rule:** these are personal/lab/simulation projects, so show a status badge (`Planned` / `In progress` / `Completed`) and a "Built in my own lab" or "Simulation task" label. Never include real secrets, account IDs, ARNs, IPs, active-room spoilers, or working exploits. Provide a visible "Sanitized for publication" badge. Use placeholders for any result the owner has not supplied.
6. Progress bar, reading time, next/prev project, and a closing CTA.

### 6.7 About `/about`

- Left: portrait (optional, art-directed duotone) or the Sentinel; right: story in short paragraphs.
- **Principles** (e.g., "Assume breach", "Least privilege is a feature", "Make the secure path the easy path").
- **Timeline** with scroll-drawn line; **Certifications** as stamped badges; **Skills radar/matrix** built as an accessible table with a visual layer.
- **Extras (Locomotive/Goodgrowth-inspired humor):** home lab, favorite CTF moments, "Currently reading / building / listening" block with real data placeholders.

### 6.8 Labs `/labs`

- Year-tagged list (Haoqi-style): open-source tools, detection rules (Sigma/YARA/Falco), Terraform modules, Lambda remediators, CLI utilities, CTF writeups.
- Each entry: repo link, one-line purpose, stack, status. Optional live mini-demos (e.g., an IAM policy analyzer that runs fully client-side on pasted JSON — no data leaves the browser).

### 6.9 Notes `/notes`

- MDX posts with TOC, reading time, tags, RSS, OG images generated at build (`@vercel/og`/Satori) in the site's visual style. Share and copy-link actions.

### 6.10 Contact `/contact`

- Minimal form (name, email, "What are you securing?" select: Assessment / Pentest / DevSecOps / Architecture review / Speaking / Other, message).
- Honeypot + Turnstile + server-side validation (Zod) + rate limit; success state animates the Sentinel nodding. Show PGP public key fingerprint and `security.txt` link. Typical response-time promise. Calendar link placeholder.
- No form data stored longer than necessary; state retention in `/privacy`.

---

## 7. EXPLORE MODE (THE 3D GAME-LIKE LAYER)

**Concept:** After pressing `Explore`, the page UI fades; the visitor pilots a hovering **probe** (the Sentinel's little sibling) around the cloud region.

- **Controls:** WASD/arrows to move, Shift boost, Space ascend, Ctrl/C descend, mouse-drag or right stick to orbit camera, `E`/Enter interact, `M` map, `L` mute, `R` respawn, `Esc` exit. **Touch:** left virtual stick + right camera drag + tap-to-interact. **Gamepad:** standard mapping. Show a controls overlay on first entry and on `?`.
- **Physics:** Rapier rigid body with gentle damping; soft boundaries (energy field) instead of hard walls.
- **Points of interest ("Findings"):** 12–16 collectible nodes, each opens a compact panel (title, 2-sentence insight, link to related case study/note). Categories: Cloud, AWS, DevSecOps, Pentest, Research, Personal.
- **Achievements** (stored locally): *First Contact*, *Full Map*, *Privilege Escalation* (find the hidden high node), *Zero Trust* (stay out of red zones for 60s), *Night Owl* (visit after local midnight), *Completionist*. A progress meter reveals a small reward (e.g., unlocks a new probe color/trail).
- **Timed challenge ("Circuit"):** a short course through lit rings; local-only best time (leaderboard optional and **off by default** — see Section 11 for moderation/security requirements).
- **Map:** minimap + full map (`M`) with discovered POIs.
- **Quality \& audio options panel:** Quality tier, Renderer (WebGPU/WebGL), Audio on/off, "I'm stuck → Respawn", "Reset".
- **"Behind the scene" panel:** link to `/behind-the-scenes`.
- Must pause rendering when the tab is hidden and when the canvas is off-screen.

---

## 8. EASTER EGGS (SECURITY-THEMED, SAFE)

- **Hidden terminal:** `` ` `` (backtick) or the Konami code opens a fake shell (xterm-style, custom-built — no real shell). Commands: `help`, `whoami`, `ls work`, `cat about`, `open <slug>`, `theme <dark|light|hc>`, `sudo hire-me` (humorous response + opens contact), `nmap -sV localhost` (returns a joke "all ports closed except 443 and good vibes"), `exit`. It is a **pure client-side simulation**: no network calls, no eval, no filesystem access.
- **Console message:** a friendly ASCII banner in `console.log` pointing to `/security` and `security.txt` ("Looking for bugs? Nice. Read this first.").
- **404 mini-game:** "Lost in the region" — navigate a tiny grid back to the home node.
- **Hidden CTF flag:** one harmless, self-contained puzzle (e.g., a base64 string in an image's metadata decoding to a joke and a link to contact). It must not interact with any server.
- **Studio-Dialect-style "Let's Play" route:** `/play` — a tiny arcade-style defense game (e.g., drag firewall rules to block incoming packets). Optional; ship only if time allows after core quality gates pass.

---

## 9. ANIMATION AND MOTION SYSTEM

**Principles:** purposeful, physical, fast. Motion explains state; it never blocks reading or input.

- **Timing tokens:** `--t-fast: 150ms`, `--t-base: 300ms`, `--t-slow: 700ms`, `--t-cinematic: 1200ms`.
- **Easing tokens:** `--ease-out: cubic-bezier(.16,1,.3,1)`, `--ease-in-out: cubic-bezier(.65,0,.35,1)`, plus GSAP `power3.out`/`expo.out` equivalents.
- **Text:** SplitText line/char reveals (mask up), scramble-decode effect on HUD labels (limited to short strings), numbers count-up in metrics.
- **Scroll:** Lenis with `lerp: 0.1`, GSAP ScrollTrigger scrub for pinned zones; disable smoothing on touch if it harms native feel; never hijack scroll in forms, modals, or Explore Mode.
- **Page transitions:** shared-element transition from a featured-work hover plane to the case-study hero (Flip or View Transitions API where supported, graceful fallback).
- **Cursor:** custom cursor (ring + dot) with context labels (`View`, `Drag`, `Play`); only on fine pointers; native cursor retained for text inputs; `pointer: coarse` devices get none.
- **Hover:** magnetic buttons (max 8px pull), underline sweep on links, 3D tilt on cards (≤ 6°) — all disabled in reduced-motion.
- **Shaders (TSL/GLSL):** displacement hover on image planes, holographic fresnel on nodes, animated grid floor with distance fade, volumetric fog approximation, scanline/noise, bloom on emissive paths.
- **Sound design:** soft UI ticks, key-insert click, node-collect chime, ambient low pad; all optional and respect the master mute.
- **Reduced motion:** `prefers-reduced-motion: reduce` → replace parallax/scrub with fades, static particle poster frame, no auto-playing video, no cursor effects, no screen shake.

---

## 10. CONTENT SPECIFICATION

Write real, polished copy (not lorem ipsum) using the placeholders in Section 0. Where facts are missing, use `[PLACEHOLDER]` tokens and list them in a final **"Content TODO"** report.

**Copy rules:** active voice, concrete outcomes, no buzzword soup, no fear-mongering, no unverifiable claims. Every claim of impact (e.g., "reduced critical findings by X%") must be a placeholder for the owner to confirm.

**Required content set**

- Hero tagline + sub, 5 kill-chain zone blurbs (≤ 45 words each), 12–16 Explore findings (≤ 30 words each).
- **6 project case-study templates** (lab/simulation based, see the owner rules in Section 0 and Section 19): (1) AWS secure-baseline lab with Terraform (IAM least privilege, CloudTrail, GuardDuty, S3 hardening), (2) web application VAPT on intentionally vulnerable apps in the owner's own lab (e.g. OWASP Juice Shop / DVWA) with a professional report, (3) secure CI/CD pipeline demo on a sample repo (secrets scan, SAST, dependency and IaC scanning with GitHub Actions), (4) Docker/container hardening and image scanning, (5) Python security-automation scripts (defensive/recon utilities against the owner's own lab only), (6) Mastercard Cybersecurity Job Simulation write-up (what was analysed, how it was approached, what was learned). Each shows a status badge and honest placeholders.
- About story (≈250 words), 5 principles, timeline (5–8 milestones), certification list, skills matrix (Cloud/AWS, AppSec, Offensive, DevSecOps, Detection, Automation, Soft skills).
- 4 starter notes (outlines + \~400-word drafts) on topics such as "IAM mistakes I see in real assessments," "SSRF to IMDSv2: why hop limits matter," "Policy-as-code gates that developers don't hate," "A pentester's reporting checklist."
- `security.txt` (contact, expires, encryption, policy, preferred-languages), `/security` responsible-disclosure policy, `/privacy`, `/behind-the-scenes`.

**Ethics rule:** no real exploit payloads, no working attack commands against real targets, no content that could be misused as a how-to for unauthorized access. Frame offensive content around methodology, detection, and remediation.

---

## 11. SECURITY OF THE SITE ITSELF (THIS IS MY BRAND — IT MUST BE EXEMPLARY)

### 11.1 HTTP security headers (set at the edge/hosting layer)

- `Content-Security-Policy` with nonces/hashes, `default-src 'self'`, no `unsafe-inline`/`unsafe-eval` (if WebGPU/WASM requires `wasm-unsafe-eval`, scope it narrowly and document why), `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`, plus `report-to` endpoint.
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (deny camera, microphone, geolocation, etc.), `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and `COEP` only if needed.
- Target **A+ on securityheaders.com and Mozilla Observatory**; include the test commands/links in the README.

### 11.2 Application security

- No secrets in the client bundle; `.env` only server-side; add `.env.example`.
- Strict input validation (Zod) on every server entry point; output encoding by default (React); no `dangerouslySetInnerHTML` except sanitized MDX pipeline (rehype-sanitize allow-list).
- Contact form: Turnstile + honeypot + rate limiting + body-size limits + CSRF protection (SameSite cookies / origin check) + no email header injection.
- Dependency hygiene: `pnpm audit`, **Dependabot/Renovate**, lockfile committed, **`socket.dev`/OSV-Scanner** in CI, pinned GitHub Actions by SHA, **npm provenance**/Sigstore where applicable.
- CI security gates: **Gitleaks** (secrets), **CodeQL or Semgrep** (SAST), **Trivy** (if containerized), **OWASP ZAP baseline** (DAST on preview), SBOM generation (CycloneDX) and artifact signing where supported.
- Subresource Integrity for any third-party script (target: none).

### 11.3 Privacy

- Cookieless analytics (Plausible/Umami), no fingerprinting, no third-party embeds without click-to-load consent (e.g., videos via privacy-enhanced embeds). `localStorage` use limited to UI preferences and achievements, documented in `/privacy`.

### 11.4 Optional visitor-facing "whispers / leaderboard"

Default **OFF**. If implemented, it must have: server-side validation and profanity filter, per-IP and per-session rate limits, strict max length, no HTML, moderation queue, abuse reporting, and a kill switch. If not built, ship the UI as "disabled" with a graceful message rather than faking data.

### 11.5 Infrastructure as code (if any cloud resource is used)

Terraform/CDK with least-privilege roles, encrypted storage, logging on, no public buckets, `tfsec`/`checkov` in CI. Document the architecture in `/docs/architecture.md` with a data-flow diagram and threat model (STRIDE table).

---

## 12. RESPONSIVENESS, PERFORMANCE, ACCESSIBILITY

### 12.1 Responsive strategy

- Breakpoints: 360, 480, 768, 1024, 1280, 1536, 1920+. Test at 320px width minimum.
- **Mobile-first layout**; on phones use a **lighter 3D tier** (fewer particles, lower DPR cap at 1.5, no postprocessing except subtle bloom, simplified shaders). Explore Mode uses touch controls and a reduced POI count if needed.
- Safe-area insets (`env(safe-area-inset-*)`), `dvh/svh` units for mobile browser chrome, no horizontal scroll, tap targets ≥ 44×44px.
- Orientation changes handled without re-initializing the renderer.

### 12.2 Performance budgets (enforce in CI)

- **Core Web Vitals (75th percentile, mobile):** LCP ≤ 2.5s (target ≤ 2.0s), INP ≤ 200ms, CLS ≤ 0.05.
- Lighthouse (mobile, throttled) targets: **Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100** for non-Explore routes; Home with 3D ≥ 80 mobile / ≥ 90 desktop.
- JS: initial route ≤ 120 KB gzip before gate; total lazy 3D chunk ≤ 600 KB gzip (excluding assets); **each text page ≤ 180 KB total transfer excluding images/fonts**.
- 3D assets: hero scene ≤ 3 MB compressed; textures via KTX2; geometry via Draco/Meshopt; models ≤ 150k triangles on desktop, ≤ 60k on mobile.
- Runtime: hold **60 fps** on mid-range laptops and **≥ 30 fps** on mid-range phones; adaptive resolution through `PerformanceMonitor` (step DPR down, then particle count, then postprocessing, then fall back to static).
- Lazy-load everything below the fold; `IntersectionObserver` to start/stop render loops; pause on `visibilitychange`; dispose geometries/materials/textures on unmount (verify no leaks across route changes).
- Images: AVIF/WebP, responsive `srcset`, explicit width/height, `fetchpriority="high"` only for the LCP element. Videos: muted, `playsinline`, H.264 + AV1/WebM, ≤ 2 MB loops, poster frames.
- Use `Intl`-based time to avoid heavy date libs; avoid large dependencies (no moment, no lodash full import).

### 12.3 Accessibility (WCAG 2.2 AA minimum)

- Semantic landmarks (`header`, `nav`, `main`, `footer`), logical heading order, skip-to-content link, visible focus rings (`--cyan`, 3px, offset 3px) on every interactive element.
- **Everything reachable by keyboard**, including Explore Mode alternatives: provide a **"Text mode / Accessible tour"** button that presents all findings as a regular list and skips the 3D.
- The canvas gets `role="img"` with a descriptive `aria-label` for the static view; interactive 3D controls are mirrored by accessible DOM controls. POIs are also listed in a visually-hidden-but-focusable list.
- `prefers-reduced-motion`, `prefers-contrast`, `prefers-color-scheme`, `forced-colors` respected. A manual in-site motion toggle overrides OS default.
- No flashing content over 3 times per second (WCAG 2.3.1); parallax and scramble effects must be dismissible.
- Audio never autoplays; captions/transcripts for any narrated video; visible volume/mute.
- Forms: associated labels, inline error text with `aria-live="polite"`, error summary, clear success state, autocomplete attributes.
- Language attributes, `lang` on any non-English snippets; text resizable to 200% without loss; target size and dragging alternatives (WCAG 2.2 criteria 2.5.7, 2.5.8) — every drag interaction must have a click/keyboard alternative.
- Test with: axe, Lighthouse, keyboard-only pass, NVDA/VoiceOver smoke test, color-blindness simulation on the red/green meaning (never rely on color alone — add icons/labels).

### 12.4 Fallbacks

- **No WebGPU:** WebGL2 renderer path. **No WebGL:** static 2D hero (SVG/CSS animated grid + pre-rendered image), full content still accessible. **Low-power / Save-Data /** **`navigator.connection.saveData`:** auto-select the Low tier. **JS disabled:** server-rendered content and a `<noscript>` message with direct contact link.

---

## 13. SEO, METADATA, AND DISCOVERABILITY

- Unique `<title>` (≤ 60 chars) and meta description (≤ 155 chars) per route; canonical URLs; `hreflang` only if multilingual.
- **Open Graph / Twitter cards** with auto-generated, on-brand images per route; theme-color per theme.
- **Structured data (JSON-LD):** `Person` (name, jobTitle, knowsAbout: AWS security, cloud security, DevSecOps, penetration testing; sameAs profiles), `WebSite`, `BreadcrumbList`, `Article` for notes, `CreativeWork`/`Project` for case studies.
- `sitemap.xml`, `robots.txt`, RSS/Atom feed, clean semantic URLs, no orphan pages, internal linking between notes and case studies.
- Server-render all text content (3D is progressive enhancement) so crawlers and social scrapers see the full page.
- Favicon set (SVG + ICO + Apple touch + maskable), Web App Manifest.
- Target keywords naturally woven into headings and copy: *AWS security engineer, cloud security consultant, DevSecOps engineer, penetration tester, cloud penetration testing, IAM least privilege, security automation* (+ location if relevant).
- Submit to Search Console/Bing; add `/.well-known/security.txt`.

---

## 14. ASSETS AND RESOURCES

Use only assets you can license. Keep an **`ASSETS.md`** ledger: file, source URL, license, author, attribution text, modifications.

- **3D models/environment:** author the region, Sentinel, probe, and nodes in **Blender** (original). Supplement with CC0 packs from **Quaternius**, **Kenney**, **Poly Haven** (HDRIs/textures), **ambientCG** (PBR materials).
- **Fonts:** Google Fonts / Fontsource (Unbounded, Geist, JetBrains Mono) — OFL licensed.
- **Icons:** `lucide` (ISC) as base + custom SVGs.
- **Audio:** CC0 from **Freesound** (check each license), **Kenney audio**, or original synthesis (Tone.js/Audacity). Ambient pad ≤ 600 KB OGG/MP3 with AAC fallback.
- **Textures/noise:** generate procedurally in shaders; any bitmap noise ≤ 64 KB.
- **Photos/portraits:** use only the owner's own photos; art-direct to a duotone; AVIF.
- **Case-study visuals:** diagrams authored as SVG/Mermaid (sanitized, no real identifiers); screenshots redacted.
- **Learning/reference docs the agent may consult:** three.js docs \& TSL wiki, R3F/drei docs, GSAP docs, Lenis, Rapier, Howler, web.dev performance \& a11y guides, WCAG 2.2, OWASP ASVS/Cheat Sheets, MDN CSP guide.
- Never hotlink third-party assets at runtime; self-host everything.

---

## 15. CODE ARCHITECTURE

```
/app                         Next.js routes (layouts, pages, metadata, route handlers)
/components
  /ui                        Buttons, chips, tabs, tooltips, command palette (accessible primitives)
  /layout                    Header/HUD, Footer, Nav, ThemeProvider, MotionProvider
  /sections                  Hero, KillChain, FeaturedWork, AboutBlocks, ContactForm
  /three
    /core                    Renderer factory (WebGPU→WebGL2), PerformanceTier, LoadingManager
    /scenes                  HeroScene, KillChainScene, ExploreScene
    /objects                 Region, Node, Sentinel, Probe, DataRiver, Gate
    /shaders (tsl|glsl)      particles, holo, grid, hoverDisplace, fog
    /hooks                   useQualityTier, useScrollProgress, usePointerWorld
/content                     MDX + JSON: work, notes, labs, site copy (Zod-validated)
/lib                         a11y helpers, analytics, seo, rate-limit, env validation
/store                       Zustand slices: ui, audio, quality, achievements
/styles                      tokens.css, globals.css, themes
/public                      fonts, models (.glb), textures (.ktx2), audio, og, icons
/scripts                     asset optimization (gltf-transform), image pipeline, OG generation
/tests                       unit, e2e (Playwright), a11y, visual
/docs                        architecture.md, threat-model.md, perf-budget.md, decisions (ADRs)
```

**Engineering rules**

- TypeScript strict, no `any` without comment; feature folders; pure functions for math; side effects isolated in hooks.
- **One** `<Canvas>` persisted across routes via a layout-level portal; scenes swap by route/state, not remounted (prevents context loss and reload jank).
- Central **PerformanceTier** (`high|medium|low|off`) read by every scene; scenes declare their tier-specific params (particle count, DPR cap, postprocessing).
- Dispose everything (geometry, materials, textures, render targets); add a dev-only leak watcher.
- Config in one place (`site.config.ts`): owner info, nav, social, feature flags (`enableWhispers`, `enableLeaderboard`, `enablePlayRoute`).
- Document every non-obvious decision as a short ADR.
- Conventional Commits; PR template with checklist (a11y, perf, security).

---

## 16. TESTING AND QUALITY ASSURANCE

**Automated**

- **Unit (Vitest):** content schema validation, tier selection logic, achievements logic, terminal command parser, form validators, rate-limit helper.
- **E2E (Playwright):** boot → ENTER and ENTER (REDUCED) flows; nav through all routes; filter + layout toggle URL sync; contact form (success, validation errors, rate-limit); Explore Mode entry/exit; keyboard-only traversal; terminal easter egg; 404.
- **Visual regression:** Playwright snapshots for key pages in 3 themes and 3 viewports (mock WebGL with a deterministic static frame in CI).
- **A11y:** `@axe-core/playwright` on every route in every theme, zero serious/critical violations.
- **Performance:** Lighthouse CI against budgets (Section 12.2) on preview deployments; `size-limit` for bundles; a custom Playwright test measuring FPS over 10s in Explore Mode on a throttled profile.
- **Security:** headers test (Observatory/securityheaders), ZAP baseline, Gitleaks, CodeQL/Semgrep, dependency audit — all must pass before merge.
- **Cross-browser:** Chromium, Firefox, WebKit; real-device smoke tests list (iOS Safari, Android Chrome) in the PR checklist.

**Manual checklist (agent must execute using the browser tool and record screenshots/recordings as artifacts)**

1. First load on throttled 4G + 4× CPU slowdown: no blank screen \> 1.5s, loader accurate.
2. Reduced-motion + high-contrast + paper theme render correctly.
3. WebGPU on/off and WebGL-disabled fallbacks verified.
4. Resize/orientation change without context loss; route changes without memory growth (check heap over 20 navigations).
5. Tab hidden → render loop paused; returning resumes smoothly.
6. Keyboard-only and screen-reader pass through core journey.
7. All outbound links have `rel="noopener noreferrer"`; no mixed content; no console errors/warnings.
8. Print stylesheet for `/about` and case studies produces a clean PDF.

---

## 17. EXECUTION PLAN FOR THE AGENT (PHASE GATES)

At the start, produce an **Implementation Plan artifact** and wait for no further input unless a blocking question exists; log assumptions instead. After each phase, produce a **Walkthrough artifact** with screenshots/recordings and metrics, run the relevant tests, and fix regressions before continuing.

**Phase 0 — Discovery \& plan (output artifacts only)**

- Confirm stack versions and compatibility (three.js WebGPU/TSL, R3F, Next). Create `ARCHITECTURE.md`, `ASSETS.md`, perf and a11y budgets, a risk list (WebGPU support, mobile perf, audio autoplay policies), and a task list.

**Phase 1 — Foundations**

- Scaffold repo, tooling, CI, linting, tests, tokens, themes, fonts, layout, HUD chrome, command palette, content pipeline (Zod/Velite), SEO base, security headers, 404, privacy/security pages.
- *Gate:* Lighthouse a11y/SEO 100 on empty pages; headers grade A.

**Phase 2 — 2D experience complete**

- All pages, content, responsive layouts, case-study template, work filters/layout toggle, notes, contact flow (with Turnstile + rate limiting), reduced/text mode, transitions, cursor, sounds scaffolding.
- *Gate:* site fully usable and beautiful with 3D disabled.

**Phase 3 — 3D hero \& journey**

- Renderer factory, loader, ENTER gate, hero particle morph, kill-chain scenes + camera spline, quality tiers, adaptive performance, fallbacks.
- *Gate:* budgets met on mid-range laptop and a throttled mobile profile.

**Phase 4 — Explore Mode \& easter eggs**

- Probe, physics, POIs, achievements, map, controls (kbd/touch/gamepad), terminal egg, console banner, optional `/play`.
- *Gate:* 60 fps desktop / ≥ 30 fps mobile; accessible alternative verified.

**Phase 5 — Polish**

- Sound design pass, micro-interactions, shader refinements, copy edit, art-direction pass, OG images, structured data, print styles.

**Phase 6 — Hardening \& launch**

- Full test suite, security scans, dependency audit, perf profiling and leak checks, cross-browser/device verification, deploy to preview then production, set up uptime and web-vitals monitoring, produce **README**, **CONTENT\_TODO.md** (all placeholders to replace), and a **launch checklist**.

**Definition of done:** all gates passed; zero console errors; Lighthouse/CWV/a11y/security targets met; every `[PLACEHOLDER]` listed in `CONTENT_TODO.md`; no copied third-party assets or text; `ASSETS.md` complete; deployment live on a preview URL with instructions to point the custom domain.

---

## 18. OUTPUT EXPECTATIONS

1. A working repository with the structure in Section 15, installable with `pnpm i && pnpm dev`, and a one-command production build.
2. Artifacts: plan, task list, per-phase walkthroughs with screenshots/recordings, final QA report (Lighthouse, axe, security headers, bundle sizes, FPS measurements).
3. Docs: `README.md`, `ARCHITECTURE.md`, `ASSETS.md`, `CONTENT_TODO.md`, `docs/threat-model.md`, `docs/perf-budget.md`.
4. A concise final summary listing what was built, deviations from this prompt with reasons, known limitations, and recommended next steps.

**Non-negotiables recap:** original design · security-exemplary site · accessible with a real non-3D path · fast on mid-range phones · progressive enhancement · honest content (no fake metrics, no real exploit code, no client data) · every claim verified by tests or measurements.

---

## 19. OWNER-SPECIFIC CONTENT AND PHOTO HANDLING (supersedes generic wording above)

### 19.1 Story arc for About and Home copy

- **Hook:** a CS student in Dhaka who treats security as part of every stage of building software, not an afterthought.
- **Proof of consistency:** TryHackMe since Nov 2024 (Top 6%), ethical-hacking and cybersecurity coursework, the Mastercard job simulation, volunteer work on Zooniverse research projects.
- **Direction:** the "In progress" roadmap (AWS security services, secure CI/CD, Terraform, container/Kubernetes security, automation) shown as an interactive skill tree with honest levels: `Practicing`, `Learning`, `Next up`. No percentage bars that imply false precision.
- **Principles (use these):** Security belongs in every stage · Make the secure path the easy path · Automate the boring checks · Learn in public, share what is safe to share.
- **Extras section:** Zooniverse volunteering ("curiosity beyond security"), mobile photography and videography (certified course; the owner may shoot some site imagery), TryHackMe stats card (static, owner-verified numbers only), German/English language learning.
- **Timeline:** 2020–2022 HSC Science, Bera Govt College → Sept 2023 begins B.Sc. CSE, Northern University Bangladesh → Nov 2024 TryHackMe → Jul 2025 Zooniverse volunteer → Aug 2027 expected graduation. Add certifications as dated markers where the owner supplies dates.
- **Contact intent:** recruiters and teams hiring for Cloud Security / DevSecOps internships and junior roles, mentors, collaborators on security projects. Contact select options: `Internship / Junior role`, `Collaboration`, `Mentorship`, `Speaking / Community`, `Other`.

### 19.2 Kill-chain zones: honest framing

Keep the five zones from Section 6.3, but word every blurb as *"what I'm practicing here"* and link to a real lab, write-up, or roadmap item. Zones with nothing built yet link to the roadmap entry with `Planned` or `In progress`.

### 19.3 Photo handling

Source files: `public/images/source/portrait-formal.jpg` (front-facing, grey-blue gradient background, light-blue shirt) and `public/images/source/portrait-arms-crossed.jpg` (arms crossed, soft blurred background, blue shirt).

- **Never alter the owner's face or body** (no AI regeneration, retouching, or beautification). Allowed: crop, resize, colour grade, background-blend via CSS/shader, duotone overlay.
- **Pipeline (script in** **`/scripts`):** strip all EXIF/GPS metadata, export AVIF + WebP + JPEG fallback at 480/800/1200/1600 widths, 4:5 crop with a safe-area focal point on the face, keep the original untouched in `source/`.
- **Usage map:**
    - `portrait-formal.jpg` → 3D access badge texture (intro), JSON-LD `Person.image`, Open Graph fallback, résumé/print view.
    - `portrait-arms-crossed.jpg` → About page hero portrait (with subtle cool-blue grade that matches the `--cyan`/void palette and a faint scanline overlay), Contact page, a cropped version for the favicon/avatar.
    - Provide a **colour** and a **duotone** variant; the user can toggle in `site.config.ts`.
- **Accessibility:** meaningful `alt` text ("Portrait of Md. Emrul Hossain in a light-blue shirt"), explicit width/height, `loading="lazy"` except the About LCP image, `decoding="async"`.
- **Privacy:** do not run any face detection or recognition, and do not upload the photos to any third-party service. Self-host only.
- **Fallback:** the site must look complete with no photos (use the Sentinel mascot).

### 19.4 Starter Notes (outlines + \~400-word drafts, all based on the owner's own learning)

1. "What I learned from my first 100 TryHackMe rooms" (no active-room spoilers).
2. "Why IAM is where cloud security really starts" (concept-level, links to the Terraform lab).
3. "Adding security checks to a CI pipeline without slowing developers down."
4. "Docker image hardening: a beginner's checklist."
5. "How I structure a VAPT report."

### 19.5 Open-source and proof links

Add a `Labs` entry for every public repo (`[GITHUB_URL]`). If there are none yet, show an honest "First public repos coming soon" card with the planned list, not fake repos.

---

## 20. MODEL-HANDOFF PROTOCOL (the owner switches models because of usage limits)

- Maintain **`HANDOFF.md`** at the repo root, updated at the end of every task: current phase, what is done, what is half-done (with file paths), failing tests, decisions made, next 5 steps, known risks.
- Maintain **`ARCHITECTURE.md`** and the task list artifact so a different model can resume cold.
- Commit in small, conventional commits with a message that states intent; tag the end of every phase (`phase-1-done`, etc.).
- If you detect you are a lighter/faster model and the task involves shader (TSL/GLSL), physics, or camera-spline work, **do not improvise**: implement the simplest correct version, add a `TODO(opus-review)` comment with the specific risk, and list it in `HANDOFF.md` so a stronger model can review it.
- Never delete or rewrite another model's working code without a failing test or a measured reason recorded in `HANDOFF.md`.
