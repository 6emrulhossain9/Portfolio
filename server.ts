import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { DEFAULT_CMS_DATA } from './src/data/portfolioData.ts';
import {
  synthesizeIntelligentFolioReply,
  parseAdminTrainingTurn,
  type ChatTurn
} from './src/lib/folioEngine.ts';
import type { PortfolioCMSData } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory runtime CMS synchronization store
let runtimeCMSState: PortfolioCMSData = JSON.parse(JSON.stringify(DEFAULT_CMS_DATA));

async function generateWithLightGemini(
  ai: GoogleGenAI,
  params: {
    contents: any;
    systemInstruction?: string;
    responseSchema?: any;
  }
) {
  const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
  let lastErr: unknown;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          temperature: 0.35,
          maxOutputTokens: 450,
          ...(params.responseSchema
            ? {
                responseMimeType: 'application/json',
                responseSchema: params.responseSchema
              }
            : {})
        }
      });
      if (response.text) {
        return { text: response.text, model };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Gemini generation failed');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // Live CMS state endpoints so updates from Admin Panel apply across all sessions
  app.get('/api/cms', (_req, res) => {
    res.json({ data: runtimeCMSState });
  });

  app.put('/api/cms', (req, res) => {
    const incoming = req.body?.data;
    if (incoming && typeof incoming === 'object') {
      runtimeCMSState = {
        ...runtimeCMSState,
        ...incoming
      };
      return res.json({ ok: true, data: runtimeCMSState });
    }
    return res.status(400).json({ error: 'Invalid CMS payload' });
  });

  // Visitor Chat Endpoint: "folio" Personal Portfolio AI
  app.post('/api/folio/chat', async (req, res) => {
    try {
      const { question, context, history } = req.body as {
        question?: string;
        context?: Partial<PortfolioCMSData>;
        history?: ChatTurn[];
      };

      if (!question || typeof question !== 'string') {
        return res.status(400).json({ error: 'Question is required.' });
      }

      const activeContext: PortfolioCMSData = {
        ...runtimeCMSState,
        ...(context || {}),
        owner: { ...runtimeCMSState.owner, ...(context?.owner || {}) },
        resume: { ...runtimeCMSState.resume, ...(context?.resume || {}) },
        folioTraining: {
          ...runtimeCMSState.folioTraining,
          ...(context?.folioTraining || {})
        }
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        const reply = synthesizeIntelligentFolioReply(question, activeContext, history || []);
        return res.json({ reply, source: 'local-intelligent' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const owner = activeContext.owner;
      const resume = activeContext.resume;
      const training = activeContext.folioTraining;
      const projects = activeContext.projects || [];
      const skills = activeContext.skills || [];
      const notes = activeContext.notes || [];
      const zooniverse = activeContext.zooniverseProjects || [];

      const knowledgeString = (training.knowledgeItems || [])
        .map(k => `- [${k.topic}]: ${k.content}`)
        .join('\n');

      const projectsString = projects
        .map(
          p =>
            `- ${p.title} (${p.domain}, ${p.year}): ${p.subtitle} | Outcome: ${p.outcomeMetric} | Tools: ${p.tools.join(', ')} | Approach: ${p.approach}`
        )
        .join('\n');

      const skillsString = skills
        .map(s => `- ${s.area} (${s.category}, ${s.level}): ${s.note}`)
        .join('\n');

      const notesString = notes
        .map(n => `- "${n.title}" (${n.date}): ${n.summary}`)
        .join('\n');

      const systemInstruction = `
You are "folio", the intelligent personal portfolio AI for ${owner.name} (@${owner.handle}).
${training.customInstructions || ''}

OWNER PROFILE:
- Name: ${owner.name} (@${owner.handle})
- Headline: ${owner.headline}
- Tagline: ${owner.heroSubheadline}
- Bio: ${(owner.bioParagraphs || []).join(' ')}
- Location: ${owner.location} (${owner.timezone})
- Email: ${owner.emailScrambled}
- Links: GitHub (${owner.githubUrl}), LinkedIn (${owner.linkedinUrl}), TryHackMe (${owner.tryhackmeUrl}), YouTube (${owner.youtubeUrl}), Medium (${owner.mediumUrl}), Zooniverse (${owner.zooniverseUrl})
- Education: ${(owner.education || []).map(e => `${e.degree} at ${e.institution} (${e.period})`).join('; ')}
- Experience: ${(owner.experience || []).map(e => `${e.role} at ${e.organization} (${e.badge}, ${e.period}): ${e.description}`).join('; ')}
- Certifications: ${(owner.certifications || []).map(c => `${c.title} (${c.issuer}, ${c.year})`).join('; ')}

CV & RESUME:
- Target Role: ${resume.targetRole}
- Availability: ${resume.availability}
- Executive Summary: ${resume.summary}
- Highlights: ${(resume.highlights || []).join(' | ')}

OWNER-TRAINED KNOWLEDGE VAULT (HIGHEST PRIORITY):
${knowledgeString}

PROJECTS & CASE STUDIES:
${projectsString}

TECHNICAL SKILLS:
${skillsString}

TECHNICAL WRITING & TUTORIALS:
${notesString}

ZOONIVERSE RESEARCH (${zooniverse.length} projects):
${zooniverse.map(z => `${z.name} (${z.discipline})`).join(', ')}

RESPONSE RULES:
- Keep answers concise (2 to 4 sentences), clear, accurate, and natural.
- Prioritize facts from OWNER-TRAINED KNOWLEDGE VAULT whenever relevant.
- Never fabricate credentials or work experience not listed above.
`;

      const contents = [
        ...(Array.isArray(history)
          ? history.slice(-6).map(h => ({
              role: h.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: String(h.text || '') }]
            }))
          : []),
        {
          role: 'user',
          parts: [{ text: question }]
        }
      ];

      const { text, model } = await generateWithLightGemini(ai, {
        contents,
        systemInstruction
      });

      return res.json({
        reply: text.trim(),
        source: model
      });
    } catch {
      const { question, context, history } = req.body || {};
      const mergedContext = { ...runtimeCMSState, ...(context || {}) };
      return res.json({
        reply: synthesizeIntelligentFolioReply(
          String(question || ''),
          mergedContext,
          Array.isArray(history) ? history : []
        ),
        source: 'local-intelligent'
      });
    }
  });

  // Conversational Admin AI Trainer Endpoint: Admin talks to folio in natural language to teach it
  app.post('/api/folio/train', async (req, res) => {
    try {
      const { message, context } = req.body as {
        message?: string;
        context?: Partial<PortfolioCMSData>;
      };

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Training message is required.' });
      }

      const activeContext: PortfolioCMSData = {
        ...runtimeCMSState,
        ...(context || {}),
        owner: { ...runtimeCMSState.owner, ...(context?.owner || {}) },
        resume: { ...runtimeCMSState.resume, ...(context?.resume || {}) },
        folioTraining: {
          ...runtimeCMSState.folioTraining,
          ...(context?.folioTraining || {})
        }
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        const parsed = parseAdminTrainingTurn(message, activeContext);
        return res.json({ ...parsed, source: 'local-trainer' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const systemInstruction = `
You are "folio", the personal portfolio AI for ${activeContext.owner.name} (@${activeContext.owner.handle}).
You are currently in ADMIN TRAINING MODE talking directly to the portfolio owner (${activeContext.owner.name}).
The owner is telling you new facts, updates, preferences, availability changes, or persona instructions in natural language.

Your job:
1. Extract any new facts or Q&A knowledge from the owner's message into "addedKnowledge" (array of { topic, content }). Rewrite the content in clear third-person about ${activeContext.owner.name} so it is ready to answer visitor questions.
2. If the owner asks to change your tone/style/persona, set "updatedInstructions" to the updated system instruction string.
3. If the owner asks to add a corner greeting bubble, set "addedBubble" to that short string.
4. If the owner mentions a new availability status for their CV/Resume, set "availabilityUpdate" to that string.
5. Provide a warm, concise "reply" confirming exactly what you learned and saved.
`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Conversational confirmation to the admin explaining what folio learned or updated.'
          },
          addedKnowledge: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                content: { type: Type.STRING }
              },
              required: ['topic', 'content']
            }
          },
          updatedInstructions: {
            type: Type.STRING,
            description: 'Optional new custom persona instructions if the admin asked to change tone/behavior.'
          },
          addedBubble: {
            type: Type.STRING,
            description: 'Optional new corner greeting bubble text if requested.'
          },
          availabilityUpdate: {
            type: Type.STRING,
            description: 'Optional updated availability string if the admin mentioned a new availability status.'
          }
        },
        required: ['reply', 'addedKnowledge']
      };

      const { text, model } = await generateWithLightGemini(ai, {
        contents: message,
        systemInstruction,
        responseSchema
      });

      const parsedJson = JSON.parse(text);
      return res.json({
        reply: parsedJson.reply || 'Learned and saved to your portfolio knowledge vault.',
        addedKnowledge: Array.isArray(parsedJson.addedKnowledge) ? parsedJson.addedKnowledge : [],
        ...(parsedJson.updatedInstructions
          ? { updatedInstructions: parsedJson.updatedInstructions }
          : {}),
        ...(parsedJson.addedBubble ? { addedBubble: parsedJson.addedBubble } : {}),
        ...(parsedJson.availabilityUpdate
          ? { resumePatch: { availability: parsedJson.availabilityUpdate } }
          : {}),
        source: model
      });
    } catch {
      const { message, context } = req.body || {};
      const mergedContext = { ...runtimeCMSState, ...(context || {}) };
      const fallback = parseAdminTrainingTurn(String(message || ''), mergedContext);
      return res.json({ ...fallback, source: 'local-trainer' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
