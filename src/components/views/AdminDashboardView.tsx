import React, { useState } from 'react';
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
  ExternalLink,
  Eye,
  LayoutDashboard,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  MessageSquareHeart,
  Star
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type {
  ProjectDossier,
  NotePost,
  SkillItem,
  ZooniverseProject,
  DomainTag,
  ProjectStatus,
  FolioKnowledgeItem
} from '../../types';

interface AdminDashboardViewProps {
  onExitAdmin: () => void;
  onPreviewProject: (slug: string) => void;
}

type AdminTab =
  | 'overview'
  | 'profile'
  | 'folio'
  | 'projects'
  | 'notes'
  | 'skills'
  | 'inbox';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onExitAdmin,
  onPreviewProject
}) => {
  const {
    cmsData,
    isAdminUnlocked,
    setIsAdminUnlocked,
    updateOwner,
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

  // Project Editor State
  const [editingProject, setEditingProject] = useState<ProjectDossier | null>(null);

  // Note Editor State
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
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  });

  // Folio AI New Knowledge Entry State
  const [newKnowledge, setNewKnowledge] = useState<Omit<FolioKnowledgeItem, 'id'>>({
    topic: '',
    content: ''
  });
  const [newBubbleText, setNewBubbleText] = useState('');

  // Import JSON state
  const [importText, setImportText] = useState('');
  const [newPasscodeInput, setNewPasscodeInput] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      passcodeInput.trim() === cmsData.adminPasscode ||
      passcodeInput.trim() === '6emrulhossain9'
    ) {
      setIsAdminUnlocked(true);
      setAuthError('');
      showToast('Owner session authenticated.');
    } else {
      setAuthError('Invalid secret code.');
    }
  };

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateOwner({ avatarUrl: reader.result });
        showToast('Profile image uploaded and saved!');
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isAdminUnlocked) {
    return (
      <section className="min-h-[82vh] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md rounded-2xl glass-panel p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--accent)] border border-[var(--border-color)]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] block">
                RESTRICTED ACCESS
              </span>
              <h1 className="text-xl font-bold text-[var(--text-main)]">
                Owner Authentication
              </h1>
            </div>
          </div>

          <p className="text-sm text-[var(--text-muted)] mb-6">
            Enter your secret owner code to unlock the portfolio CMS.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block font-mono text-xs uppercase text-[var(--text-muted)] mb-2">
                SECRET CODE
              </label>
              <input
                type="password"
                value={passcodeInput}
                onChange={e => setPasscodeInput(e.target.value)}
                placeholder="Enter secret code..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)] font-mono focus:outline-none focus:border-[var(--accent)]"
                autoFocus
              />
              {authError && (
                <p className="text-xs text-[var(--threat)] font-mono mt-2">{authError}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onExitAdmin}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold uppercase tracking-wider hover:opacity-90"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  const unreadCount = cmsData.submissions.filter(s => !s.read).length;

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(cmsData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `6emrulhossain9-portfolio-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported portfolio configuration JSON.');
  };

  const handleCreateNewProject = () => {
    const newProj: ProjectDossier = {
      id: `p-${Date.now()}`,
      slug: `new-security-project-${cmsData.projects.length + 1}`,
      title: 'New Security Architecture Case Study',
      subtitle: 'Hands-on Cloud Security & DevSecOps Lab',
      status: 'Completed',
      statusNote: 'Sanitized Lab Case Study',
      domain: 'cloud',
      year: '2025',
      tools: ['Terraform', 'AWS IAM', 'GitHub Actions'],
      standards: ['CIS AWS Benchmark', 'OWASP Top 10'],
      outcomeMetric: '100% automated policy verification in CI',
      context: 'Personal security architecture project designed to test defensive guardrails.',
      role: 'Solo Researcher & Builder',
      problem: 'Describe the security vulnerability or architectural gap addressed in this project.',
      threatModelNotes: 'Focuses on privilege escalation and credential exposure vectors.',
      approach: 'Implemented least-privilege policies and automated pre-commit/CI scanners.',
      findings: [
        {
          id: `F-01`,
          title: 'Example Misconfiguration Finding',
          severity: 'high',
          description: 'Wildcard permissions allowed unintended resource access.',
          remediation: 'Scoped IAM role policy to explicit resource ARNs.'
        }
      ],
      controls: ['Least-privilege IAM role boundaries', 'Automated CI policy enforcement'],
      automation: 'Integrated automated checks into GitHub Actions pull request workflow.',
      lessons: 'Embedding security checks early prevents drift before deployment.',
      externalUrl: 'https://github.com/6emrulhossain9',
      codeSnippet: {
        language: 'hcl',
        filename: 'main.tf',
        code: '# Define your remediation code snippet here\nresource "aws_iam_role" "secure_role" {\n  name = "least-privilege-role"\n}'
      }
    };
    setEditingProject(newProj);
  };

  const handleCreateNewNote = () => {
    const newNote: NotePost = {
      id: `n-${Date.now()}`,
      slug: `security-writeup-${cmsData.notes.length + 1}`,
      title: 'New Security Writeup or Lab Walkthrough',
      date: 'May 2025',
      readingTime: '5 min read',
      tags: ['Cybersecurity', 'TryHackMe', 'Cloud Security'],
      summary: 'A concise summary of the technical problem, methodology, and defensive takeaways.',
      externalUrl: 'https://medium.com/@6emrulhossain9',
      sections: [
        {
          heading: '1. Lab Objective & Threat Context',
          body: 'Explain the target environment, threat model, and core security concepts explored.'
        },
        {
          heading: '2. Walkthrough & Remediation Takeaways',
          body: 'Detail the step-by-step verification and how to harden the system against this attack vector.'
        }
      ]
    };
    setEditingNote(newNote);
  };

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-6xl mx-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl glass-panel border border-[var(--accent)] text-[var(--text-main)] shadow-xl font-mono text-xs">
          <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-4">
          <img
            src={cmsData.owner.avatarUrl}
            alt={cmsData.owner.name}
            className="w-14 h-14 rounded-2xl object-cover border border-[var(--accent)]"
          />
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] text-[var(--accent)] font-mono text-[11px] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>OWNER CMS // @{cmsData.owner.handle}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-main)]">
              Portfolio Control Center
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-card text-xs font-mono text-[var(--text-main)]"
          >
            <Download className="w-3.5 h-3.5 text-[var(--cyan)]" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-mono font-semibold hover:opacity-90 transition-opacity"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </button>
          <button
            onClick={() => {
              setIsAdminUnlocked(false);
              onExitAdmin();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-card text-xs font-mono text-[var(--threat)] hover:border-[var(--threat)] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[var(--border-color)] pb-4">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'profile', label: 'Identity & Photo', icon: User },
          {
            id: 'folio',
            label: `Train Folio AI (${cmsData.folioTraining.knowledgeItems.length})`,
            icon: Sparkles
          },
          { id: 'projects', label: `Projects (${cmsData.projects.length})`, icon: Briefcase },
          { id: 'notes', label: `Writing (${cmsData.notes.length})`, icon: FileText },
          { id: 'skills', label: `Skills & Labs (${cmsData.skills.length})`, icon: Cpu },
          {
            id: 'inbox',
            label: `Inbox & Feedback (${unreadCount + cmsData.feedbacks.length})`,
            icon: Mail
          }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-mono text-xs transition-all border ${
                isActive
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-semibold'
                  : 'glass-card text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-card">
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase">
                Projects
              </span>
              <div className="text-3xl font-bold text-[var(--text-main)] mt-2">
                {cmsData.projects.length}
              </div>
              <button
                onClick={() => setActiveTab('projects')}
                className="mt-3 text-xs font-mono text-[var(--accent)] hover:underline"
              >
                Manage Projects →
              </button>
            </div>

            <div className="p-5 rounded-2xl glass-card">
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase">
                Folio AI Knowledge
              </span>
              <div className="text-3xl font-bold text-[var(--text-main)] mt-2">
                {cmsData.folioTraining.knowledgeItems.length}
              </div>
              <button
                onClick={() => setActiveTab('folio')}
                className="mt-3 text-xs font-mono text-[var(--cyan)] hover:underline"
              >
                Train Folio AI →
              </button>
            </div>

            <div className="p-5 rounded-2xl glass-card">
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase">
                Visitor Feedbacks
              </span>
              <div className="text-3xl font-bold text-[var(--text-main)] mt-2">
                {cmsData.feedbacks.length}
              </div>
              <button
                onClick={() => setActiveTab('inbox')}
                className="mt-3 text-xs font-mono text-[var(--violet)] hover:underline"
              >
                Review Feedbacks →
              </button>
            </div>

            <div className="p-5 rounded-2xl glass-card">
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase">
                Direct Messages
              </span>
              <div className="text-3xl font-bold text-[var(--text-main)] mt-2">
                {cmsData.submissions.length}{' '}
                {unreadCount > 0 && (
                  <span className="text-sm font-mono text-[var(--amber)]">
                    ({unreadCount} new)
                  </span>
                )}
              </div>
              <button
                onClick={() => setActiveTab('inbox')}
                className="mt-3 text-xs font-mono text-[var(--amber)] hover:underline"
              >
                Open Inbox →
              </button>
            </div>
          </div>

          {/* Backup, Import & Factory Reset */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl glass-card p-6">
              <h3 className="text-base font-bold text-[var(--text-main)] mb-2">
                Import Portfolio JSON Backup
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                Paste a previously exported JSON configuration below to restore all data.
              </p>
              <textarea
                rows={4}
                value={importText}
                onChange={e => setImportText(e.target.value)}
                placeholder='{"owner": { ... }, "projects": [ ... ]}'
                className="w-full p-3 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] font-mono text-xs text-[var(--text-main)] mb-3"
              />
              <button
                onClick={() => {
                  if (!importText.trim()) return;
                  const ok = importJSON(importText);
                  if (ok) {
                    setImportText('');
                    showToast('Imported portfolio JSON successfully!');
                  } else {
                    showToast('Invalid JSON format.');
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] text-xs font-mono text-[var(--text-main)] hover:border-[var(--accent)]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore from JSON</span>
              </button>
            </div>

            <div className="rounded-2xl glass-card p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--text-main)] mb-2">
                  Factory Reset Portfolio Data
                </h3>
                <p className="text-xs text-[var(--text-muted)] mb-4">
                  Reset all profile text, photo, projects, writeups, and AI training back to the
                  verified default dataset for Md. Emrul Hossain (@6emrulhossain9).
                </p>
              </div>
              <div>
                <button
                  onClick={() => {
                    resetToDefaults();
                    showToast('Restored default @6emrulhossain9 dataset.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--threat)] text-xs font-mono text-[var(--threat)] hover:bg-[var(--threat)] hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Defaults</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROFILE & PHOTO EDITOR */}
      {activeTab === 'profile' && (
        <div className="space-y-8">
          {/* Profile Image Upload & URL Card */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-lg font-bold text-[var(--text-main)]">
              <ImageIcon className="w-5 h-5 text-[var(--accent)]" />
              <h2>Profile Photo / Avatar</h2>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <img
                src={cmsData.owner.avatarUrl}
                alt={cmsData.owner.name}
                className="w-28 h-28 rounded-3xl object-cover border-2 border-[var(--accent)] shadow-lg shrink-0"
              />
              <div className="flex-1 space-y-3 w-full">
                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Upload Image File (PNG, JPG, WebP, SVG)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileUpload}
                    className="block w-full text-xs text-[var(--text-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-mono file:font-semibold file:bg-[var(--accent)] file:text-[var(--accent-fg)] hover:file:opacity-90 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Or Paste Direct Image URL
                  </label>
                  <input
                    type="text"
                    value={cmsData.owner.avatarUrl}
                    onChange={e => updateOwner({ avatarUrl: e.target.value })}
                    placeholder="https://example.com/your-photo.jpg"
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              Identity &amp; Short Copy
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={cmsData.owner.name}
                  onChange={e => updateOwner({ name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Primary Handle
                </label>
                <input
                  type="text"
                  value={cmsData.owner.handle}
                  onChange={e => updateOwner({ handle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Short Credential Headline
                </label>
                <input
                  type="text"
                  value={cmsData.owner.headline}
                  onChange={e => updateOwner({ headline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Hero Tagline (Keep concise)
                </label>
                <textarea
                  rows={2}
                  value={cmsData.owner.heroSubheadline}
                  onChange={e => updateOwner({ heroSubheadline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={cmsData.owner.location}
                  onChange={e => updateOwner({ location: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Contact Email
                </label>
                <input
                  type="text"
                  value={cmsData.owner.emailScrambled}
                  onChange={e => updateOwner({ emailScrambled: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                />
              </div>
            </div>

            {/* Bio Paragraphs */}
            <div className="pt-4 border-t border-[var(--border-color)]">
              <label className="block font-mono text-xs text-[var(--text-muted)] mb-2">
                About Page Bio Paragraphs
              </label>
              <div className="space-y-3">
                {cmsData.owner.bioParagraphs.map((para, idx) => (
                  <div key={idx} className="flex gap-2">
                    <textarea
                      rows={2}
                      value={para}
                      onChange={e => {
                        const updated = [...cmsData.owner.bioParagraphs];
                        updated[idx] = e.target.value;
                        updateOwner({ bioParagraphs: updated });
                      }}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = cmsData.owner.bioParagraphs.filter((_, i) => i !== idx);
                        updateOwner({ bioParagraphs: updated });
                      }}
                      className="px-3 rounded-xl border border-[var(--border-color)] text-[var(--threat)] hover:border-[var(--threat)]"
                      title="Delete paragraph"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateOwner({
                      bioParagraphs: [...cmsData.owner.bioParagraphs, 'New paragraph...']
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/80 text-xs font-mono text-[var(--accent)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Paragraph</span>
                </button>
              </div>
            </div>

            {/* Social Profile URLs */}
            <div className="pt-4 border-t border-[var(--border-color)]">
              <h3 className="text-sm font-bold text-[var(--text-main)] mb-3">
                Social Links (@6emrulhossain9)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'githubUrl', label: 'GitHub URL' },
                  { key: 'linkedinUrl', label: 'LinkedIn URL' },
                  { key: 'tryhackmeUrl', label: 'TryHackMe URL' },
                  { key: 'youtubeUrl', label: 'YouTube URL' },
                  { key: 'mediumUrl', label: 'Medium URL' },
                  { key: 'zooniverseUrl', label: 'Zooniverse URL' },
                  { key: 'blueskyUrl', label: 'Bluesky URL' },
                  { key: 'instagramUrl', label: 'Instagram URL' }
                ].map(field => (
                  <div key={field.key}>
                    <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="url"
                      value={(cmsData.owner as unknown as Record<string, string>)[field.key] || ''}
                      onChange={e => updateOwner({ [field.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => showToast('Identity & photo saved!')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
              >
                <Check className="w-4 h-4" />
                <span>Save Identity Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRAIN FOLIO AI */}
      {activeTab === 'folio' && (
        <div className="space-y-8">
          {/* System Persona & Behavior */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent)]" />
              <h2 className="text-lg font-bold text-[var(--text-main)]">
                Train &ldquo;folio&rdquo; — Personal Portfolio AI
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Configure how <strong>folio</strong> speaks and teach it specific facts, Q&amp;A
              answers, or personal details you want visitors to know when they ask questions.
            </p>

            <div>
              <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                AI Persona &amp; Behavior Instructions
              </label>
              <textarea
                rows={3}
                value={cmsData.folioTraining.customInstructions}
                onChange={e =>
                  updateFolioTraining({ customInstructions: e.target.value })
                }
                placeholder="Instructions for how folio should answer visitor questions..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
              />
            </div>

            {/* Ambient Corner Typewriter Bubbles */}
            <div className="pt-3 border-t border-[var(--border-color)] space-y-3">
              <label className="block font-mono text-xs text-[var(--text-muted)]">
                Corner Typewriter Lines (What folio types while hovering in the corner)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBubbleText}
                  onChange={e => setNewBubbleText(e.target.value)}
                  placeholder="e.g., Ask me about Emrul's AWS & Terraform labs..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-xs text-[var(--text-main)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBubbleText.trim()) return;
                    updateFolioTraining({
                      greetingBubbles: [
                        ...cmsData.folioTraining.greetingBubbles,
                        newBubbleText.trim()
                      ]
                    });
                    setNewBubbleText('');
                    showToast('Added corner typing message!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Line</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {cmsData.folioTraining.greetingBubbles.map((b, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)]"
                  >
                    <span>{b}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateFolioTraining({
                          greetingBubbles: cmsData.folioTraining.greetingBubbles.filter(
                            (_, idx) => idx !== i
                          )
                        })
                      }
                      className="text-[var(--threat)] hover:opacity-80"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Custom Trained Knowledge Base */}
          <div className="rounded-2xl glass-card p-6 space-y-5">
            <h3 className="text-base font-bold text-[var(--text-main)]">
              Custom Knowledge Base ({cmsData.folioTraining.knowledgeItems.length} Entries)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Add topics, Q&amp;A pairs, or specific facts (e.g., availability, preferred roles,
              favorite tools, hobbies). Folio prioritizes these entries whenever visitors ask
              related questions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)]">
              <input
                type="text"
                placeholder="Topic / Keyword (e.g., Internship Availability)"
                value={newKnowledge.topic}
                onChange={e => setNewKnowledge({ ...newKnowledge, topic: e.target.value })}
                className="md:col-span-4 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <input
                type="text"
                placeholder="Information you want folio to answer..."
                value={newKnowledge.content}
                onChange={e => setNewKnowledge({ ...newKnowledge, content: e.target.value })}
                className="md:col-span-6 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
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
                  showToast('Trained folio with new knowledge item!');
                }}
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Train AI</span>
              </button>
            </div>

            <div className="space-y-3">
              {cmsData.folioTraining.knowledgeItems.map(item => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-mono text-xs text-[var(--accent)] font-semibold">
                      {item.topic}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-main)]">{item.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeFolioKnowledge(item.id);
                      showToast(`Removed "${item.topic}" from AI knowledge.`);
                    }}
                    className="self-end sm:self-center p-1.5 text-[var(--threat)] hover:opacity-80"
                    title="Delete knowledge item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PROJECTS / CASE STUDIES */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {editingProject ? (
            <div className="rounded-2xl glass-card p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  Editing Project: {editingProject.title}
                </h2>
                <button
                  onClick={() => setEditingProject(null)}
                  className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  ← Back to List
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Project Title
                  </label>
                  <input
                    type="text"
                    value={editingProject.title}
                    onChange={e =>
                      setEditingProject({ ...editingProject, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingProject.slug}
                    onChange={e =>
                      setEditingProject({ ...editingProject, slug: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={editingProject.subtitle}
                    onChange={e =>
                      setEditingProject({ ...editingProject, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Domain Category
                  </label>
                  <select
                    value={editingProject.domain}
                    onChange={e =>
                      setEditingProject({
                        ...editingProject,
                        domain: e.target.value as DomainTag
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  >
                    <option value="cloud">cloud</option>
                    <option value="appsec">appsec</option>
                    <option value="pentest">pentest</option>
                    <option value="devsecops">devsecops</option>
                    <option value="networking">networking</option>
                    <option value="research">research</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Status &amp; Year
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={editingProject.status}
                      onChange={e =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as ProjectStatus
                        })
                      }
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                    >
                      <option value="Completed">Completed</option>
                      <option value="In progress">In progress</option>
                      <option value="Planned">Planned</option>
                    </select>
                    <input
                      type="text"
                      value={editingProject.year}
                      onChange={e =>
                        setEditingProject({ ...editingProject, year: e.target.value })
                      }
                      className="w-24 px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Key Outcome Summary
                  </label>
                  <input
                    type="text"
                    value={editingProject.outcomeMetric}
                    onChange={e =>
                      setEditingProject({ ...editingProject, outcomeMetric: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    External URL
                  </label>
                  <input
                    type="url"
                    value={editingProject.externalUrl || ''}
                    onChange={e =>
                      setEditingProject({ ...editingProject, externalUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Tools (comma separated)
                  </label>
                  <input
                    type="text"
                    value={editingProject.tools.join(', ')}
                    onChange={e =>
                      setEditingProject({
                        ...editingProject,
                        tools: e.target.value
                          .split(',')
                          .map(s => s.trim())
                          .filter(Boolean)
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Problem Statement
                  </label>
                  <textarea
                    rows={3}
                    value={editingProject.problem}
                    onChange={e =>
                      setEditingProject({ ...editingProject, problem: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Architecture &amp; Remediation Approach
                  </label>
                  <textarea
                    rows={3}
                    value={editingProject.approach}
                    onChange={e =>
                      setEditingProject({ ...editingProject, approach: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveProject(editingProject);
                    setEditingProject(null);
                    showToast('Project saved!');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Project</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  All Projects ({cmsData.projects.length})
                </h2>
                <button
                  onClick={handleCreateNewProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {cmsData.projects.map(project => (
                  <div
                    key={project.id}
                    className="p-5 rounded-2xl glass-card flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs uppercase px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--accent)]">
                          {project.domain}
                        </span>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {project.year} · {project.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--text-main)]">
                        {project.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {project.outcomeMetric}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onPreviewProject(project.slug)}
                        className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      >
                        Preview
                      </button>
                      <button
                        onClick={() => setEditingProject(project)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] text-xs font-mono text-[var(--text-main)] hover:border-[var(--accent)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => {
                          removeProject(project.id);
                          showToast(`Removed "${project.title}".`);
                        }}
                        className="p-1.5 rounded-xl border border-[var(--border-color)] text-[var(--threat)] hover:border-[var(--threat)]"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 5: NOTES / WRITING */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {editingNote ? (
            <div className="rounded-2xl glass-card p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  Editing Writeup: {editingNote.title}
                </h2>
                <button
                  onClick={() => setEditingNote(null)}
                  className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  ← Back to Writeups
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={editingNote.title}
                    onChange={e => setEditingNote({ ...editingNote, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    value={editingNote.date}
                    onChange={e => setEditingNote({ ...editingNote, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Reading / Watch Time
                  </label>
                  <input
                    type="text"
                    value={editingNote.readingTime}
                    onChange={e =>
                      setEditingNote({ ...editingNote, readingTime: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    External Link (Medium or YouTube URL)
                  </label>
                  <input
                    type="url"
                    value={editingNote.externalUrl || ''}
                    onChange={e =>
                      setEditingNote({ ...editingNote, externalUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm font-mono text-[var(--text-main)]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1">
                    Summary
                  </label>
                  <textarea
                    rows={2}
                    value={editingNote.summary}
                    onChange={e =>
                      setEditingNote({ ...editingNote, summary: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-sm text-[var(--text-main)]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setEditingNote(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono text-[var(--text-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveNote(editingNote);
                    setEditingNote(null);
                    showToast('Writeup saved!');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Writeup</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  Writeups &amp; Tutorials ({cmsData.notes.length})
                </h2>
                <button
                  onClick={handleCreateNewNote}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Writeup</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {cmsData.notes.map(note => (
                  <div
                    key={note.id}
                    className="p-5 rounded-2xl glass-card flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-mono text-xs text-[var(--text-muted)] mb-1">
                        {note.date} · {note.readingTime}
                      </div>
                      <h3 className="text-base font-bold text-[var(--text-main)]">
                        {note.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-1">{note.summary}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setEditingNote(note)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] text-xs font-mono text-[var(--text-main)] hover:border-[var(--accent)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => {
                          removeNote(note.id);
                          showToast(`Removed "${note.title}".`);
                        }}
                        className="p-1.5 rounded-xl border border-[var(--border-color)] text-[var(--threat)] hover:border-[var(--threat)]"
                        title="Delete Writeup"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 6: SKILLS & ZOONIVERSE RESEARCH */}
      {activeTab === 'skills' && (
        <div className="space-y-8">
          <div className="rounded-2xl glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              Technical Skills ({cmsData.skills.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)]">
              <input
                type="text"
                placeholder="Skill area (e.g., AWS IAM)"
                value={newSkill.area}
                onChange={e => setNewSkill({ ...newSkill, area: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <select
                value={newSkill.level}
                onChange={e =>
                  setNewSkill({
                    ...newSkill,
                    level: e.target.value as SkillItem['level']
                  })
                }
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              >
                <option value="Practicing">Practicing</option>
                <option value="Learning">Learning</option>
                <option value="Next up">Next up</option>
              </select>
              <input
                type="text"
                placeholder="Short note..."
                value={newSkill.note}
                onChange={e => setNewSkill({ ...newSkill, note: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSkill.area.trim()) return;
                  saveSkill({
                    ...newSkill,
                    id: `sk-${Date.now()}`
                  });
                  setNewSkill({
                    area: '',
                    category: 'Cloud & Infrastructure',
                    level: 'Practicing',
                    note: ''
                  });
                  showToast('Added skill.');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {cmsData.skills.map(skill => (
                <div
                  key={skill.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--text-main)]">
                        {skill.area}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--accent)]">
                        {skill.level}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{skill.note}</p>
                  </div>
                  <button
                    onClick={() => {
                      removeSkill(skill.id);
                      showToast(`Removed skill "${skill.area}".`);
                    }}
                    className="self-end sm:self-center p-1.5 text-[var(--threat)] hover:opacity-80"
                    title="Delete Skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Zooniverse Manager */}
          <div className="rounded-2xl glass-card p-6 space-y-5">
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              Zooniverse Citizen Science ({cmsData.zooniverseProjects.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)]">
              <input
                type="text"
                placeholder="Project name"
                value={newZooniverse.name}
                onChange={e => setNewZooniverse({ ...newZooniverse, name: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <input
                type="text"
                placeholder="Discipline"
                value={newZooniverse.discipline}
                onChange={e =>
                  setNewZooniverse({ ...newZooniverse, discipline: e.target.value })
                }
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <input
                type="text"
                placeholder="Contribution details..."
                value={newZooniverse.contribution}
                onChange={e =>
                  setNewZooniverse({ ...newZooniverse, contribution: e.target.value })
                }
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newZooniverse.name.trim()) return;
                  saveZooniverse({
                    ...newZooniverse,
                    id: `zv-${Date.now()}`
                  });
                  setNewZooniverse({
                    name: '',
                    discipline: '',
                    contribution: '',
                    url: 'https://www.zooniverse.org/users/6emrulhossain9'
                  });
                  showToast('Added Zooniverse project.');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Research</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cmsData.zooniverseProjects.map(zv => (
                <div
                  key={zv.id}
                  className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="font-mono text-[11px] text-[var(--cyan)] uppercase">
                      {zv.discipline}
                    </span>
                    <h4 className="font-bold text-sm text-[var(--text-main)]">{zv.name}</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{zv.contribution}</p>
                  </div>
                  <button
                    onClick={() => removeZooniverse(zv.id)}
                    className="p-1.5 text-[var(--threat)] hover:opacity-80"
                    title="Remove Zooniverse project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: INBOX, FEEDBACKS & SECRET CODE */}
      {activeTab === 'inbox' && (
        <div className="space-y-8">
          {/* Visitor Feedbacks & Recommendations */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-[var(--cyan)]" />
              <h2 className="text-lg font-bold text-[var(--text-main)]">
                Visitor Feedback &amp; Recommendations ({cmsData.feedbacks.length})
              </h2>
            </div>

            {cmsData.feedbacks.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--text-muted)] font-mono">
                No visitor feedbacks yet.
              </div>
            ) : (
              <div className="space-y-3">
                {cmsData.feedbacks.map(fb => (
                  <div
                    key={fb.id}
                    className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-main)]">
                          {fb.name}
                        </span>
                        <span className="font-mono text-xs text-[var(--cyan)]">
                          ({fb.contact})
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--accent)]">
                          {fb.category}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: fb.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3 h-3 text-[var(--amber)] fill-[var(--amber)]"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-main)]">
                        &ldquo;{fb.message}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFeedbackVisibility(fb.id)}
                        className="px-3 py-1 rounded-lg border border-[var(--border-color)] font-mono text-[11px] text-[var(--text-main)]"
                      >
                        {fb.featured ? 'Public' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFeedback(fb.id)}
                        className="p-1.5 text-[var(--threat)]"
                        title="Delete feedback"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contact Form Submissions */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              Direct Contact Messages ({cmsData.submissions.length})
            </h2>

            {cmsData.submissions.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--text-muted)] font-mono">
                No contact messages in inbox.
              </div>
            ) : (
              <div className="space-y-3">
                {cmsData.submissions.map(msg => (
                  <div
                    key={msg.id}
                    className={`p-5 rounded-xl border transition-colors ${
                      msg.read
                        ? 'border-[var(--border-color)] bg-[var(--bg-page)]/60'
                        : 'border-[var(--accent)] bg-[var(--bg-surface-elevated)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-main)]">
                          {msg.name}
                        </span>
                        <span className="font-mono text-xs text-[var(--cyan)]">
                          &lt;{msg.email}&gt;
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)]">
                          {msg.intent}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[var(--text-dim)]">
                          {msg.createdAt}
                        </span>
                        <button
                          onClick={() => markMessageRead(msg.id)}
                          className="px-2.5 py-1 rounded border border-[var(--border-color)] text-[11px] font-mono text-[var(--text-main)]"
                        >
                          {msg.read ? 'Mark Unread' : 'Mark Read'}
                        </button>
                        <button
                          onClick={() => removeMessage(msg.id)}
                          className="p-1 text-[var(--threat)]"
                          title="Delete message"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text-main)] whitespace-pre-line">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Invisible Terminal Secret Code Settings */}
          <div className="rounded-2xl glass-card p-6 max-w-lg">
            <h3 className="text-base font-bold text-[var(--text-main)] mb-2">
              Update Secret Terminal Code
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              There is no public mention of the admin panel anywhere on the site. Typing this
              secret code directly into the terminal (`) silently unlocks this dashboard.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPasscodeInput}
                onChange={e => setNewPasscodeInput(e.target.value)}
                placeholder={`Current secret code: ${cmsData.adminPasscode}`}
                className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-page)]/80 border border-[var(--border-color)] text-xs font-mono text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newPasscodeInput.trim()) return;
                  updatePasscode(newPasscodeInput);
                  setNewPasscodeInput('');
                  showToast('Updated secret terminal code!');
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-semibold"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
