import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FolioKnowledgeItem {
  id: string;
  topic: string;
  content: string;
}

interface FolioChatRequest {
  question: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  context?: {
    owner?: Record<string, unknown>;
    projects?: Array<Record<string, unknown>>;
    skills?: Array<Record<string, unknown>>;
    notes?: Array<Record<string, unknown>>;
    zooniverseProjects?: Array<Record<string, unknown>>;
    folioTraining?: {
      customInstructions?: string;
      knowledgeItems?: FolioKnowledgeItem[];
    };
  };
}

function buildLocalFolioAnswer(
  question: string,
  context?: FolioChatRequest['context']
): string {
  const q = question.toLowerCase();
  const owner = (context?.owner || {}) as Record<string, any>;
  const projects = (context?.projects || []) as Array<Record<string, any>>;
  const skills = (context?.skills || []) as Array<Record<string, any>>;
  const notes = (context?.notes || []) as Array<Record<string, any>>;
  const trainingItems = context?.folioTraining?.knowledgeItems || [];

  // 1. Check custom owner-trained knowledge items first for direct keyword match
  for (const item of trainingItems) {
    const topicWords = item.topic
      .toLowerCase()
      .split(/\W+/)
      .filter(w => w.length > 2);
    if (
      q.includes(item.topic.toLowerCase()) ||
      topicWords.some(word => q.includes(word))
    ) {
      return item.content;
    }
  }

  // 2. Specific topic answers
  if (q.includes('who') || q.includes('about') || q.includes('emrul') || q.includes('introduce')) {
    return `${owner.name || 'Md. Emrul Hossain'} (@${owner.handle || '6emrulhossain9'}) is a Cybersecurity Practitioner and B.Sc. Computer Science & Engineering student at Northern University Bangladesh in Dhaka. He ranks in the Top 6% globally on TryHackMe and focuses on AWS Cloud Security, Terraform IaC, DevSecOps CI/CD pipelines, and web vulnerability assessment.`;
  }

  if (q.includes('education') || q.includes('university') || q.includes('study') || q.includes('college') || q.includes('degree')) {
    const eduList = Array.isArray(owner.education)
      ? owner.education.map((e: any) => `${e.degree} at ${e.institution} (${e.period})`).join('; ')
      : 'B.Sc. in Computer Science & Engineering at Northern University Bangladesh (2023–2027)';
    return `Emrul is pursuing his ${eduList}.`;
  }

  if (q.includes('project') || q.includes('work') || q.includes('built') || q.includes('portfolio') || q.includes('case stud')) {
    const topProjects = projects
      .slice(0, 4)
      .map(p => `• **${p.title}** (${p.domain}): ${p.outcomeMetric || p.subtitle}`)
      .join('\n');
    return `Here are some of Emrul's key security & engineering projects:\n${topProjects}\n\nYou can explore the full technical breakdowns in the **Projects** tab.`;
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('tool') || q.includes('tech') || q.includes('aws') || q.includes('cloud')) {
    const skillNames = skills.map(s => `${s.area} (${s.level})`).join(', ');
    return `Emrul's core technical stack spans AWS IAM & Cloud Security, Terraform IaC, GitHub Actions DevSecOps gates (Gitleaks, Semgrep, Trivy, Checkov), Web App VAPT (SQLi, OWASP Top 10), and Cisco Packet Tracer network routing. Current focus areas: ${skillNames}.`;
  }

  if (q.includes('tryhackme') || q.includes('rank') || q.includes('ctf') || q.includes('hack')) {
    return `Emrul (@6emrulhossain9) ranks in the **Top 6% globally on TryHackMe**, completing offensive and defensive labs across Linux privilege escalation, SQL injection, OWASP Top 10 exploitation, and SIEM log triage.`;
  }

  if (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('reach') || q.includes('intern') || q.includes('job')) {
    return `You can reach Md. Emrul Hossain directly at **${owner.emailScrambled || '6emrulhossain9@gmail.com'}**, via LinkedIn (linkedin.com/in/6emrulhossain9), or through the **Contact & Feedback** page. He is open to Cloud Security & DevSecOps internships, junior roles, and security research collaborations.`;
  }

  if (q.includes('zooniverse') || q.includes('research') || q.includes('science') || q.includes('space')) {
    return `Beyond cybersecurity, Emrul is an active Citizen Science volunteer on Zooniverse (@6emrulhossain9), contributing to 7+ research projects including Planet Hunters TESS, Bursts from Space, Baby Star Search, and HumBug bioacoustic surveillance.`;
  }

  if (q.includes('write') || q.includes('blog') || q.includes('medium') || q.includes('youtube') || q.includes('tutorial')) {
    const noteTitles = notes.slice(0, 3).map(n => `"${n.title}"`).join(', ');
    return `Emrul shares step-by-step security walkthroughs and networking labs on Medium and YouTube (@6emrulhossain9), including ${noteTitles || 'TryHackMe SQL Injection walkthroughs and Cisco Packet Tracer multi-router guides'}.`;
  }

  return `${owner.name || 'Md. Emrul Hossain'} (@${owner.handle || '6emrulhossain9'}) is a Cybersecurity Practitioner (TryHackMe Top 6%) and CSE student at Northern University Bangladesh focusing on AWS Cloud Security, DevSecOps automation, and Web App VAPT. Feel free to ask me about his **projects**, **skills**, **education**, **TryHackMe labs**, or **how to contact him**!`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  app.post('/api/folio/chat', async (req, res) => {
    const body = req.body as FolioChatRequest;
    const question = (body?.question || '').trim();

    if (!question) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json({
        reply: buildLocalFolioAnswer(question, body.context),
        source: 'local-knowledge'
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const owner = body.context?.owner || {};
      const projects = (body.context?.projects || []).map((p: any) => ({
        title: p.title,
        domain: p.domain,
        status: p.status,
        outcome: p.outcomeMetric,
        tools: p.tools
      }));
      const skills = (body.context?.skills || []).map((s: any) => ({
        area: s.area,
        level: s.level,
        note: s.note
      }));
      const customInstructions =
        body.context?.folioTraining?.customInstructions ||
        'Be concise, warm, professional, and direct. Keep answers under 3 short paragraphs.';
      const customKnowledge = (body.context?.folioTraining?.knowledgeItems || [])
        .map(k => `- [${k.topic}]: ${k.content}`)
        .join('\n');

      const systemInstruction = `You are "folio", the personal portfolio AI assistant for Md. Emrul Hossain (@6emrulhossain9).
Your job is to answer visitor questions about Md. Emrul Hossain accurately, concisely, and engagingly based on his verified portfolio data and custom owner training below.

OWNER INSTRUCTIONS:
${customInstructions}

OWNER CUSTOM TRAINED KNOWLEDGE BASE (HIGHEST PRIORITY):
${customKnowledge || 'None added yet.'}

LIVE PORTFOLIO PROFILE DATA:
${JSON.stringify(owner, null, 2)}

PROJECTS & CASE STUDIES:
${JSON.stringify(projects, null, 2)}

SKILLS:
${JSON.stringify(skills, null, 2)}

GUIDELINES:
- Always refer to yourself as "folio" if asked who you are.
- Keep answers clean, scannable, and brief (2-4 sentences or short bullet points). Never over-explain.
- Only answer questions related to Md. Emrul Hossain, his skills, projects, education, research, availability, or cybersecurity work. If asked something unrelated, politely steer the conversation back to Emrul's work.`;

      const recentHistory = (body.history || [])
        .slice(-6)
        .map(h => `${h.role === 'user' ? 'Visitor' : 'folio'}: ${h.text}`)
        .join('\n');

      const prompt = recentHistory
        ? `Conversation history:\n${recentHistory}\n\nVisitor question: ${question}`
        : question;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.4
        }
      });

      const replyText =
        response.text?.trim() || buildLocalFolioAnswer(question, body.context);

      res.json({
        reply: replyText,
        source: 'gemini'
      });
    } catch (err) {
      res.json({
        reply: buildLocalFolioAnswer(question, body.context),
        source: 'fallback'
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
