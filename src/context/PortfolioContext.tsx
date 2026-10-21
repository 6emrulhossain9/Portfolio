import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type {
  PortfolioCMSData,
  OwnerProfile,
  ResumeConfig,
  ProjectDossier,
  NotePost,
  SkillItem,
  ZooniverseProject,
  ContactSubmission,
  FeedbackItem,
  FolioTrainingConfig,
  FolioKnowledgeItem,
  ThemeMode,
  CustomThemeConfig
} from '../types';
import {
  CMS_STORAGE_KEY,
  PASSCODE_VAULT_KEY,
  loadCMSData,
  saveCMSData,
  cloneDefaultCMSData,
  mergeWithDefaults,
  updateOwnerProfile,
  updateResumeConfig,
  updateCustomThemeConfig,
  updateAdminPasscode,
  upsertProject,
  deleteProject,
  upsertNote,
  deleteNote,
  upsertSkill,
  deleteSkill,
  upsertZooniverseProject,
  deleteZooniverseProject,
  addContactSubmission,
  toggleSubmissionRead,
  deleteSubmission,
  addFeedbackItem,
  toggleFeedbackFeatured,
  deleteFeedbackItem,
  updateFolioTrainingConfig,
  upsertFolioKnowledgeItem,
  deleteFolioKnowledgeItem
} from '../lib/cms';

interface PortfolioContextValue {
  cmsData: PortfolioCMSData;
  isAdminUnlocked: boolean;
  setIsAdminUnlocked: (unlocked: boolean) => void;
  updateOwner: (updates: Partial<OwnerProfile>) => void;
  updateResume: (updates: Partial<ResumeConfig>) => void;
  updateDefaultTheme: (theme: ThemeMode) => void;
  updateCustomTheme: (updates: Partial<CustomThemeConfig>) => void;
  saveProject: (project: ProjectDossier) => void;
  removeProject: (projectId: string) => void;
  saveNote: (note: NotePost) => void;
  removeNote: (noteId: string) => void;
  saveSkill: (skill: SkillItem) => void;
  removeSkill: (skillId: string) => void;
  saveZooniverse: (project: ZooniverseProject) => void;
  removeZooniverse: (id: string) => void;
  submitContactMessage: (msg: Omit<ContactSubmission, 'id' | 'createdAt' | 'read'>) => void;
  markMessageRead: (id: string) => void;
  removeMessage: (id: string) => void;
  submitFeedback: (fb: Omit<FeedbackItem, 'id' | 'createdAt' | 'featured'>) => void;
  toggleFeedbackVisibility: (id: string) => void;
  removeFeedback: (id: string) => void;
  updateFolioTraining: (updates: Partial<FolioTrainingConfig>) => void;
  saveFolioKnowledge: (item: FolioKnowledgeItem) => void;
  removeFolioKnowledge: (id: string) => void;
  updatePasscode: (newPasscode: string) => void;
  resetToDefaults: () => void;
  importJSON: (jsonString: string) => boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsData, setCmsData] = useState<PortfolioCMSData>(() => loadCMSData());
  const [isAdminUnlocked, setIsAdminUnlockedState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return window.sessionStorage.getItem('emrul_admin_unlocked') === '1';
      } catch {}
    }
    return false;
  });

  const hasHydratedFromServer = useRef(false);

  const setIsAdminUnlocked = (unlocked: boolean) => {
    setIsAdminUnlockedState(unlocked);
    if (typeof window !== 'undefined') {
      try {
        if (unlocked) {
          window.sessionStorage.setItem('emrul_admin_unlocked', '1');
        } else {
          window.sessionStorage.removeItem('emrul_admin_unlocked');
        }
      } catch {}
    }
  };

  // Initial hydrate from server-side persistent CMS state if available
  useEffect(() => {
    let mounted = true;
    fetch('/api/cms')
      .then(r => (r.ok ? r.json() : null))
      .then(payload => {
        if (!mounted) return;
        if (payload?.data && typeof payload.data === 'object') {
          const merged = mergeWithDefaults(payload.data);
          // Respect locally updated vault hash if already set
          const localVaultHash = window.localStorage.getItem(PASSCODE_VAULT_KEY);
          if (localVaultHash && localVaultHash.startsWith('sha256:')) {
            merged.adminPasscodeHash = localVaultHash;
          }
          setCmsData(merged);
          saveCMSData(merged);
        }
        hasHydratedFromServer.current = true;
      })
      .catch(() => {
        hasHydratedFromServer.current = true;
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist every CMS update instantaneously to localStorage, server, and document title
  useEffect(() => {
    saveCMSData(cmsData);

    if (typeof document !== 'undefined' && cmsData.owner.name) {
      document.title = `${cmsData.owner.name} (@${cmsData.owner.handle}) — ${cmsData.owner.headline}`;
    }

    if (hasHydratedFromServer.current) {
      fetch('/api/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: cmsData })
      }).catch(() => {});
    }
  }, [cmsData]);

  // Listen for cross-tab storage updates so changes in another tab reflect immediately
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CMS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setCmsData(mergeWithDefaults(parsed));
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateOwner = (updates: Partial<OwnerProfile>) => {
    setCmsData(prev => updateOwnerProfile(prev, updates));
  };

  const updateResume = (updates: Partial<ResumeConfig>) => {
    setCmsData(prev => updateResumeConfig(prev, updates));
  };

  const updateDefaultTheme = (theme: ThemeMode) => {
    setCmsData(prev => ({ ...prev, defaultTheme: theme }));
  };

  const updateCustomTheme = (updates: Partial<CustomThemeConfig>) => {
    setCmsData(prev => updateCustomThemeConfig(prev, updates));
  };

  const saveProject = (project: ProjectDossier) => {
    setCmsData(prev => upsertProject(prev, project));
  };

  const removeProject = (projectId: string) => {
    setCmsData(prev => deleteProject(prev, projectId));
  };

  const saveNote = (note: NotePost) => {
    setCmsData(prev => upsertNote(prev, note));
  };

  const removeNote = (noteId: string) => {
    setCmsData(prev => deleteNote(prev, noteId));
  };

  const saveSkill = (skill: SkillItem) => {
    setCmsData(prev => upsertSkill(prev, skill));
  };

  const removeSkill = (skillId: string) => {
    setCmsData(prev => deleteSkill(prev, skillId));
  };

  const saveZooniverse = (project: ZooniverseProject) => {
    setCmsData(prev => upsertZooniverseProject(prev, project));
  };

  const removeZooniverse = (id: string) => {
    setCmsData(prev => deleteZooniverseProject(prev, id));
  };

  const submitContactMessage = (msg: Omit<ContactSubmission, 'id' | 'createdAt' | 'read'>) => {
    setCmsData(prev => addContactSubmission(prev, msg));
  };

  const markMessageRead = (id: string) => {
    setCmsData(prev => toggleSubmissionRead(prev, id));
  };

  const removeMessage = (id: string) => {
    setCmsData(prev => deleteSubmission(prev, id));
  };

  const submitFeedback = (fb: Omit<FeedbackItem, 'id' | 'createdAt' | 'featured'>) => {
    setCmsData(prev => addFeedbackItem(prev, fb));
  };

  const toggleFeedbackVisibility = (id: string) => {
    setCmsData(prev => toggleFeedbackFeatured(prev, id));
  };

  const removeFeedback = (id: string) => {
    setCmsData(prev => deleteFeedbackItem(prev, id));
  };

  const updateFolioTraining = (updates: Partial<FolioTrainingConfig>) => {
    setCmsData(prev => updateFolioTrainingConfig(prev, updates));
  };

  const saveFolioKnowledge = (item: FolioKnowledgeItem) => {
    setCmsData(prev => upsertFolioKnowledgeItem(prev, item));
  };

  const removeFolioKnowledge = (id: string) => {
    setCmsData(prev => deleteFolioKnowledgeItem(prev, id));
  };

  const updatePasscode = (newPasscode: string) => {
    if (!newPasscode.trim()) return;
    setCmsData(prev => {
      const next = updateAdminPasscode(prev, newPasscode);
      saveCMSData(next);
      fetch('/api/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: next })
      }).catch(() => {});
      return next;
    });
  };

  const resetToDefaults = () => {
    setCmsData(prev => {
      const fresh = cloneDefaultCMSData();
      // Preserve the owner's custom secret passcode hash even when resetting content
      fresh.adminPasscodeHash = prev.adminPasscodeHash;
      saveCMSData(fresh);
      fetch('/api/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: fresh })
      }).catch(() => {});
      return fresh;
    });
  };

  const importJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      const merged = mergeWithDefaults(parsed);
      setCmsData(merged);
      saveCMSData(merged);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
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
        submitContactMessage,
        markMessageRead,
        removeMessage,
        submitFeedback,
        toggleFeedbackVisibility,
        removeFeedback,
        updateFolioTraining,
        saveFolioKnowledge,
        removeFolioKnowledge,
        updatePasscode,
        resetToDefaults,
        importJSON
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
