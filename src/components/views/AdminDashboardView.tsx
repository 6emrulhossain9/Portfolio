import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  User,
  Briefcase,
  FileText,
  Cpu,
  Mail,
  Plus,
  Trash2,
  Edit3,
  Check,
  RotateCcw,
  Download,
  Upload,
  Lock,
  Eye,
  LayoutDashboard,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  MessageSquareHeart,
  Star,
  FileBadge,
  GraduationCap,
  Award,
  Palette,
  Send,
  Bot,
  Sliders,
  Layers,
  KeyRound
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { verifyPasscode } from '../../lib/validation';
import { STUDIO_THEME_PRESETS, DEFAULT_CUSTOM_THEME } from '../../data/portfolioData';
import { parseAdminTrainingTurn } from '../../lib/folioEngine';
import type {
  ProjectDossier,
  NotePost,
  SkillItem,
  ZooniverseProject,
  DomainTag,
  ProjectStatus,
  FolioKnowledgeItem,
  ThemeMode,
  ExperienceEntry,
  EducationEntry,
  CertificationEntry,
  CustomThemeConfig
} from '../../types';

interface AdminDashboardViewProps {
  onExitAdmin: () => void;
  onPreviewProject: (slug: string) => void;
  activeTheme?: ThemeMode;
  onThemeChange?: (theme: ThemeMode) => void;
}

type AdminTab =
  | 'overview'
  | 'theme'
  | 'folio'
  | 'profile'
  | 'resume'
  | 'projects'
  | 'notes'
  | 'skills'
  | 'inbox';

interface TrainerChatTurn {
  id: string;
  role: 'admin' | 'folio';
  text: string;
  addedItems?: FolioKnowledgeItem[];
  source?: string;
  timestamp: string;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onExitAdmin,
  onPreviewProject,
  activeTheme,
  onThemeChange
}) => {
  const {
    cmsData,
    isAdminUnlocked,
    setIsAdminUnlocked,
    updateOwner,
    updateResume,
    updateDefaultTheme,
    updateCustomTheme,
    saveProject,
    removeProject,
    saveNote,
    removeNote,
    saveSkill,
    removeSkill,
    saveZooniverse,
    removeZooniverse,
    markMessageRead,
    removeMessage,
    toggleFeedbackVisibility,
    removeFeedback,
    updateFolioTraining,
    saveFolioKnowledge,
    removeFolioKnowledge,
    updatePasscode,
    resetToDefaults,
    importJSON
  } = usePortfolio();

  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sub-sections to keep each tab clean and uncluttered
  const [folioSubTab, setFolioSubTab] = useState<'chat-trainer' | 'vault' | 'persona'>('chat-trainer');
  const [resumeSubTab, setResumeSubTab] = useState<'document' | 'experience' | 'education' | 'certifications'>('document');
  const [inboxSubTab, setInboxSubTab] = useState<'messages' | 'feedback'>('messages');

  // Project & Note Editor State
  const [editingProject, setEditingProject] = useState<ProjectDossier | null>(null);
  const [editingNote, setEditingNote] = useState<NotePost | null>(null);

  // Skill New Entry State
  const [newSkill, setNewSkill] = useState<Omit<SkillItem, 'id'>>({
    area: '',
    category: 'Cloud & Infrastructure',
    level: 'Practicing',
    note: ''
  });

  // Zooniverse New Entry State
  const [newZooniverse, setNewZooniverse] = useState<Omit<ZooniverseProject, 'id'>>({
    name: '',
    discipline: '',
    contribution: '',
    url: `https://www.zooniverse.org/users/${cmsData.owner.handle}`
  });

  // Folio AI Manual Knowledge Entry State
  const [newKnowledge, setNewKnowledge] = useState<{ topic: string; content: string }>({
    topic: '',
    content: ''
  });
  const [newCornerPhrase, setNewCornerPhrase] = useState('');
  const [newStarterPrompt, setNewStarterPrompt] = useState('');

  // Conversational AI Trainer State
  const [trainerInput, setTrainerInput] = useState('');
  const [isTrainingBusy, setIsTrainingBusy] = useState(false);
  const [trainerChat, setTrainerChat] = useState<TrainerChatTurn[]>([
    {
      id: 'welcome-trainer',
      role: 'folio',
      text: `Hi ${cmsData.owner.name.split(' ')[0]}! Talk to me naturally to train me. Tell me facts about your availability, skills, new achievements, how you want me to speak, or add corner greeting bubbles — I will automatically structure and save them to my knowledge vault.`,
      timestamp: 'Ready'
    }
  ]);
  const trainerEndRef = useRef<HTMLDivElement>(null);

  // Passcode Update State
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Experience / Education / Certifications sub-forms (stored on cmsData.owner)
  const [newExp, setNewExp] = useState<ExperienceEntry>({
    role: '',
    organization: '',
    period: '',
    badge: 'Practice',
    description: ''
  });

  const [newEdu, setNewEdu] = useState<EducationEntry>({
    degree: '',
    institution: '',
    period: '',
    details: ''
  });

  const [newCert, setNewCert] = useState<CertificationEntry>({
    title: '',
    issuer: '',
    year: ''
  });

  useEffect(() => {
    trainerEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [trainerChat, isTrainingBusy]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      showToast('Image too large (max 2.5MB). Please choose a smaller photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateOwner({ avatarUrl: reader.result });
        showToast('Profile image updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResumePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast('PDF too large (max 4MB). Use an external link or compress the PDF.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateResume({
          customPdfDataUrl: reader.result,
          customPdfFileName: file.name,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        });
        showToast(`Uploaded ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectGlobalTheme = (themeMode: ThemeMode) => {
    updateDefaultTheme(themeMode);
    if (onThemeChange) onThemeChange(themeMode);
    const labels: Record<ThemeMode, string> = {
      liquid: 'Apple Liquid Glass',
      dark: 'Obsidian Dark',
      paper: 'Daylight Paper',
      custom: `Custom Studio (${cmsData.customTheme?.name || 'Custom'})`
    };
    showToast(`Active theme switched to ${labels[themeMode]}`);
  };

  const handleUpdateCustomThemeToken = (patch: Partial<CustomThemeConfig>) => {
    updateCustomTheme(patch);
    if (activeTheme !== 'custom') {
      updateDefaultTheme('custom');
      if (onThemeChange) onThemeChange('custom');
    }
  };

  const handleApplyPreset = (preset: CustomThemeConfig) => {
    updateCustomTheme({ ...preset });
    updateDefaultTheme('custom');
    if (onThemeChange) onThemeChange('custom');
    showToast(`Applied "${preset.name}" studio preset`);
  };

  // Conversational AI Trainer Submit Handler
  const handleSendTrainerMessage = async (promptOverride?: string) => {
    const message = (promptOverride ?? trainerInput).trim();
    if (!message || isTrainingBusy) return;

    const adminTurn: TrainerChatTurn = {
      id: `admin-${Date.now()}`,
      role: 'admin',
      text: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setTrainerChat((prev) => [...prev, adminTurn]);
    if (!promptOverride) setTrainerInput('');
    setIsTrainingBusy(true);

    try {
      let resultData: {
        reply?: string;
        addedKnowledge?: Array<{ topic: string; content: string }>;
        updatedInstructions?: string;
        addedBubble?: string;
        resumePatch?: { availability?: string };
        source?: string;
      } | null = null;

      try {
        const res = await fetch('/api/folio/train', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            context: cmsData
          })
        });
        if (res.ok) {
          resultData = await res.json();
        }
      } catch {
        // Fallback to local NLP parser if server route is unreachable
      }

      if (!resultData || !resultData.reply) {
        const localParsed = parseAdminTrainingTurn(message, cmsData);
        resultData = {
          reply: localParsed.reply,
          addedKnowledge: localParsed.addedKnowledge,
          updatedInstructions: localParsed.updatedInstructions,
          addedBubble: localParsed.addedBubble,
          resumePatch: localParsed.resumePatch,
          source: 'local-trainer'
        };
      }

      const savedItems: FolioKnowledgeItem[] = [];
      if (Array.isArray(resultData.addedKnowledge) && resultData.addedKnowledge.length > 0) {
        for (const item of resultData.addedKnowledge) {
          if (item.topic && item.content) {
            const newItem: FolioKnowledgeItem = {
              id: `fk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              topic: item.topic.trim(),
              content: item.content.trim()
            };
            saveFolioKnowledge(newItem);
            savedItems.push(newItem);
          }
        }
      }

      if (resultData.updatedInstructions) {
        updateFolioTraining({ customInstructions: resultData.updatedInstructions });
      }

      if (resultData.addedBubble) {
        updateFolioTraining({
          greetingBubbles: [...cmsData.folioTraining.greetingBubbles, resultData.addedBubble]
        });
      }

      if (resultData.resumePatch?.availability) {
        updateResume({ availability: resultData.resumePatch.availability });
      }

      const folioTurn: TrainerChatTurn = {
        id: `folio-${Date.now()}`,
        role: 'folio',
        text: resultData.reply || 'Saved to Folio knowledge vault.',
        addedItems: savedItems,
        source: resultData.source || 'gemini-3.1-flash-lite',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setTrainerChat((prev) => [...prev, folioTurn]);
      if (savedItems.length > 0) {
        showToast(`Folio learned ${savedItems.length} new knowledge item${savedItems.length > 1 ? 's' : ''}`);
      } else if (resultData.updatedInstructions || resultData.addedBubble || resultData.resumePatch) {
        showToast('Folio configuration updated');
      }
    } finally {
      setIsTrainingBusy(false);
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const isValid = verifyPasscode(passcodeInput, cmsData.adminPasscodeHash);
    if (isValid) {
      setIsAdminUnlocked(true);
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError('Invalid passcode. Authenticate via terminal or enter your valid key.');
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(cmsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cmsData.owner.handle}-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CMS JSON backup');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = importJSON(reader.result);
        if (ok) {
          showToast('Successfully imported CMS dataset');
        } else {
          showToast('Import failed: invalid JSON format');
        }
      }
    };
    reader.readAsText(file);
  };

  const createBlankProject = (): ProjectDossier => ({
    id: `p-${Date.now().toString().slice(-4)}`,
    slug: `project-${Date.now().toString().slice(-4)}`,
    title: 'New Security & Cloud Dossier',
    subtitle: 'Short architectural summary',
    status: 'Completed',
    statusNote: 'Verified in lab',
    domain: 'cloud',
    year: new Date().getFullYear().toString(),
    tools: ['AWS', 'Terraform', 'Linux'],
    standards: ['CIS AWS Benchmark', 'IAM Least Privilege'],
    outcomeMetric: 'Automated baseline hardening with zero public exposure',
    context: 'Independent security engineering lab',
    role: 'Security Engineer',
    problem: 'What security or infrastructure challenge prompted this work?',
    threatModelNotes: 'Primary attack vectors and trust boundaries.',
    approach: 'How the architecture and controls were implemented.',
    findings: [],
    controls: ['Strict IAM role scoping', 'Encrypted state storage'],
    automation: 'GitHub Actions workflow validation',
    lessons: 'Key engineering takeaway from building this lab.',
    externalUrl: `https://github.com/${cmsData.owner.handle}`,
    codeSnippet: {
      language: 'hcl',
      filename: 'main.tf',
      code: '# Example infrastructure snippet\nresource "aws_s3_bucket_public_access_block" "strict" {\n  block_public_acls = true\n}'
    }
  });

  const createBlankNote = (): NotePost => ({
    id: `n-${Date.now().toString().slice(-4)}`,
    slug: `note-${Date.now().toString().slice(-4)}`,
    title: 'New Security Writeup',
    date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    readingTime: '5 min read',
    tags: ['Cloud Security', 'Linux'],
    summary: 'Concise summary of the technical walkthrough or lab findings.',
    externalUrl: `https://medium.com/@${cmsData.owner.handle}`,
    sections: [
      {
        heading: '1. Overview & Lab Objective',
        body: 'First section of your technical writeup.'
      },
      {
        heading: '2. Implementation & Takeaways',
        body: 'Second section detailing commands, root cause, and remediation.'
      }
    ]
  });

  if (!isAdminUnlocked) {
    return (
      <main className="min-h-screen pt-24 pb-24 px-4 sm:px-8 max-w-[520px] mx-auto flex flex-col justify-center">
        <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block">
                Restricted Workspace
              </span>
              <h1 className="font-display text-xl font-bold text-[var(--text-main)]">
                Studio Authentication
              </h1>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-6">
            Enter your secret administrator passcode to unlock the portfolio studio, custom theme builder, and conversational AI trainer.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                Passcode
              </label>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter secret passcode..."
                autoFocus
                className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none font-mono"
              />
              {authError && (
                <p className="text-xs text-red-400 font-mono mt-2">{authError}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onExitAdmin}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                ← Return to Portfolio
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-95 transition-opacity"
              >
                Unlock Studio
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  const unreadCount = cmsData.submissions.filter((m) => !m.read).length;
  const currentThemeMode: ThemeMode = activeTheme || cmsData.defaultTheme || 'liquid';
  const customTheme = cmsData.customTheme || DEFAULT_CUSTOM_THEME;

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number | string }>;
  }> = [
    {
      groupLabel: 'Studio & Intelligence',
      items: [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'theme',
          label: 'Theme Studio',
          icon: <Palette className="w-4 h-4" />,
          badge: currentThemeMode === 'custom' ? 'Custom' : undefined
        },
        {
          id: 'folio',
          label: 'Folio AI Trainer',
          icon: <Sparkles className="w-4 h-4" />,
          badge: cmsData.folioTraining.knowledgeItems.length
        }
      ]
    },
    {
      groupLabel: 'Portfolio Content',
      items: [
        {
          id: 'projects',
          label: 'Projects',
          icon: <Briefcase className="w-4 h-4" />,
          badge: cmsData.projects.length
        },
        { id: 'resume', label: 'CV & Resume', icon: <FileBadge className="w-4 h-4" /> },
        {
          id: 'notes',
          label: 'Notes & Writeups',
          icon: <FileText className="w-4 h-4" />,
          badge: cmsData.notes.length
        },
        { id: 'skills', label: 'Skills & Science', icon: <Cpu className="w-4 h-4" /> }
      ]
    },
    {
      groupLabel: 'Identity & Visitors',
      items: [
        { id: 'profile', label: 'Identity & Security', icon: <User className="w-4 h-4" /> },
        {
          id: 'inbox',
          label: 'Inbox & Feedback',
          icon: <Mail className="w-4 h-4" />,
          badge: unreadCount || undefined
        }
      ]
    }
  ];

  return (
    <main className="min-h-screen pt-20 pb-24 px-4 sm:px-8 max-w-[1380px] mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--accent)] text-[var(--text-main)] shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-mono text-xs">{toastMessage}</span>
        </div>
      )}

      {/* Top Studio Header Bar */}
      <header className="glass-card border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                Portfolio Control Studio
              </span>
              <span className="text-[var(--text-muted)]">•</span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                Instant Live Sync
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-main)] tracking-tight">
              {cmsData.owner.name} — Studio Workspace
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
            title="Download full JSON backup"
          >
            <Download className="w-3.5 h-3.5" />
            Backup JSON
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Restore
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button
            onClick={() => {
              setIsAdminUnlocked(false);
              onExitAdmin();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-mono text-[var(--text-main)] transition-colors"
          >
            Lock & View Live Site →
          </button>
        </div>
      </header>

      {/* Two-Column Studio Layout: Clean Categorized Sidebar + Active Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 glass-card border border-[var(--border-subtle)] rounded-2xl p-4 space-y-5 lg:sticky lg:top-20">
          {navGroups.map((group) => (
            <div key={group.groupLabel}>
              <div className="px-2.5 mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                {group.groupLabel}
              </div>
              <div className="space-y-1">
                {group.items.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setEditingProject(null);
                        setEditingNote(null);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-mono text-xs transition-all ${
                        isActive
                          ? 'bg-[var(--accent)] text-slate-950 font-semibold shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]/60'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {tab.icon}
                        <span>{tab.label}</span>
                      </span>
                      {tab.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                            isActive
                              ? 'bg-slate-950/20 text-slate-950'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-3 border-t border-[var(--border-subtle)] px-2">
            <button
              onClick={() => {
                resetToDefaults();
                showToast('Reset CMS content to defaults (passcode preserved)');
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-muted)] hover:text-amber-400 hover:border-amber-400/40 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Content Defaults
            </button>
          </div>
        </aside>

        {/* Main Workspace Column */}
        <section className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Clean Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <button
                  onClick={() => setActiveTab('projects')}
                  className="text-left p-5 rounded-2xl glass-card border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Projects
                  </span>
                  <div className="font-display text-2xl font-bold text-[var(--text-main)]">
                    {cmsData.projects.length}
                  </div>
                  <span className="font-mono text-[11px] text-[var(--accent)] mt-1 block">
                    Manage Dossiers →
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('folio')}
                  className="text-left p-5 rounded-2xl glass-card border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Folio AI Brain
                  </span>
                  <div className="font-display text-2xl font-bold text-[var(--text-main)]">
                    {cmsData.folioTraining.knowledgeItems.length}
                  </div>
                  <span className="font-mono text-[11px] text-[var(--accent)] mt-1 block">
                    Talk to Folio to train →
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('theme')}
                  className="text-left p-5 rounded-2xl glass-card border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Active Theme
                  </span>
                  <div className="font-display text-xl font-bold text-[var(--text-main)] capitalize truncate">
                    {currentThemeMode === 'liquid'
                      ? 'Liquid Glass'
                      : currentThemeMode === 'custom'
                      ? customTheme.name
                      : currentThemeMode}
                  </div>
                  <span className="font-mono text-[11px] text-[var(--accent)] mt-1 block">
                    Open Theme Studio →
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('inbox')}
                  className="text-left p-5 rounded-2xl glass-card border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Visitor Inbox
                  </span>
                  <div className="font-display text-2xl font-bold text-[var(--text-main)]">
                    {cmsData.submissions.length + (cmsData.feedbacks || []).length}
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400 mt-1 block">
                    {unreadCount} unread messages →
                  </span>
                </button>
              </div>

              {/* Quick Studio Shortcuts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Conversational AI Quick Card */}
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Gemini Flash-Lite AI Trainer
                      </span>
                      <span className="font-mono text-[10px] text-emerald-400">● Online</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[var(--text-main)] mb-2">
                      Train Folio by Talking Naturally
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">
                      Instead of filling out rigid forms, tell <span className="font-mono text-[var(--text-main)]">folio</span> facts in plain English — like new skills, availability, or how to answer visitor questions.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('folio');
                      setFolioSubTab('chat-trainer');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-95 transition-opacity"
                  >
                    Open Conversational AI Trainer →
                  </button>
                </div>

                {/* Custom Theme Studio Quick Card */}
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5" />
                        Bespoke Theme Engine
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        Liquid Glass + Custom Studio
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[var(--text-main)] mb-2">
                      Custom Theme Builder & Liquid Glass
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">
                      Switch between Apple Liquid Glass, Obsidian Dark, Daylight Paper, or craft your own custom palette, blur optics, and card curvature.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('theme')}
                    className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-[var(--text-main)] font-mono text-xs uppercase tracking-wider font-medium transition-colors"
                  >
                    Customize Theme Tokens →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. THEME STUDIO (CUSTOM THEME BUILDER) TAB */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              {/* Global Theme Mode Selector */}
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block mb-1">
                      Global Portfolio Aesthetic
                    </span>
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Active Theme Mode
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    Applies immediately across the entire site
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {(
                    [
                      {
                        id: 'liquid',
                        title: 'Apple Liquid Glass',
                        sub: 'Specular refraction & translucent depth'
                      },
                      {
                        id: 'dark',
                        title: 'Obsidian Dark',
                        sub: 'Precision matte carbon & crisp contrast'
                      },
                      {
                        id: 'paper',
                        title: 'Daylight Paper',
                        sub: 'Warm architectural alabaster & ink'
                      },
                      {
                        id: 'custom',
                        title: 'Custom Studio',
                        sub: `Your bespoke token build (${customTheme.name})`
                      }
                    ] as const
                  ).map((item) => {
                    const isSelected = currentThemeMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectGlobalTheme(item.id)}
                        className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)]/10 shadow-sm'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)]/60 hover:border-[var(--accent)]/50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-display text-sm font-semibold text-[var(--text-main)]">
                              {item.title}
                            </span>
                            {isSelected && (
                              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                            {item.sub}
                          </p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-[var(--border-subtle)] font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                          {isSelected ? 'Active Theme' : 'Activate →'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Studio Starter Presets */}
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block mb-1">
                      Curated Design Systems
                    </span>
                    <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                      1-Click Studio Theme Presets
                    </h3>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    Load a hand-tuned palette into the Custom Theme Builder below
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {STUDIO_THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 hover:border-[var(--accent)] transition-all text-left group"
                    >
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <span
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.bgPage }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.bgSurface }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.accent }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.accentSecondary }}
                        />
                      </div>
                      <div className="font-display text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                        {preset.name}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">
                        Blur {preset.glassBlurPx}px • Radius {preset.cardRadiusPx}px
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Fine-Grained Custom Theme Builder */}
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] flex items-center gap-1.5 mb-1">
                      <Sliders className="w-3.5 h-3.5" />
                      Custom Theme Builder
                    </span>
                    <h3 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Fine-Tune Every Surface, Color & Optical Token
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customTheme.name}
                      onChange={(e) => handleUpdateCustomThemeToken({ name: e.target.value })}
                      placeholder="Theme Name"
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-1.5 text-xs font-mono text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSelectGlobalTheme('custom')}
                      className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      {currentThemeMode === 'custom' ? 'Live Now ✓' : 'Activate Custom'}
                    </button>
                  </div>
                </div>

                {/* Color Architecture Grid */}
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-3">
                    1. Color Tokens
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(
                      [
                        { key: 'bgPage', label: 'Page Canvas Background' },
                        { key: 'bgSurface', label: 'Card / Glass Surface' },
                        { key: 'bgElevated', label: 'Elevated Modal / Hover' },
                        { key: 'textMain', label: 'Primary Typography' },
                        { key: 'textMuted', label: 'Secondary / Muted Text' },
                        { key: 'accent', label: 'Primary Accent Color' },
                        { key: 'accentSecondary', label: 'Secondary Highlight' }
                      ] as const
                    ).map((token) => (
                      <div
                        key={token.key}
                        className="p-3.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-3"
                      >
                        <div>
                          <label className="block text-xs font-medium text-[var(--text-main)]">
                            {token.label}
                          </label>
                          <input
                            type="text"
                            value={customTheme[token.key]}
                            onChange={(e) =>
                              handleUpdateCustomThemeToken({ [token.key]: e.target.value })
                            }
                            className="mt-1 w-24 bg-transparent font-mono text-[11px] text-[var(--text-muted)] border-b border-[var(--border-subtle)] focus:border-[var(--accent)] outline-none"
                          />
                        </div>
                        <input
                          type="color"
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(customTheme[token.key])
                              ? customTheme[token.key]
                              : '#38bdf8'
                          }
                          onChange={(e) =>
                            handleUpdateCustomThemeToken({ [token.key]: e.target.value })
                          }
                          className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-[var(--border-subtle)]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Glass & Spatial Optics Sliders */}
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-3">
                    2. Optical Glass & Geometry Parameters
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">Backdrop Blur</span>
                        <span className="font-mono text-[var(--accent)]">
                          {customTheme.glassBlurPx}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={64}
                        step={2}
                        value={customTheme.glassBlurPx}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ glassBlurPx: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">
                          Glass Saturation
                        </span>
                        <span className="font-mono text-[var(--accent)]">
                          {customTheme.glassSaturation}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={100}
                        max={260}
                        step={5}
                        value={customTheme.glassSaturation}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ glassSaturation: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">
                          Surface Opacity
                        </span>
                        <span className="font-mono text-[var(--accent)]">
                          {Math.round(customTheme.surfaceOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.35}
                        max={0.98}
                        step={0.03}
                        value={customTheme.surfaceOpacity}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ surfaceOpacity: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">
                          Card Corner Radius
                        </span>
                        <span className="font-mono text-[var(--accent)]">
                          {customTheme.cardRadiusPx}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={32}
                        step={2}
                        value={customTheme.cardRadiusPx}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ cardRadiusPx: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">
                          Specular Border Alpha
                        </span>
                        <span className="font-mono text-[var(--accent)]">
                          {Math.round(customTheme.borderAlpha * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.04}
                        max={0.35}
                        step={0.02}
                        value={customTheme.borderAlpha}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ borderAlpha: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-main)] font-medium">
                          Fluid Cursor Aura Intensity
                        </span>
                        <span className="font-mono text-[var(--accent)]">
                          {Math.round(customTheme.ambientGlow)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={customTheme.ambientGlow}
                        onChange={(e) =>
                          handleUpdateCustomThemeToken({ ambientGlow: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. FOLIO AI TRAINER TAB (CONVERSATIONAL AI + VAULT) */}
          {activeTab === 'folio' && (
            <div className="space-y-6">
              {/* Sub-Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 glass-card border border-[var(--border-subtle)] rounded-2xl p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFolioSubTab('chat-trainer')}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                      folioSubTab === 'chat-trainer'
                        ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    Talk to Train (Gemini Light)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFolioSubTab('vault')}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                      folioSubTab === 'vault'
                        ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Knowledge Vault ({cmsData.folioTraining.knowledgeItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFolioSubTab('persona')}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                      folioSubTab === 'persona'
                        ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Persona & Greeting Bubbles
                  </button>
                </div>

                <span className="font-mono text-[10px] text-emerald-400 px-2.5 py-1 rounded-lg bg-[var(--bg-page)]/60 border border-[var(--border-subtle)]">
                  ● Gemini 3.1 Flash-Lite Ready
                </span>
              </div>

              {/* SUBTAB A: CONVERSATIONAL AI TRAINER */}
              {folioSubTab === 'chat-trainer' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block mb-1">
                      Conversational Knowledge Ingestion
                    </span>
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Train Folio by Talking to It
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Tell Folio any new fact, career update, project detail, or behavioral rule in plain English. The backend Gemini Flash-Lite model extracts and permanently stores structured knowledge in Folio&apos;s brain.
                    </p>
                  </div>

                  {/* 1-Click Example Training Prompts */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
                      Try saying:
                    </span>
                    {[
                      'Remember that I am available for remote Cloud Security & DevSecOps roles starting immediately.',
                      'When visitors ask about my favorite cloud stack, tell them I specialize in AWS, Terraform, and GitHub Actions.',
                      'Add a corner bubble: Ask me about Emrul’s AWS Terraform & OWASP security labs!'
                    ].map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendTrainerMessage(sample)}
                        className="text-left text-[11px] font-mono px-2.5 py-1.5 rounded-lg bg-[var(--bg-page)]/70 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] transition-colors"
                      >
                        &ldquo;{sample.slice(0, 62)}...&rdquo;
                      </button>
                    ))}
                  </div>

                  {/* Chat Transcript Box */}
                  <div className="h-[340px] overflow-y-auto rounded-xl bg-[var(--bg-page)]/75 border border-[var(--border-subtle)] p-4 space-y-4">
                    {trainerChat.map((turn) => (
                      <div
                        key={turn.id}
                        className={`flex flex-col ${
                          turn.role === 'admin' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1 px-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                            {turn.role === 'admin' ? 'You (Owner)' : 'folio Trainer'}
                          </span>
                          <span className="font-mono text-[9px] text-[var(--text-muted)]">
                            {turn.timestamp}
                          </span>
                        </div>
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                            turn.role === 'admin'
                              ? 'bg-[var(--accent)] text-slate-950 font-medium rounded-br-sm'
                              : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-main)] rounded-bl-sm'
                          }`}
                        >
                          <p>{turn.text}</p>
                          {turn.addedItems && turn.addedItems.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] space-y-2">
                              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 block">
                                ✓ Saved to Knowledge Vault:
                              </span>
                              {turn.addedItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="p-2.5 rounded-lg bg-[var(--bg-page)]/70 border border-[var(--border-subtle)]"
                                >
                                  <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                                    {item.topic}
                                  </div>
                                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                    {item.content}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {isTrainingBusy && (
                      <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)] px-2">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] animate-spin" />
                        Folio is extracting & indexing your knowledge...
                      </div>
                    )}
                    <div ref={trainerEndRef} />
                  </div>

                  {/* Trainer Input Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendTrainerMessage();
                    }}
                    className="flex gap-2.5"
                  >
                    <input
                      type="text"
                      value={trainerInput}
                      onChange={(e) => setTrainerInput(e.target.value)}
                      placeholder="Tell folio something to learn or remember about you..."
                      className="flex-1 bg-[var(--bg-page)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-4 py-3 text-xs text-[var(--text-main)] outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!trainerInput.trim() || isTrainingBusy}
                      className="px-5 py-3 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-95 disabled:opacity-40 transition-opacity inline-flex items-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Teach Folio
                    </button>
                  </form>
                </div>
              )}

              {/* SUBTAB B: STRUCTURED KNOWLEDGE VAULT */}
              {folioSubTab === 'vault' && (
                <div className="space-y-6">
                  {/* Manual Add Entry Card */}
                  <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6">
                    <h3 className="font-display text-base font-bold text-[var(--text-main)] mb-4">
                      Add Structured Q&A Entry Manually
                    </h3>
                    <div className="mb-4">
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Topic / Question Trigger
                      </label>
                      <input
                        type="text"
                        value={newKnowledge.topic}
                        onChange={(e) =>
                          setNewKnowledge({ ...newKnowledge, topic: e.target.value })
                        }
                        placeholder="e.g. Work Availability & Relocation"
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div className="mb-4">
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Knowledge Content Folio Should Provide
                      </label>
                      <textarea
                        rows={3}
                        value={newKnowledge.content}
                        onChange={(e) =>
                          setNewKnowledge({ ...newKnowledge, content: e.target.value })
                        }
                        placeholder="Write the exact facts Folio should use..."
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newKnowledge.topic.trim() || !newKnowledge.content.trim()) return;
                        saveFolioKnowledge({
                          id: `fk-${Date.now()}`,
                          topic: newKnowledge.topic.trim(),
                          content: newKnowledge.content.trim()
                        });
                        setNewKnowledge({ topic: '', content: '' });
                        showToast('Added entry to Folio Knowledge Vault');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Save Knowledge Item
                    </button>
                  </div>

                  {/* Existing Knowledge Items List */}
                  <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-3">
                    <h3 className="font-display text-base font-bold text-[var(--text-main)] mb-2">
                      Trained Knowledge Entries ({cmsData.folioTraining.knowledgeItems.length})
                    </h3>
                    {cmsData.folioTraining.knowledgeItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <input
                            type="text"
                            value={item.topic}
                            onChange={(e) =>
                              saveFolioKnowledge({ ...item, topic: e.target.value })
                            }
                            className="font-display text-sm font-semibold text-[var(--accent)] bg-transparent border-b border-transparent focus:border-[var(--accent)] outline-none flex-1"
                          />
                          <button
                            onClick={() => {
                              removeFolioKnowledge(item.id);
                              showToast('Removed knowledge item');
                            }}
                            className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                            title="Delete item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.content}
                          onChange={(e) =>
                            saveFolioKnowledge({ ...item, content: e.target.value })
                          }
                          className="w-full text-xs text-[var(--text-main)] bg-[var(--bg-surface)]/50 border border-[var(--border-subtle)] rounded-lg p-2.5 outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB C: PERSONA & CORNER GREETING BUBBLES */}
              {folioSubTab === 'persona' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-6">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1.5">
                      System Persona & Behavioral Directives
                    </label>
                    <textarea
                      rows={3}
                      value={cmsData.folioTraining.customInstructions}
                      onChange={(e) =>
                        updateFolioTraining({ customInstructions: e.target.value })
                      }
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)] leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                      Ambient Corner Typing Phrases
                    </label>
                    <div className="space-y-2 mb-3">
                      {cmsData.folioTraining.greetingBubbles.map((phrase, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={phrase}
                            onChange={(e) => {
                              const next = [...cmsData.folioTraining.greetingBubbles];
                              next[idx] = e.target.value;
                              updateFolioTraining({ greetingBubbles: next });
                            }}
                            className="flex-1 bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = cmsData.folioTraining.greetingBubbles.filter(
                                (_, i) => i !== idx
                              );
                              updateFolioTraining({ greetingBubbles: next });
                            }}
                            className="p-2 text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCornerPhrase}
                        onChange={(e) => setNewCornerPhrase(e.target.value)}
                        placeholder="Add a new ambient corner phrase..."
                        className="flex-1 bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newCornerPhrase.trim()) return;
                          updateFolioTraining({
                            greetingBubbles: [
                              ...cmsData.folioTraining.greetingBubbles,
                              newCornerPhrase.trim()
                            ]
                          });
                          setNewCornerPhrase('');
                          showToast('Added corner phrase');
                        }}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                      Quick Starter Question Chips
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {cmsData.folioTraining.starterPrompts.map((prompt, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-main)]"
                        >
                          {prompt}
                          <button
                            type="button"
                            onClick={() => {
                              const next = cmsData.folioTraining.starterPrompts.filter(
                                (_, i) => i !== idx
                              );
                              updateFolioTraining({ starterPrompts: next });
                            }}
                            className="text-[var(--text-muted)] hover:text-red-400"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newStarterPrompt}
                        onChange={(e) => setNewStarterPrompt(e.target.value)}
                        placeholder="Add a starter question chip..."
                        className="flex-1 bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newStarterPrompt.trim()) return;
                          updateFolioTraining({
                            starterPrompts: [
                              ...cmsData.folioTraining.starterPrompts,
                              newStarterPrompt.trim()
                            ]
                          });
                          setNewStarterPrompt('');
                          showToast('Added starter prompt');
                        }}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. IDENTITY & SECURITY TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-6">
                <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                  Owner Identity & Portrait
                </h2>

                {/* Profile Photo Upload */}
                <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                      {cmsData.owner.avatarUrl ? (
                        <img
                          src={cmsData.owner.avatarUrl}
                          alt={cmsData.owner.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-[var(--text-muted)]" />
                      )}
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block">
                        Hero Portrait
                      </span>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        Upload a portrait image or paste an image URL below.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer">
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Core Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.name}
                      onChange={(e) => updateOwner({ name: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Handle
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.handle}
                      onChange={(e) => updateOwner({ handle: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Role Headline
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.headline}
                      onChange={(e) => updateOwner({ headline: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.location}
                      onChange={(e) => updateOwner({ location: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Contact Email
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.emailScrambled}
                      onChange={(e) => updateOwner({ emailScrambled: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Positioning Statement
                    </label>
                    <input
                      type="text"
                      value={cmsData.owner.positioning}
                      onChange={(e) => updateOwner({ positioning: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                    Hero Tagline / Subheadline
                  </label>
                  <textarea
                    rows={2}
                    value={cmsData.owner.heroSubheadline}
                    onChange={(e) => updateOwner({ heroSubheadline: e.target.value })}
                    className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {/* Secret Passcode Update Card */}
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-[var(--accent)]" />
                  <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                    Update Terminal Secret Passcode (SHA-256 Hashed)
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Changing your secret code immediately invalidates the old code everywhere and stores only a SHA-256 cryptographic hash.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      New Secret Code
                    </label>
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="New secret code..."
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Confirm Code
                    </label>
                    <input
                      type="password"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Confirm code..."
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (newPass.trim().length < 4) {
                        showToast('Passcode must be at least 4 characters');
                        return;
                      }
                      if (newPass !== confirmPass) {
                        showToast('Passcodes do not match');
                        return;
                      }
                      updatePasscode(newPass.trim());
                      setNewPass('');
                      setConfirmPass('');
                      showToast('Secret passcode updated & old code invalidated');
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    Update Secret Code
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. CV & RESUME TAB */}
          {activeTab === 'resume' && (
            <div className="space-y-6">
              {/* Sub-tabs for clean organization */}
              <div className="flex flex-wrap items-center gap-1.5 glass-card border border-[var(--border-subtle)] rounded-2xl p-3">
                {(
                  [
                    { id: 'document', label: 'Summary & PDF File', icon: <FileBadge className="w-3.5 h-3.5" /> },
                    { id: 'experience', label: `Experience (${cmsData.owner.experience.length})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
                    { id: 'education', label: `Education (${cmsData.owner.education.length})`, icon: <GraduationCap className="w-3.5 h-3.5" /> },
                    { id: 'certifications', label: `Credentials (${cmsData.owner.certifications.length})`, icon: <Award className="w-3.5 h-3.5" /> }
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setResumeSubTab(sub.id)}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                      resumeSubTab === sub.id
                        ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {sub.icon}
                    {sub.label}
                  </button>
                ))}
              </div>

              {resumeSubTab === 'document' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        CV Title
                      </label>
                      <input
                        type="text"
                        value={cmsData.resume.title}
                        onChange={(e) => updateResume({ title: e.target.value })}
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Target Role
                      </label>
                      <input
                        type="text"
                        value={cmsData.resume.targetRole}
                        onChange={(e) => updateResume({ targetRole: e.target.value })}
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Availability Status
                      </label>
                      <input
                        type="text"
                        value={cmsData.resume.availability}
                        onChange={(e) => updateResume({ availability: e.target.value })}
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">
                      Executive Summary
                    </label>
                    <textarea
                      rows={3}
                      value={cmsData.resume.summary}
                      onChange={(e) => updateResume({ summary: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] block">
                        Official PDF Resume Attachment
                      </span>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {cmsData.resume.customPdfDataUrl
                          ? `Attached: ${cmsData.resume.customPdfFileName}`
                          : 'No custom PDF uploaded — visitors can still print/export the interactive CV.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer">
                        Upload PDF
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleResumePdfUpload}
                          className="hidden"
                        />
                      </label>
                      {cmsData.resume.customPdfDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateResume({ customPdfDataUrl: '', customPdfFileName: '' })
                          }
                          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)] hover:text-red-400"
                        >
                          Remove PDF
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {resumeSubTab === 'experience' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  <div className="space-y-3">
                    {cmsData.owner.experience.map((exp, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="font-display text-sm font-bold text-[var(--text-main)]">
                            {exp.role} —{' '}
                            <span className="text-[var(--accent)]">{exp.organization}</span>
                          </div>
                          <div className="font-mono text-[11px] text-[var(--text-muted)]">
                            {exp.period} • {exp.badge}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {exp.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateOwner({
                              experience: cmsData.owner.experience.filter((_, i) => i !== idx)
                            })
                          }
                          className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Add Experience Entry
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Role Title"
                        value={newExp.role}
                        onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                        className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Organization"
                        value={newExp.organization}
                        onChange={(e) => setNewExp({ ...newExp, organization: e.target.value })}
                        className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g. 2024 — Present)"
                        value={newExp.period}
                        onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                        className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Badge (e.g. Top 6% Global)"
                        value={newExp.badge}
                        onChange={(e) => setNewExp({ ...newExp, badge: e.target.value })}
                        className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Concise description of responsibilities & achievements"
                      value={newExp.description}
                      onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-main)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newExp.role.trim()) return;
                        updateOwner({
                          experience: [...cmsData.owner.experience, { ...newExp }]
                        });
                        setNewExp({
                          role: '',
                          organization: '',
                          period: '',
                          badge: 'Practice',
                          description: ''
                        });
                        showToast('Added experience entry');
                      }}
                      className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      + Add Experience
                    </button>
                  </div>
                </div>
              )}

              {resumeSubTab === 'education' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  {cmsData.owner.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="font-display text-sm font-bold text-[var(--text-main)]">
                          {edu.degree}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--accent)]">
                          {edu.institution} • {edu.period}
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-1">{edu.details}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateOwner({
                            education: cmsData.owner.education.filter((_, i) => i !== idx)
                          })
                        }
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Degree / Program"
                      value={newEdu.degree}
                      onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Institution"
                      value={newEdu.institution}
                      onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Period"
                      value={newEdu.period}
                      onChange={(e) => setNewEdu({ ...newEdu, period: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newEdu.degree.trim()) return;
                      updateOwner({
                        education: [...cmsData.owner.education, { ...newEdu }]
                      });
                      setNewEdu({ degree: '', institution: '', period: '', details: '' });
                      showToast('Added education entry');
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    + Add Education
                  </button>
                </div>
              )}

              {resumeSubTab === 'certifications' && (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  {cmsData.owner.certifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="font-display text-sm font-bold text-[var(--text-main)]">
                          {cert.title}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--accent)]">
                          {cert.issuer} • {cert.year}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateOwner({
                            certifications: cmsData.owner.certifications.filter(
                              (_, i) => i !== idx
                            )
                          })
                        }
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Certification Title"
                      value={newCert.title}
                      onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Issuer"
                      value={newCert.issuer}
                      onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Year"
                      value={newCert.year}
                      onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                      className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCert.title.trim()) return;
                      updateOwner({
                        certifications: [...cmsData.owner.certifications, { ...newCert }]
                      });
                      setNewCert({ title: '', issuer: '', year: '' });
                      showToast('Added credential');
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    + Add Credential
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 6. PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {!editingProject ? (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                        Engineering Project Dossiers ({cmsData.projects.length})
                      </h2>
                      <p className="text-xs text-[var(--text-muted)]">
                        Manage case studies, threat models, and code artifacts.
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingProject(createBlankProject())}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Project
                    </button>
                  </div>

                  <div className="space-y-3">
                    {cmsData.projects.map((project) => (
                      <div
                        key={project.id}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] uppercase text-[var(--accent)]">
                              {project.domain} • {project.year}
                            </span>
                            <h3 className="font-display text-sm font-bold text-[var(--text-main)]">
                              {project.title}
                            </h3>
                          </div>
                          <p className="text-xs text-[var(--text-muted)]">{project.subtitle}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => onPreviewProject(project.slug)}
                            className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                            title="Preview Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingProject({ ...project })}
                            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-main)] hover:border-[var(--accent)] inline-flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => {
                              removeProject(project.id);
                              showToast(`Deleted ${project.title}`);
                            }}
                            className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Editing: {editingProject.title}
                    </h2>
                    <button
                      onClick={() => setEditingProject(null)}
                      className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={editingProject.title}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, title: e.target.value })
                        }
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                        Domain
                      </label>
                      <select
                        value={editingProject.domain}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            domain: e.target.value as DomainTag
                          })
                        }
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                      >
                        <option value="cloud">cloud</option>
                        <option value="appsec">appsec</option>
                        <option value="pentest">pentest</option>
                        <option value="devsecops">devsecops</option>
                        <option value="research">research</option>
                        <option value="networking">networking</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                        Status
                      </label>
                      <select
                        value={editingProject.status}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            status: e.target.value as ProjectStatus
                          })
                        }
                        className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                      >
                        <option value="Completed">Completed</option>
                        <option value="In progress">In progress</option>
                        <option value="Planned">Planned</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={editingProject.subtitle}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, subtitle: e.target.value })
                      }
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                      Outcome Metric
                    </label>
                    <input
                      type="text"
                      value={editingProject.outcomeMetric}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, outcomeMetric: e.target.value })
                      }
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                      Approach & Architecture
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.approach}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, approach: e.target.value })
                      }
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                      Tools & Stack (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editingProject.tools.join(', ')}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          tools: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                        })
                      }
                      className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                    />
                  </div>

                  <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      onClick={() => {
                        saveProject(editingProject);
                        setEditingProject(null);
                        showToast('Saved project dossier');
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      <Check className="w-4 h-4" /> Save Project
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. NOTES & WRITEUPS TAB */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              {!editingNote ? (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Field Notes & Writeups ({cmsData.notes.length})
                    </h2>
                    <button
                      onClick={() => setEditingNote(createBlankNote())}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Note
                    </button>
                  </div>

                  <div className="space-y-3">
                    {cmsData.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
                            {note.date} • {note.readingTime}
                          </span>
                          <h3 className="font-display text-sm font-bold text-[var(--text-main)]">
                            {note.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingNote({ ...note })}
                            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-main)]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              removeNote(note.id);
                              showToast('Deleted note');
                            }}
                            className="p-2 text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      Edit Note
                    </h2>
                    <button
                      onClick={() => setEditingNote(null)}
                      className="text-xs font-mono text-[var(--text-muted)]"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    value={editingNote.title}
                    onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                    className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                  />
                  <textarea
                    rows={3}
                    value={editingNote.summary}
                    onChange={(e) =>
                      setEditingNote({
                        ...editingNote,
                        summary: e.target.value
                      })
                    }
                    className="w-full bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs text-[var(--text-main)] outline-none"
                  />
                  <button
                    onClick={() => {
                      saveNote(editingNote);
                      setEditingNote(null);
                      showToast('Saved note');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    Save Note
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 8. SKILLS & SCIENCE TAB */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                  Technical Skills Matrix ({cmsData.skills.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Skill Area (e.g. Docker)"
                    value={newSkill.area}
                    onChange={(e) => setNewSkill({ ...newSkill, area: e.target.value })}
                    className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                  />
                  <select
                    value={newSkill.category}
                    onChange={(e) =>
                      setNewSkill({
                        ...newSkill,
                        category: e.target.value as SkillItem['category']
                      })
                    }
                    className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] font-mono outline-none"
                  >
                    <option value="Cloud & Infrastructure">Cloud & Infrastructure</option>
                    <option value="Application & Offensive Security">
                      Application & Offensive Security
                    </option>
                    <option value="DevSecOps & Automation">DevSecOps & Automation</option>
                    <option value="Networking & Foundations">Networking & Foundations</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Context note"
                    value={newSkill.note}
                    onChange={(e) => setNewSkill({ ...newSkill, note: e.target.value })}
                    className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!newSkill.area.trim()) return;
                      saveSkill({ ...newSkill, id: `sk-${Date.now()}` });
                      setNewSkill({ ...newSkill, area: '', note: '' });
                      showToast('Added skill');
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    + Add Skill
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {cmsData.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-main)]">
                          {skill.area}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">
                          {skill.category} • {skill.level}
                        </div>
                      </div>
                      <button
                        onClick={() => removeSkill(skill.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Zooniverse Citizen Science */}
              <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                  Zooniverse Citizen Science ({cmsData.zooniverseProjects.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Project Name"
                    value={newZooniverse.name}
                    onChange={(e) => setNewZooniverse({ ...newZooniverse, name: e.target.value })}
                    className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Discipline"
                    value={newZooniverse.discipline}
                    onChange={(e) =>
                      setNewZooniverse({ ...newZooniverse, discipline: e.target.value })
                    }
                    className="bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!newZooniverse.name.trim()) return;
                      saveZooniverse({ ...newZooniverse, id: `zn-${Date.now()}` });
                      setNewZooniverse({
                        ...newZooniverse,
                        name: '',
                        discipline: '',
                        contribution: ''
                      });
                      showToast('Added research entry');
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-slate-950 font-mono text-xs uppercase tracking-wider font-semibold"
                  >
                    + Add Research
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cmsData.zooniverseProjects.map((zp) => (
                    <div
                      key={zp.id}
                      className="p-3.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-main)]">
                          {zp.name}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--accent)]">
                          {zp.discipline}
                        </div>
                      </div>
                      <button
                        onClick={() => removeZooniverse(zp.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 9. INBOX & FEEDBACK TAB */}
          {activeTab === 'inbox' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 glass-card border border-[var(--border-subtle)] rounded-2xl p-3">
                <button
                  onClick={() => setInboxSubTab('messages')}
                  className={`px-4 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                    inboxSubTab === 'messages'
                      ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Direct Dispatches ({cmsData.submissions.length})
                </button>
                <button
                  onClick={() => setInboxSubTab('feedback')}
                  className={`px-4 py-2 rounded-xl font-mono text-xs transition-all flex items-center gap-2 ${
                    inboxSubTab === 'feedback'
                      ? 'bg-[var(--accent)] text-slate-950 font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  Visitor Recommendations ({(cmsData.feedbacks || []).length})
                </button>
              </div>

              {inboxSubTab === 'messages' ? (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-3">
                  {cmsData.submissions.length === 0 ? (
                    <p className="text-xs font-mono text-[var(--text-muted)] py-8 text-center">
                      No visitor dispatches yet.
                    </p>
                  ) : (
                    cmsData.submissions.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold text-[var(--text-main)]">
                              {msg.name}
                            </span>
                            <span className="font-mono text-xs text-[var(--accent)]">
                              &lt;{msg.email}&gt;
                            </span>
                            {!msg.read && (
                              <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-slate-950 font-mono text-[9px] uppercase font-semibold">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-1">{msg.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!msg.read && (
                            <button
                              onClick={() => markMessageRead(msg.id)}
                              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-main)]"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => removeMessage(msg.id)}
                            className="p-2 text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="glass-card border border-[var(--border-subtle)] rounded-2xl p-6 space-y-3">
                  {(cmsData.feedbacks || []).length === 0 ? (
                    <p className="text-xs font-mono text-[var(--text-muted)] py-8 text-center">
                      No visitor recommendations submitted yet.
                    </p>
                  ) : (
                    (cmsData.feedbacks || []).map((fb) => (
                      <div
                        key={fb.id}
                        className="p-4 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold text-[var(--text-main)]">
                              {fb.name}
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">
                              ({fb.category})
                            </span>
                            <span className="flex items-center text-amber-400">
                              {Array.from({ length: fb.rating }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-current" />
                              ))}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            &ldquo;{fb.message}&rdquo;
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => toggleFeedbackVisibility(fb.id)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                              fb.featured
                                ? 'border-emerald-400/40 text-emerald-400'
                                : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                            }`}
                          >
                            {fb.featured ? 'Featured' : 'Hidden'}
                          </button>
                          <button
                            onClick={() => removeFeedback(fb.id)}
                            className="p-2 text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
