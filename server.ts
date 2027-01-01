import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface CoachContext {
  name?: string;
  goal?: string;
  experience?: string;
  dietType?: string;
  language?: string;
  todayFocus?: string;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiReady: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  app.post('/api/ai/coach', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI Coach key configure nahi hai. Settings > Secrets mein GEMINI_API_KEY check karein.',
      });
      return;
    }

    const body = req.body as {
      prompt?: unknown;
      history?: unknown;
      context?: CoachContext;
    };

    const rawPrompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!rawPrompt) {
      res.status(400).json({ error: 'Please type a fitness question first.' });
      return;
    }
    const prompt = rawPrompt.slice(0, 1200);

    const ctx = body?.context ?? {};
    const safeLang = ctx.language === 'hi' ? 'Hindi (Devanagari/simple Hinglish)' : 'English & crisp Hinglish when natural';
    const systemInstruction = [
      'You are FITPRO Coach, an expert certified gym trainer and Indian sports nutrition guide.',
      `Reply clearly in ${safeLang}. Keep responses concise, structured with short bullet lines, practical, and easy to read on a phone screen (under 180 words unless user asks for a full plan).`,
      'Prioritize safe exercise form, proper warm-up, progressive overload, realistic recovery, and practical Indian veg/non-veg high-protein foods.',
      'Never give unsafe medical diagnoses or steroid recommendations.',
      ctx.name ? `Athlete name: ${String(ctx.name).slice(0, 60)}` : '',
      ctx.goal ? `Goal: ${String(ctx.goal).slice(0, 40)}` : '',
      ctx.experience ? `Experience: ${String(ctx.experience).slice(0, 30)}` : '',
      ctx.dietType ? `Diet preference: ${String(ctx.dietType).slice(0, 20)}` : '',
      ctx.todayFocus ? `Today's workout focus: ${String(ctx.todayFocus).slice(0, 60)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const safeHistory: ChatTurn[] = Array.isArray(body?.history)
      ? body.history
          .slice(-8)
          .filter(
            (m): m is ChatTurn =>
              Boolean(m) &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 800) }))
      : [];

    const conversationTranscript = safeHistory
      .map((m) => `${m.role === 'user' ? 'User' : 'FITPRO Coach'}: ${m.text}`)
      .join('\n');

    const fullInput = conversationTranscript
      ? `${conversationTranscript}\nUser: ${prompt}`
      : prompt;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: fullInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Coach response was empty. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upstream AI error.';
      console.error('AI coach error:', message);
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Rate limit reached. Thodi der baad try karein ya API quota check karein.',
        });
        return;
      }
      if (
        message.includes('403') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID')
      ) {
        res.status(403).json({
          error: 'API key valid nahi hai. Settings > Secrets mein check karein.',
        });
        return;
      }
      res.status(500).json({ error: 'AI Coach se connect nahi ho paya. Dobara try karein.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api\/).*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FITPRO server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FITPRO server:', err);
  process.exit(1);
});
