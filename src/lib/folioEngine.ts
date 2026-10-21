import type {
  PortfolioCMSData,
  FolioKnowledgeItem,
  OwnerProfile,
  ResumeConfig
} from '../types/index.ts';
import { DEFAULT_CMS_DATA } from '../data/portfolioData.ts';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AdminTrainingResult {
  reply: string;
  addedKnowledge: Array<{ topic: string; content: string }>;
  updatedInstructions?: string;
  addedBubble?: string;
  ownerPatch?: Partial<OwnerProfile>;
  resumePatch?: Partial<ResumeConfig>;
  suggestedRoute?: string;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'about',
  'what',
  'who',
  'how',
  'where',
  'when',
  'why',
  'can',
  'you',
  'tell',
  'me',
  'his',
  'him',
  'does',
  'did',
  'has',
  'have',
  'are',
  'is',
  'in',
  'on',
  'to',
  'of',
  'from',
  'that',
  'this',
  'any',
  'some',
  'more',
  'emrul',
  'hossain',
  'md',
  'folio'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

function scoreOverlap(queryTokens: string[], targetText: string): number {
  if (queryTokens.length === 0) return 0;
  const lowerTarget = targetText.toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (lowerTarget.includes(token)) {
      score += token.length >= 5 ? 3 : 2;
    }
  }
  return score;
}

export function synthesizeIntelligentFolioReply(
  question: string,
  cmsData: PortfolioCMSData = DEFAULT_CMS_DATA,
  history: ChatTurn[] = []
): string {
  const q = (question || '').trim();
  const lower = q.toLowerCase();
  const tokens = tokenize(q);

  const owner = cmsData.owner || DEFAULT_CMS_DATA.owner;
  const resume = cmsData.resume || DEFAULT_CMS_DATA.resume;
  const projects = cmsData.projects || DEFAULT_CMS_DATA.projects;
  const skills = cmsData.skills || DEFAULT_CMS_DATA.skills;
  const notes = cmsData.notes || DEFAULT_CMS_DATA.notes;
  const zooniverse = cmsData.zooniverseProjects || DEFAULT_CMS_DATA.zooniverseProjects;
  const training = cmsData.folioTraining || DEFAULT_CMS_DATA.folioTraining;

  // 1. Check custom knowledge base with semantic keyword overlap
  let bestKnowledge: { item: FolioKnowledgeItem; score: number } | null = null;
  for (const item of training.knowledgeItems || []) {
    const topicLower = item.topic.toLowerCase();
    const directTopicHit = lower.includes(topicLower) ? 8 : 0;
    const overlap = scoreOverlap(tokens, `${item.topic} ${item.content}`);
    const total = directTopicHit + overlap;
    if (total >= 3 && (!bestKnowledge || total > bestKnowledge.score)) {
      bestKnowledge = { item, score: total };
    }
  }

  // 2. Check if user is asking about a specific project or technology used in a project
  let bestProject: { proj: (typeof projects)[0]; score: number } | null = null;
  for (const proj of projects) {
    const corpus = `${proj.title} ${proj.subtitle} ${proj.domain} ${proj.tools.join(' ')} ${proj.standards.join(' ')} ${proj.outcomeMetric} ${proj.problem}`;
    const score = scoreOverlap(tokens, corpus);
    if (score >= 4 && (!bestProject || score > bestProject.score)) {
      bestProject = { proj, score };
    }
  }

  // 3. Check specific writeups / notes
  let bestNote: { note: (typeof notes)[0]; score: number } | null = null;
  for (const note of notes) {
    const corpus = `${note.title} ${note.summary} ${note.tags.join(' ')}`;
    const score = scoreOverlap(tokens, corpus);
    if (score >= 4 && (!bestNote || score > bestNote.score)) {
      bestNote = { note, score };
    }
  }

  const segments: string[] = [];

  if (bestKnowledge && bestKnowledge.score >= 5) {
    segments.push(bestKnowledge.item.content);
  }

  // Intent checks
  const asksResume = /\b(resume|cv|curriculum vitae|download|pdf|hire|hiring|available|availability|internship|job|role)\b/i.test(lower);
  const asksIdentity = /\b(who is|about|introduce|background|bio|himself|summary|overview)\b/i.test(lower);
  const asksProjects = /\b(project|projects|case stud|portfolio|built|work|architecture|lab|labs)\b/i.test(lower);
  const asksSkills = /\b(skill|skills|stack|tech|tool|tools|know|language|capable|proficiency)\b/i.test(lower);
  const asksEducation = /\b(education|university|college|degree|study|studying|student|academic|cgpa|school|northern)\b/i.test(lower);
  const asksExperience = /\b(experience|tryhackme|ctf|rank|cert|certification|forage|mastercard)\b/i.test(lower);
  const asksZooniverse = /\b(zooniverse|citizen science|astronomy|space|research|volunteer|exoplanet|tess)\b/i.test(lower);
  const asksWriting = /\b(write|writing|blog|medium|youtube|video|tutorial|article|note|notes|walkthrough)\b/i.test(lower);
  const asksContact = /\b(contact|email|reach|linkedin|github|social|message|pgp|connect|location|where)\b/i.test(lower);

  if (bestProject && (bestProject.score >= 5 || !asksProjects)) {
    const p = bestProject.proj;
    segments.push(
      `In **${p.title}** (${p.year}), ${owner.name} used ${p.tools.slice(0, 4).join(', ')} to achieve: ${p.outcomeMetric}. ${p.approach}`
    );
  } else if (asksProjects) {
    const topList = projects
      .slice(0, 3)
      .map(p => `• ${p.title} — ${p.outcomeMetric}`)
      .join('\n');
    segments.push(
      `Here are ${owner.name}'s signature security & engineering projects:\n${topList}\n\nYou can explore full threat models and code artifacts in the Projects tab.`
    );
  }

  if (asksResume && segments.length < 2) {
    segments.push(
      `${owner.name} is ${resume.availability} (Focus: ${resume.targetRole}). You can view, print, or download his full CV in the Resume tab.`
    );
  }

  if (asksSkills && segments.length < 2) {
    const practicing = skills.filter(s => s.level === 'Practicing').map(s => s.area);
    const learning = skills.filter(s => s.level !== 'Practicing').map(s => s.area);
    segments.push(
      `Core competencies include ${practicing.slice(0, 4).join(', ')}${
        learning.length > 0 ? `, alongside active work in ${learning.slice(0, 3).join(', ')}` : ''
      }.`
    );
  }

  if (asksEducation && segments.length < 2) {
    const edu = owner.education[0];
    if (edu) {
      segments.push(
        `${owner.name} is pursuing a ${edu.degree} at ${edu.institution} (${edu.period}). ${edu.details}`
      );
    }
  }

  if (asksExperience && segments.length < 2) {
    const expLines = owner.experience
      .map(e => `• ${e.role} at ${e.organization} (${e.badge}, ${e.period})`)
      .join('\n');
    const certNames = owner.certifications.slice(0, 3).map(c => c.title).join(', ');
    segments.push(
      `Applied experience:\n${expLines}\n\nCertifications include ${certNames}.`
    );
  }

  if (asksZooniverse && segments.length < 2) {
    const zvNames = zooniverse.slice(0, 4).map(z => z.name).join(', ');
    segments.push(
      `On Zooniverse, ${owner.name} contributes to ${zooniverse.length} international research projects including ${zvNames}. Check the Labs page for details.`
    );
  }

  if (asksWriting && segments.length < 2) {
    if (bestNote) {
      segments.push(
        `${owner.name} wrote "${bestNote.note.title}" (${bestNote.note.date}): ${bestNote.note.summary}`
      );
    } else {
      const titles = notes.slice(0, 3).map(n => `"${n.title}"`).join(', ');
      segments.push(
        `${owner.name} publishes technical walkthroughs on Medium and YouTube (@${owner.handle}), including ${titles}.`
      );
    }
  }

  if (asksContact && segments.length < 2) {
    segments.push(
      `Based in ${owner.location} (${owner.timezone}), ${owner.name} can be reached at ${owner.emailScrambled}, on LinkedIn/GitHub (@${owner.handle}), or directly via the Contact & Feedback page.`
    );
  }

  if (asksIdentity && segments.length === 0) {
    segments.push(
      `${owner.name} (@${owner.handle}) is a ${owner.headline} based in ${owner.location}. ${owner.bioParagraphs[0] || owner.heroSubheadline}`
    );
  }

  if (segments.length === 0 && bestKnowledge) {
    segments.push(bestKnowledge.item.content);
  }

  // Follow-up handling if user says "tell me more" or "elaborate"
  if (segments.length === 0 && history.length > 0) {
    const lastAssistant = [...history].reverse().find(m => m.role === 'assistant');
    if (lastAssistant && /\b(more|detail|elaborate|why|how|example)\b/i.test(lower)) {
      const p0 = projects[0];
      return `Going deeper: ${owner.bioParagraphs[1] || owner.heroSubheadline} For instance, in "${p0?.title}", he codified ${p0?.outcomeMetric}. Feel free to ask about any specific tool like Terraform, GitHub Actions, Docker, or SQL Injection!`;
    }
  }

  if (segments.length > 0) {
    return Array.from(new Set(segments)).slice(0, 2).join('\n\n');
  }

  return `${owner.name} (@${owner.handle}) is a ${owner.headline} in ${owner.location}. He builds least-privilege AWS Terraform baselines, automated DevSecOps CI/CD pipelines, and OWASP vulnerability labs. Ask me about any specific project, skill, his CV/Resume, or how to get in touch!`;
}

/**
 * Conversational parser that lets the Admin train `folio` or update portfolio facts
 * just by talking to it in natural language.
 */
export function parseAdminTrainingTurn(
  rawMessage: string,
  cmsData: PortfolioCMSData = DEFAULT_CMS_DATA
): AdminTrainingResult {
  const text = (rawMessage || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      reply: 'Tell me any fact, update, or instruction about yourself and I will immediately learn it and apply it across your portfolio.',
      addedKnowledge: []
    };
  }

  // 1. Check if admin is asking what folio currently knows
  if (
    /^(what do you know|list knowledge|show training|what have i taught|status|summary)\b/i.test(lower) ||
    lower === 'help'
  ) {
    const topics = cmsData.folioTraining.knowledgeItems.map(k => `• ${k.topic}`).join('\n');
    return {
      reply: `I currently hold **${cmsData.folioTraining.knowledgeItems.length} custom knowledge items** alongside your ${cmsData.projects.length} projects, ${cmsData.skills.length} skills, and full CV:\n${topics}\n\nJust tell me anything new—for example: *"Remember that I'm available for remote internships starting June"* or *"My favorite cloud tool is Terraform"*—and I'll save it immediately.`,
      addedKnowledge: []
    };
  }

  // 2. Check if admin is updating persona/tone instructions
  const toneMatch = text.match(
    /^(?:change|set|update|make)\s+(?:your\s+)?(?:tone|persona|style|instructions|behavior)\s+(?:to\s+|be\s+)?(.+)/i
  );
  if (toneMatch && toneMatch[1]) {
    const newTone = toneMatch[1].trim();
    const updatedInstructions = `${cmsData.folioTraining.customInstructions} Style directive: ${newTone}`;
    return {
      reply: `Got it! I've updated my response persona instructions to follow: "${newTone}".`,
      addedKnowledge: [],
      updatedInstructions
    };
  }

  // 3. Check if admin is adding a corner greeting bubble
  const bubbleMatch = text.match(
    /^(?:add|set|create)\s+(?:a\s+)?(?:greeting\s+|corner\s+|typing\s+)?bubble[:\s]+["']?(.+?)["']?$/i
  );
  if (bubbleMatch && bubbleMatch[1]) {
    const bubble = bubbleMatch[1].trim();
    return {
      reply: `Added "${bubble}" to my ambient corner typewriter lines!`,
      addedKnowledge: [],
      addedBubble: bubble
    };
  }

  // 4. Check if admin is updating CV availability or target role
  const availMatch = text.match(
    /(?:my\s+availability\s+is|i\s+am\s+available\s+for|update\s+availability\s+to)\s+(.+)/i
  );
  const resumePatch: Partial<ResumeConfig> = {};
  if (availMatch && availMatch[1]) {
    resumePatch.availability = availMatch[1].replace(/[.!]+$/, '').trim();
  }

  // 5. Extract structured Topic + Content from natural conversational statements
  // Patterns like "Topic: Content" or "Remember that ..." or general statements
  let cleanedFact = text
    .replace(
      /^(?:please\s+)?(?:remember\s+that|remember|learn\s+that|note\s+that|know\s+that|tell\s+(?:people|visitors)\s+that|when\s+(?:people|anyone|visitors)\s+ask\s+about\s+)/i,
      ''
    )
    .trim();

  let topic = 'Owner Update';
  let content = cleanedFact;

  const colonSplit = cleanedFact.match(/^([A-Za-z0-9 &/_-]{3,42}):\s*(.+)$/s);
  const askAboutMatch = text.match(
    /when\s+(?:people|visitors|anyone|someone)\s+asks?\s+about\s+([^,]+),\s*(?:tell\s+them|say\s+that|say|answer)?\s*(.+)/i
  );

  if (askAboutMatch) {
    topic = askAboutMatch[1].trim().replace(/^my\s+/i, '');
    topic = topic.charAt(0).toUpperCase() + topic.slice(1);
    content = askAboutMatch[2].trim();
  } else if (colonSplit) {
    topic = colonSplit[1].trim();
    content = colonSplit[2].trim();
  } else {
    // Infer a concise topic label from key domain nouns in the sentence
    if (/\b(intern|internship|job|role|hire|available|availability|remote|work)\b/i.test(cleanedFact)) {
      topic = 'Availability & Career Preferences';
    } else if (/\b(aws|cloud|terraform|iam|s3|vpc|kubernetes|docker)\b/i.test(cleanedFact)) {
      topic = 'Cloud & Infrastructure Focus';
    } else if (/\b(tryhackme|ctf|pentest|sqli|owasp|burp|vapt|offensive)\b/i.test(cleanedFact)) {
      topic = 'Offensive Security & Labs';
    } else if (/\b(university|degree|study|cgpa|semester|course|exam|graduation)\b/i.test(cleanedFact)) {
      topic = 'Academic & Education Update';
    } else if (/\b(hobby|interest|book|music|photography|language|goal)\b/i.test(cleanedFact)) {
      topic = 'Personal Interests & Goals';
    } else {
      const words = tokenize(cleanedFact).slice(0, 3);
      if (words.length > 0) {
        topic = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      }
    }
  }

  // Convert first-person ("I am", "I prefer", "My") into clear third-person or keep natural fact
  const normalizedContent = content
    .replace(/\bI am\b/gi, `${cmsData.owner.name} is`)
    .replace(/\bI'm\b/gi, `${cmsData.owner.name} is`)
    .replace(/\bI have\b/gi, `${cmsData.owner.name} has`)
    .replace(/\bI prefer\b/gi, `${cmsData.owner.name} prefers`)
    .replace(/\bI built\b/gi, `${cmsData.owner.name} built`)
    .replace(/\bmy\b/gi, `${cmsData.owner.name}'s`);

  return {
    reply: `Learned and saved under **${topic}**: "${normalizedContent}".${
      resumePatch.availability
        ? ` Also updated your CV availability status to "${resumePatch.availability}".`
        : ''
    } Visitors asking about this will now get this exact information immediately.`,
    addedKnowledge: [
      {
        topic,
        content: normalizedContent
      }
    ],
    ...(Object.keys(resumePatch).length > 0 ? { resumePatch } : {})
  };
}
