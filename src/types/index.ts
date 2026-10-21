export type QualityTier = 'high' | 'medium' | 'low' | 'off';

export type ThemeMode = 'dark' | 'paper' | 'hc';

export type DomainTag = 'cloud' | 'appsec' | 'pentest' | 'devsecops' | 'research' | 'networking';

export type ProjectStatus = 'Completed' | 'In progress' | 'Planned';

export interface FindingItem {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  description: string;
  remediation: string;
}

export interface ProjectDossier {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  statusNote: string;
  domain: DomainTag;
  year: string;
  tools: string[];
  standards: string[];
  outcomeMetric: string;
  context: string;
  role: string;
  problem: string;
  threatModelNotes: string;
  approach: string;
  findings: FindingItem[];
  controls: string[];
  automation: string;
  lessons: string;
  externalUrl?: string;
  codeSnippet: {
    language: string;
    filename: string;
    code: string;
  };
}

export interface NotePost {
  id: string;
  slug: string;
  title: string;
  date: string;
  readingTime: string;
  tags: string[];
  summary: string;
  externalUrl?: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
}

export interface SkillItem {
  id: string;
  area: string;
  category:
    | 'Cloud & Infrastructure'
    | 'Application & Offensive Security'
    | 'DevSecOps & Automation'
    | 'Networking & Foundations';
  level: 'Practicing' | 'Learning' | 'Next up';
  note: string;
}

export interface ZooniverseProject {
  id: string;
  name: string;
  discipline: string;
  contribution: string;
  url: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  intent: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface FeedbackItem {
  id: string;
  name: string;
  contact: string;
  category: 'Feedback' | 'Recommendation' | 'Endorsement';
  rating: number;
  message: string;
  createdAt: string;
  featured: boolean;
}

export interface FolioKnowledgeItem {
  id: string;
  topic: string;
  content: string;
}

export interface FolioTrainingConfig {
  customInstructions: string;
  greetingBubbles: string[];
  starterPrompts: string[];
  knowledgeItems: FolioKnowledgeItem[];
}

export interface OwnerProfile {
  name: string;
  handle: string;
  avatarUrl: string;
  headline: string;
  positioning: string;
  heroHeadline: string;
  heroSubheadline: string;
  bioParagraphs: string[];
  location: string;
  timezone: string;
  emailScrambled: string;
  githubUrl: string;
  linkedinUrl: string;
  tryhackmeUrl: string;
  youtubeUrl: string;
  mediumUrl: string;
  blueskyUrl: string;
  zooniverseUrl: string;
  instagramUrl: string;
  pgpKeyId: string;
  pgpFingerprint: string;
  education: Array<{
    institution: string;
    degree: string;
    period: string;
    details: string;
  }>;
  experience: Array<{
    role: string;
    organization: string;
    period: string;
    badge: string;
    description: string;
  }>;
  certifications: Array<{
    title: string;
    issuer: string;
    year: string;
  }>;
  principles: Array<{
    title: string;
    desc: string;
  }>;
}

export interface PortfolioCMSData {
  owner: OwnerProfile;
  projects: ProjectDossier[];
  notes: NotePost[];
  skills: SkillItem[];
  zooniverseProjects: ZooniverseProject[];
  submissions: ContactSubmission[];
  feedbacks: FeedbackItem[];
  folioTraining: FolioTrainingConfig;
  adminPasscode: string;
}

export interface FindingPOI {
  id: string;
  category: 'Cloud' | 'AWS' | 'DevSecOps' | 'Pentest' | 'Research' | 'Personal';
  title: string;
  summary: string;
  relatedSlug?: string;
  position: [number, number, number];
  color: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  iconName: string;
}

export interface KillChainZone {
  id: string;
  stepNumber: string;
  title: string;
  shortTitle: string;
  summary: string;
  practiceNotes: string;
  relatedSlug: string;
  color: string;
}
