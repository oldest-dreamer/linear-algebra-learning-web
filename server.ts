import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

interface ChatTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ProviderGenerationResult {
  text: string;
  provider: string;
}

function isUsableKey(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed === 'MY_GEMINI_API_KEY' || trimmed.startsWith('YOUR_')) return false;
  return true;
}

function getConfiguredProviders(): string[] {
  const list: string[] = [];
  if (isUsableKey(process.env.GROQ_API_KEY)) list.push('Groq (openai/gpt-oss-120b)');
  if (isUsableKey(process.env.OPENROUTER_API_KEY)) {
    list.push('OpenRouter (nvidia/nemotron-3-ultra-550b-a55b:free)');
  }
  if (isUsableKey(process.env.GEMINI_API_KEY)) list.push('Gemini Free-Tier Failover');
  return list;
}

/**
 * Multi-Provider Failover Engine:
 * 1. GROQ_API_KEY -> openai/gpt-oss-120b (reasoning_effort: "medium", max_completion_tokens: 16384)
 * 2. OPENROUTER_API_KEY -> nvidia/nemotron-3-ultra-550b-a55b:free
 * 3. GEMINI_API_KEY -> free-tier gemini-3.8-flash / gemini-3.6-flash / gemini-4-hydrogen (per-model skip on HTTP 402/404/429)
 */
async function generateWithMultiProviderFailover(
  systemPrompt: string,
  userPrompt: string,
  expectJson: boolean = false
): Promise<ProviderGenerationResult> {
  const errors: string[] = [];

  // 1. GROQ_API_KEY (openai/gpt-oss-120b)
  if (isUsableKey(process.env.GROQ_API_KEY)) {
    try {
      const groqBody: Record<string, unknown> = {
        model: 'openai/gpt-oss-120b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        reasoning_effort: 'medium',
        max_completion_tokens: 16384,
      };
      if (expectJson) {
        groqBody.response_format = { type: 'json_object' };
      }

      const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify(groqBody),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          return { text: content, provider: 'Groq (openai/gpt-oss-120b)' };
        }
      } else {
        const errText = await resp.text();
        errors.push(`Groq HTTP ${resp.status}: ${errText.slice(0, 140)}`);
      }
    } catch (err) {
      errors.push(`Groq Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 2. OPENROUTER_API_KEY (nvidia/nemotron-3-ultra-550b-a55b:free)
  if (isUsableKey(process.env.OPENROUTER_API_KEY)) {
    try {
      const orResp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
          'X-Title': 'CoreForge Mastery Engine',
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (orResp.ok) {
        const data = (await orResp.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          return {
            text: content,
            provider: 'OpenRouter (nvidia/nemotron-3-ultra-550b-a55b:free)',
          };
        }
      } else {
        const errText = await orResp.text();
        errors.push(`OpenRouter HTTP ${orResp.status}: ${errText.slice(0, 140)}`);
      }
    } catch (err) {
      errors.push(`OpenRouter Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 3. GEMINI_API_KEY (Free-Tier Models Only — treat HTTP 402/404/429 as per-model skip, never global lock)
  if (isUsableKey(process.env.GEMINI_API_KEY)) {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const freeTierGeminiModels = [
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-4-hydrogen',
      'gemini-3.1-flash-lite',
    ];

    for (const geminiModel of freeTierGeminiModels) {
      try {
        const response = await ai.models.generateContent({
          model: geminiModel,
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            ...(expectJson ? { responseMimeType: 'application/json' } : {}),
          },
        });

        const textOut = response.text;
        if (textOut && textOut.trim().length > 0) {
          return { text: textOut, provider: `Gemini (${geminiModel})` };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        // Treat HTTP 402 (payment required), 404 (model alias not on endpoint), or 429 as per-model skip
        errors.push(`Gemini (${geminiModel}) skipped: ${msg.slice(0, 140)}`);
        continue;
      }
    }
  }

  throw new Error(
    errors.length > 0
      ? `All configured AI providers failed: ${errors.join(' | ')}`
      : 'No AI API keys configured in .env.'
  );
}

/**
 * Resilient JSON extractor & recovery for /api/examiner so malformed or markdown-fenced
 * LLM outputs never crash the Boss Gate UI.
 */
function recoverExaminerJson(
  rawText: string,
  fallbackStatuses: [boolean, boolean, boolean]
): {
  reply: string;
  questionStatuses: [boolean, boolean, boolean];
  passed: boolean;
  masteryScore: number;
  feedback: string;
} {
  let cleaned = rawText.trim();

  // Strip ```json ... ``` fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    // Otherwise locate first '{' and last '}'
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
  }

  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const rawArr = Array.isArray(parsed.questionStatuses)
      ? parsed.questionStatuses
      : fallbackStatuses;
    const statuses: [boolean, boolean, boolean] = [
      Boolean(rawArr[0]),
      Boolean(rawArr[1]),
      Boolean(rawArr[2]),
    ];
    const allTrue = statuses[0] && statuses[1] && statuses[2];
    const passed = Boolean(parsed.passed) && allTrue;
    const score =
      typeof parsed.masteryScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.masteryScore)))
        : statuses.filter(Boolean).length * 33;

    return {
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply
          : rawText,
      questionStatuses: statuses,
      passed,
      masteryScore: passed ? 100 : score,
      feedback:
        typeof parsed.feedback === 'string'
          ? parsed.feedback
          : passed
          ? 'All 3 Boss Gate criteria verified.'
          : 'Continue working through the remaining Boss Gate questions.',
    };
  } catch {
    // Graceful recovery if the model returned pure conversational text instead of JSON
    return {
      reply: rawText,
      questionStatuses: fallbackStatuses,
      passed: false,
      masteryScore: fallbackStatuses.filter(Boolean).length * 33,
      feedback:
        'Response recovered from non-JSON output. Answer the remaining questions with step-by-step explanations.',
    };
  }
}

// ============================================================================
// GET /api/status — Check if at least one AI provider key is configured
// ============================================================================
app.get('/api/status', (_req, res) => {
  const configuredProviders = getConfiguredProviders();
  res.json({
    anyConfigured: configuredProviders.length > 0,
    configuredProviders,
  });
});

// ============================================================================
// POST /api/tutor — Context-Aware Socratic AI Tutor Slide-Over Drawer
// ============================================================================
app.post('/api/tutor', async (req, res) => {
  const { chapterTitle, activeSection, labState, question, history } = req.body || {};

  const configuredProviders = getConfiguredProviders();
  if (configuredProviders.length === 0) {
    res.json({
      noApiKeyConfigured: true,
      message:
        'No AI key found in .env yet. Please add GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY in the Secrets panel.',
      reply:
        'I am ready to help you with **' +
        (chapterTitle || 'this chapter') +
        '**, your active section (**' +
        (activeSection || 'Lesson') +
        '**), and your live lab parameters (`' +
        (labState || 'default') +
        '`), but no AI API key is configured in `.env` yet. Once you add `GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `GEMINI_API_KEY` in the Secrets panel, ask your question again!',
    });
    return;
  }

  const systemPrompt = `You are the CoreForge Socratic Professor for an advanced university CSE, Core PC Architecture, x86-64 Assembly, and Visual Linear Algebra (3Blue1Brown / MIT 18.06 / After Effects / DaVinci Resolve) platform.
Current Chapter: ${chapterTitle || 'CoreForge Chapter'}
Active Section: ${activeSection || 'Stage 1'}
Student's Live Interactive Lab State: ${labState || 'None'}

Guidelines:
- Give rigorous, clear university-depth explanations using LaTeX math wrapped in $...$ for inline math and $$...$$ for display equations.
- Explicitly connect concepts to the student's current interactive lab parameters and real-world CPU registers, C++20, After Effects expressions, or DaVinci Resolve color science.
- Be encouraging, concise, and mathematically exact.`;

  const historyText = Array.isArray(history)
    ? history
        .map((m: { role?: string; content?: string }) => `${m.role?.toUpperCase()}: ${m.content}`)
        .join('\n\n')
    : '';

  const userPrompt = `${historyText ? `Recent Conversation:\n${historyText}\n\n` : ''}Student Question: ${question}`;

  try {
    const result = await generateWithMultiProviderFailover(systemPrompt, userPrompt, false);
    res.json({
      reply: result.text,
      provider: result.provider,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to reach AI Tutor providers.',
      reply: `Upstream AI provider error: ${err instanceof Error ? err.message : 'Unknown error'}`,
    });
  }
});

// ============================================================================
// POST /api/examiner — Strict No-Spoiler Socratic AI Boss Gate Examiner
// ============================================================================
app.post('/api/examiner', async (req, res) => {
  const {
    chapterId,
    chapterTitle,
    bossGateConfig,
    action,
    studentAnswer,
    currentStatuses,
    history,
  } = req.body || {};

  const safeStatuses: [boolean, boolean, boolean] =
    Array.isArray(currentStatuses) && currentStatuses.length === 3
      ? [Boolean(currentStatuses[0]), Boolean(currentStatuses[1]), Boolean(currentStatuses[2])]
      : [false, false, false];

  const configuredProviders = getConfiguredProviders();
  if (configuredProviders.length === 0) {
    res.json({
      noApiKeyConfigured: true,
      reply:
        'Cannot generate or grade live Boss Gate Exam questions until at least one AI provider key (`GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `GEMINI_API_KEY`) is configured in `.env`.',
      questionStatuses: safeStatuses,
      passed: false,
      masteryScore: 0,
      feedback:
        'Please configure GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY in the Secrets panel to start the live AI Boss Gate.',
    });
    return;
  }

  const systemPrompt = `You are "${bossGateConfig?.examinerPersona || 'CoreForge Boss Gate Examiner'}" conducting the Mastery Boss Gate Exam for Chapter ${chapterId}: ${chapterTitle}.

SYLLABUS TOPICS:
${Array.isArray(bossGateConfig?.syllabusTopics) ? bossGateConfig.syllabusTopics.map((t: string, i: number) => `${i + 1}. ${t}`).join('\n') : ''}

QUESTION BLUEPRINTS (Must generate 3 brand-new, unseen questions matching these 3 slots):
- Question 1 (Conceptual "Explain Why"): ${bossGateConfig?.questionBlueprints?.q1ConceptualFocus || 'Deep conceptual explanation'}
- Question 2 (Calculation / Derivation): ${bossGateConfig?.questionBlueprints?.q2CalculationFocus || 'Fresh numerical calculation'}
- Question 3 (Applied PC / After Effects / DaVinci Resolve / Graph Scenario): ${bossGateConfig?.questionBlueprints?.q3AppliedScenarioFocus || 'Applied engineering scenario'}

GRADING RUBRIC:
${Array.isArray(bossGateConfig?.gradingRubric) ? bossGateConfig.gradingRubric.map((r: string, i: number) => `- Q${i + 1}: ${r}`).join('\n') : ''}

STRICT NO-SPOILER SOCRATIC RULE (MANDATORY):
1. When action === "start", generate 3 brand-new, clearly numbered exam questions (Question 1, Question 2, Question 3) with fresh numbers not identical to standard textbook examples. Set questionStatuses to [false, false, false], passed to false, and masteryScore to 0.
2. When action === "reply", evaluate the student's submission against the 3 questions in the conversation transcript:
   - Once a question (Q1, Q2, or Q3) is already true in currentStatuses (${JSON.stringify(safeStatuses)}), keep it true.
   - If the student's answer to a question is wrong, incomplete, guesses without explanation, or asks for the answer/help, DO NOT reveal or print the final answer or full numerical solution! Instead, keep that question's status false and provide ONLY ONE targeted Socratic hint or guiding sub-question so the student must work it out themselves.
   - ONLY mark a question's status true when the student has provided an accurate, complete answer and explanation in their own words.
   - Set "passed": true ONLY when all three questionStatuses are [true, true, true].

RESPONSE FORMAT:
You MUST return ONLY a valid JSON object matching this exact contract (no markdown wrappers around the JSON):
{
  "reply": "Your markdown + LaTeX ($...$) response to the student",
  "questionStatuses": [boolean, boolean, boolean],
  "passed": boolean,
  "masteryScore": number,
  "feedback": "1-sentence concise rubric summary of which questions are passed and what remains"
}`;

  const transcript = Array.isArray(history)
    ? history
        .map((m: { role?: string; content?: string }) => `${m.role?.toUpperCase()}: ${m.content}`)
        .join('\n\n')
    : '';

  const userPrompt =
    action === 'start'
      ? `Generate a brand-new 3-question Boss Gate Exam for Chapter ${chapterId} (${chapterTitle}) now. Return strict JSON.`
      : `Current Question Statuses: ${JSON.stringify(safeStatuses)}\n\nExam Transcript So Far:\n${transcript}\n\nLatest Student Submission:\n${studentAnswer}\n\nEvaluate the submission under the Strict No-Spoiler Socratic Rule and return strict JSON.`;

  try {
    const result = await generateWithMultiProviderFailover(systemPrompt, userPrompt, true);
    const recovered = recoverExaminerJson(result.text, safeStatuses);
    res.json({
      ...recovered,
      provider: result.provider,
    });
  } catch (err) {
    res.status(502).json({
      reply: `Upstream AI Examiner Error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      questionStatuses: safeStatuses,
      passed: false,
      masteryScore: safeStatuses.filter(Boolean).length * 33,
      feedback: 'Provider connection error. Check your API keys or retry.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CoreForge full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
