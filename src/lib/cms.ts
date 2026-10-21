import type {
  PortfolioCMSData,
  ProjectDossier,
  NotePost,
  SkillItem,
  ZooniverseProject,
  ContactSubmission,
  OwnerProfile,
  ResumeConfig,
  FeedbackItem,
  FolioTrainingConfig,
  FolioKnowledgeItem,
  ThemeMode,
  CustomThemeConfig
} from '../types/index.ts';
import { DEFAULT_CMS_DATA } from '../data/portfolioData.ts';
import { hashPasscode, sanitizeUrl } from './validation.ts';

export const CMS_STORAGE_KEY = 'emrul_portfolio_cms_v2';
export const PASSCODE_VAULT_KEY = 'emrul_portfolio_vault_hash_v2';

export function cloneDefaultCMSData(): PortfolioCMSData {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_DATA));
}

export function loadCMSData(): PortfolioCMSData {
  if (typeof window === 'undefined') {
    return cloneDefaultCMSData();
  }
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    const dedicatedHash = window.localStorage.getItem(PASSCODE_VAULT_KEY);
    if (!raw) {
      const base = cloneDefaultCMSData();
      if (dedicatedHash && dedicatedHash.startsWith('sha256:')) {
        base.adminPasscodeHash = dedicatedHash;
      }
      return base;
    }
    const parsed = JSON.parse(raw) as Partial<PortfolioCMSData> & { adminPasscode?: string };
    const merged = mergeWithDefaults(parsed);
    if (dedicatedHash && dedicatedHash.startsWith('sha256:')) {
      merged.adminPasscodeHash = dedicatedHash;
    }
    return merged;
  } catch {
    return cloneDefaultCMSData();
  }
}

export function mergeWithDefaults(
  partial: Partial<PortfolioCMSData> & { adminPasscode?: string }
): PortfolioCMSData {
  const defaults = cloneDefaultCMSData();

  let resolvedPasscodeHash = defaults.adminPasscodeHash;
  if (
    typeof partial.adminPasscodeHash === 'string' &&
    partial.adminPasscodeHash.trim().length > 0
  ) {
    resolvedPasscodeHash = partial.adminPasscodeHash.startsWith('sha256:')
      ? partial.adminPasscodeHash.trim()
      : hashPasscode(partial.adminPasscodeHash);
  } else if (
    typeof partial.adminPasscode === 'string' &&
    partial.adminPasscode.trim().length > 0
  ) {
    resolvedPasscodeHash = hashPasscode(partial.adminPasscode);
  }

  const validThemes: ThemeMode[] = ['liquid', 'dark', 'paper', 'custom'];
  const defaultTheme: ThemeMode =
    partial.defaultTheme && validThemes.includes(partial.defaultTheme as ThemeMode)
      ? (partial.defaultTheme as ThemeMode)
      : defaults.defaultTheme;

  return {
    owner: {
      ...defaults.owner,
      ...(partial.owner || {}),
      avatarUrl:
        partial.owner?.avatarUrl && partial.owner.avatarUrl.trim().length > 0
          ? sanitizeUrl(partial.owner.avatarUrl, true) || defaults.owner.avatarUrl
          : defaults.owner.avatarUrl,
      education: Array.isArray(partial.owner?.education)
        ? partial.owner.education
        : defaults.owner.education,
      experience: Array.isArray(partial.owner?.experience)
        ? partial.owner.experience
        : defaults.owner.experience,
      certifications: Array.isArray(partial.owner?.certifications)
        ? partial.owner.certifications
        : defaults.owner.certifications,
      principles: Array.isArray(partial.owner?.principles)
        ? partial.owner.principles
        : defaults.owner.principles
    },
    resume: {
      ...defaults.resume,
      ...(partial.resume || {}),
      customPdfDataUrl: partial.resume?.customPdfDataUrl
        ? sanitizeUrl(partial.resume.customPdfDataUrl, true)
        : '',
      highlights: Array.isArray(partial.resume?.highlights)
        ? partial.resume.highlights
        : defaults.resume.highlights
    },
    projects: Array.isArray(partial.projects) ? partial.projects : defaults.projects,
    notes: Array.isArray(partial.notes) ? partial.notes : defaults.notes,
    skills: Array.isArray(partial.skills) ? partial.skills : defaults.skills,
    zooniverseProjects: Array.isArray(partial.zooniverseProjects)
      ? partial.zooniverseProjects
      : defaults.zooniverseProjects,
    submissions: Array.isArray(partial.submissions) ? partial.submissions : defaults.submissions,
    feedbacks: Array.isArray(partial.feedbacks) ? partial.feedbacks : defaults.feedbacks,
    folioTraining: {
      customInstructions:
        partial.folioTraining?.customInstructions ?? defaults.folioTraining.customInstructions,
      greetingBubbles: Array.isArray(partial.folioTraining?.greetingBubbles)
        ? partial.folioTraining.greetingBubbles
        : defaults.folioTraining.greetingBubbles,
      starterPrompts: Array.isArray(partial.folioTraining?.starterPrompts)
        ? partial.folioTraining.starterPrompts
        : defaults.folioTraining.starterPrompts,
      knowledgeItems: Array.isArray(partial.folioTraining?.knowledgeItems)
        ? partial.folioTraining.knowledgeItems
        : defaults.folioTraining.knowledgeItems
    },
    adminPasscodeHash: resolvedPasscodeHash,
    defaultTheme,
    customTheme: {
      ...defaults.customTheme,
      ...(partial.customTheme || {})
    }
  };
}

export function saveCMSData(data: PortfolioCMSData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(data));
    if (data.adminPasscodeHash && data.adminPasscodeHash.startsWith('sha256:')) {
      window.localStorage.setItem(PASSCODE_VAULT_KEY, data.adminPasscodeHash);
    }
    // Remove any legacy keys that could hold old plaintext passcodes
    window.localStorage.removeItem('emrul_portfolio_cms_v1');
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function updateOwnerProfile(
  state: PortfolioCMSData,
  updates: Partial<OwnerProfile>
): PortfolioCMSData {
  return {
    ...state,
    owner: {
      ...state.owner,
      ...updates
    }
  };
}

export function updateResumeConfig(
  state: PortfolioCMSData,
  updates: Partial<ResumeConfig>
): PortfolioCMSData {
  return {
    ...state,
    resume: {
      ...state.resume,
      ...updates
    }
  };
}

export function updateCustomThemeConfig(
  state: PortfolioCMSData,
  updates: Partial<CustomThemeConfig>
): PortfolioCMSData {
  return {
    ...state,
    customTheme: {
      ...state.customTheme,
      ...updates
    }
  };
}

export function updateAdminPasscode(
  state: PortfolioCMSData,
  rawNewPasscode: string
): PortfolioCMSData {
  const trimmed = (rawNewPasscode || '').trim();
  if (!trimmed) return state;
  const newHash = hashPasscode(trimmed);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PASSCODE_VAULT_KEY, newHash);
    } catch {}
  }
  return {
    ...state,
    adminPasscodeHash: newHash
  };
}

export function upsertProject(
  state: PortfolioCMSData,
  project: ProjectDossier
): PortfolioCMSData {
  const exists = state.projects.some(p => p.id === project.id || p.slug === project.slug);
  const projects = exists
    ? state.projects.map(p => (p.id === project.id || p.slug === project.slug ? project : p))
    : [project, ...state.projects];
  return { ...state, projects };
}

export function deleteProject(state: PortfolioCMSData, projectId: string): PortfolioCMSData {
  return {
    ...state,
    projects: state.projects.filter(p => p.id !== projectId && p.slug !== projectId)
  };
}

export function upsertNote(state: PortfolioCMSData, note: NotePost): PortfolioCMSData {
  const exists = state.notes.some(n => n.id === note.id || n.slug === note.slug);
  const notes = exists
    ? state.notes.map(n => (n.id === note.id || n.slug === note.slug ? note : n))
    : [note, ...state.notes];
  return { ...state, notes };
}

export function deleteNote(state: PortfolioCMSData, noteId: string): PortfolioCMSData {
  return {
    ...state,
    notes: state.notes.filter(n => n.id !== noteId && n.slug !== noteId)
  };
}

export function upsertSkill(state: PortfolioCMSData, skill: SkillItem): PortfolioCMSData {
  const exists = state.skills.some(s => s.id === skill.id);
  const skills = exists
    ? state.skills.map(s => (s.id === skill.id ? skill : s))
    : [...state.skills, skill];
  return { ...state, skills };
}

export function deleteSkill(state: PortfolioCMSData, skillId: string): PortfolioCMSData {
  return {
    ...state,
    skills: state.skills.filter(s => s.id !== skillId)
  };
}

export function upsertZooniverseProject(
  state: PortfolioCMSData,
  project: ZooniverseProject
): PortfolioCMSData {
  const exists = state.zooniverseProjects.some(z => z.id === project.id);
  const zooniverseProjects = exists
    ? state.zooniverseProjects.map(z => (z.id === project.id ? project : z))
    : [...state.zooniverseProjects, project];
  return { ...state, zooniverseProjects };
}

export function deleteZooniverseProject(
  state: PortfolioCMSData,
  id: string
): PortfolioCMSData {
  return {
    ...state,
    zooniverseProjects: state.zooniverseProjects.filter(z => z.id !== id)
  };
}

export function addContactSubmission(
  state: PortfolioCMSData,
  submission: Omit<ContactSubmission, 'id' | 'createdAt' | 'read'>
): PortfolioCMSData {
  const newEntry: ContactSubmission = {
    ...submission,
    id: `msg-${Date.now()}`,
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    read: false
  };
  return {
    ...state,
    submissions: [newEntry, ...state.submissions]
  };
}

export function toggleSubmissionRead(
  state: PortfolioCMSData,
  submissionId: string
): PortfolioCMSData {
  return {
    ...state,
    submissions: state.submissions.map(s =>
      s.id === submissionId ? { ...s, read: !s.read } : s
    )
  };
}

export function deleteSubmission(
  state: PortfolioCMSData,
  submissionId: string
): PortfolioCMSData {
  return {
    ...state,
    submissions: state.submissions.filter(s => s.id !== submissionId)
  };
}

export function addFeedbackItem(
  state: PortfolioCMSData,
  feedback: Omit<FeedbackItem, 'id' | 'createdAt' | 'featured'>
): PortfolioCMSData {
  const newFeedback: FeedbackItem = {
    ...feedback,
    id: `fb-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
    featured: true
  };
  return {
    ...state,
    feedbacks: [newFeedback, ...state.feedbacks]
  };
}

export function toggleFeedbackFeatured(
  state: PortfolioCMSData,
  feedbackId: string
): PortfolioCMSData {
  return {
    ...state,
    feedbacks: state.feedbacks.map(f =>
      f.id === feedbackId ? { ...f, featured: !f.featured } : f
    )
  };
}

export function deleteFeedbackItem(
  state: PortfolioCMSData,
  feedbackId: string
): PortfolioCMSData {
  return {
    ...state,
    feedbacks: state.feedbacks.filter(f => f.id !== feedbackId)
  };
}

export function updateFolioTrainingConfig(
  state: PortfolioCMSData,
  updates: Partial<FolioTrainingConfig>
): PortfolioCMSData {
  return {
    ...state,
    folioTraining: {
      ...state.folioTraining,
      ...updates
    }
  };
}

export function upsertFolioKnowledgeItem(
  state: PortfolioCMSData,
  item: FolioKnowledgeItem
): PortfolioCMSData {
  const exists = state.folioTraining.knowledgeItems.some(k => k.id === item.id);
  const knowledgeItems = exists
    ? state.folioTraining.knowledgeItems.map(k => (k.id === item.id ? item : k))
    : [item, ...state.folioTraining.knowledgeItems];
  return {
    ...state,
    folioTraining: {
      ...state.folioTraining,
      knowledgeItems
    }
  };
}

export function deleteFolioKnowledgeItem(
  state: PortfolioCMSData,
  itemId: string
): PortfolioCMSData {
  return {
    ...state,
    folioTraining: {
      ...state.folioTraining,
      knowledgeItems: state.folioTraining.knowledgeItems.filter(k => k.id !== itemId)
    }
  };
}
