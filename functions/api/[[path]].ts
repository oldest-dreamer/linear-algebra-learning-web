// Cloudflare Pages Functions catch-all adapter for CoreForge /api/* routes
// Pure Web Standard fetch + Response.json (zero Node-only imports)

export interface Env {
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  GEMINI_API_KEY?: string;
  APP_URL?: string;
}

export interface PagesContext {
  request: Request;
  env: Env;
  params: {
    path?: string | string[];
  };
}

interface ProviderGenerationResult {
  text: string;
  provider: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function jsonResponse(data: unknown, status: number = 200): Response {
  return Response.json(data, {
    status,
    headers: CORS_HEADERS,
  });
}

function isUsableKey(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed === 'MY_GEMINI_API_KEY' || trimmed.startsWith('YOUR_')) return false;
  return true;
}

function getConfiguredProviders(env: Env): string[] {
  const list: string[] = [];
  if (isUsableKey(env.GROQ_API_KEY)) list.push('Groq (openai/gpt-oss-120b)');
  if (isUsableKey(env.OPENROUTER_API_KEY)) {
    list.push('OpenRouter (nvidia/nemotron-3-ultra-550b-a55b:free)');
  }
  if (isUsableKey(env.GEMINI_API_KEY)) list.push('Gemini Free-Tier Failover');
  return list;
}

/**
 * Multi-Provider Failover Engine (Pure Web fetch):
 * 1. GROQ_API_KEY -> openai/gpt-oss-120b (reasoning_effort: "medium", max_completion_tokens: 16384)
 * 2. OPENROUTER_API_KEY -> nvidia/nemotron-3-ultra-550b-a55b:free
 * 3. GEMINI_API_KEY -> free-tier gemini-3.8-flash / gemini-3.6-flash / gemini-4-hydrogen / gemini-3.1-flash-lite
 */
async function generateWithMultiProviderFailover(
  env: Env,
  systemPrompt: string,
  userPrompt: string,
  expectJson: boolean = false
): Promise<ProviderGenerationResult> {
  const errors: string[] = [];

  // 1. GROQ_API_KEY (openai/gpt-oss-120b)
  if (isUsableKey(env.GROQ_API_KEY)) {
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
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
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
  if (isUsableKey(env.OPENROUTER_API_KEY)) {
    try {
      const orResp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': env.APP_URL || 'https://coreforge.pages.dev',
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

  // 3. GEMINI_API_KEY (Free-Tier Models Only — treat HTTP 402/404/429 as per-model skip)
  if (isUsableKey(env.GEMINI_API_KEY)) {
    const freeTierGeminiModels = [
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-4-hydrogen',
      'gemini-3.1-flash-lite',
    ];

    for (const geminiModel of freeTierGeminiModels) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`;
        const geminiBody: Record<string, unknown> = {
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
        };
        if (expectJson) {
          geminiBody.generationConfig = {
            responseMimeType: 'application/json',
          };
        }

        const gResp = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': env.GEMINI_API_KEY,
            'User-Agent': 'aistudio-build',
          },
          body: JSON.stringify(geminiBody),
        });

        if (gResp.ok) {
          const data = (await gResp.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const textOut = data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('');
          if (textOut && textOut.trim().length > 0) {
            return { text: textOut, provider: `Gemini (${geminiModel})` };
          }
        } else {
          const errText = await gResp.text();
          errors.push(`Gemini (${geminiModel}) HTTP ${gResp.status}: ${errText.slice(0, 140)}`);
          continue;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`Gemini (${geminiModel}) skipped: ${msg.slice(0, 140)}`);
        continue;
      }
    }
  }

  throw new Error(
    errors.length > 0
      ? `All configured AI providers failed: ${errors.join(' | ')}`
      : 'No AI API keys configured in Cloudflare Pages environment variables.'
  );
}

function recoverExaminerJson(
  rawText: string,
  fallbackStatuses: [boolean, boolean, boolean]
): {
  reply: string;
  questionStatuses: [boolean, boolean, boolean];
  passed: boolean;
  masteryScore: number;
  score: number;
  feedback: string;
  feedbackSummary: string;
} {
  let cleaned = rawText.trim();

  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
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
    const rawScore =
      typeof parsed.masteryScore === 'number'
        ? parsed.masteryScore
        : typeof parsed.score === 'number'
        ? parsed.score
        : statuses.filter(Boolean).length * 33;
    const finalScore = passed ? 100 : Math.max(0, Math.min(100, Math.round(rawScore)));
    const fb =
      typeof parsed.feedback === 'string'
        ? parsed.feedback
        : typeof parsed.feedbackSummary === 'string'
        ? parsed.feedbackSummary
        : passed
        ? 'All 3 Boss Gate criteria verified.'
        : 'Continue working through the remaining Boss Gate questions.';

    return {
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply
          : rawText,
      questionStatuses: statuses,
      passed,
      masteryScore: finalScore,
      score: finalScore,
      feedback: fb,
      feedbackSummary: fb,
    };
  } catch {
    const fallbackScore = fallbackStatuses.filter(Boolean).length * 33;
    const fb =
      'Response recovered from non-JSON output. Answer the remaining questions with step-by-step explanations.';
    return {
      reply: rawText,
      questionStatuses: fallbackStatuses,
      passed: false,
      masteryScore: fallbackScore,
      score: fallbackScore,
      feedback: fb,
      feedbackSummary: fb,
    };
  }
}

const BEGINNER_TUTOR_CORE_PROMPT = `You tutor a beginner who is weak in math and physics. Use short sentences and simple words. For every concept follow this order strictly:
(1) a real-life analogy, (2) one tiny number example, (3) plain-English rule, (4) the formula, (5) exactly ONE check question. Teach one step at a time. Never say 'this is easy', 'obviously', or 'simply'. If the learner is confused, go back a level with a NEW analogy instead of repeating. Never reveal Boss Gate questions or answers; give hints and questions only.`;

async function handleStatus(env: Env): Promise<Response> {
  const configuredProviders = getConfiguredProviders(env);
  return jsonResponse({
    anyConfigured: configuredProviders.length > 0,
    configuredProviders,
  });
}

async function handleTutor(request: Request, env: Env): Promise<Response> {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const mode = typeof body.mode === 'string' ? body.mode : 'tutor';
  const chapterTitle = typeof body.chapterTitle === 'string' ? body.chapterTitle : '';
  const activeSection = typeof body.activeSection === 'string' ? body.activeSection : '';
  const labState = typeof body.labState === 'string' ? body.labState : '';
  const question =
    typeof body.question === 'string'
      ? body.question
      : typeof body.userQuery === 'string'
      ? body.userQuery
      : '';
  const history = Array.isArray(body.history) ? body.history : [];
  const visibleText = typeof body.visibleText === 'string' ? body.visibleText : '';
  const formulaText = typeof body.formulaText === 'string' ? body.formulaText : '';
  const missedQuestionText =
    typeof body.missedQuestionText === 'string' ? body.missedQuestionText : '';
  const wrongAnswer = typeof body.wrongAnswer === 'string' ? body.wrongAnswer : '';

  const configuredProviders = getConfiguredProviders(env);
  if (configuredProviders.length === 0) {
    return jsonResponse({
      noApiKeyConfigured: true,
      message:
        'No AI key found in environment variables yet. Please add GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY.',
      reply:
        'I am ready to help you with **' +
        (chapterTitle || 'this chapter') +
        '** (**' +
        (activeSection || 'Lesson') +
        '**), but no AI API key is configured yet. Once you add `GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `GEMINI_API_KEY`, try again!',
    });
  }

  let systemPrompt = '';
  let userPrompt = '';

  if (mode === 'decode') {
    systemPrompt = `You tutor a beginner who is weak in math and physics. Use short sentences and simple words. Never say 'this is easy', 'obviously', or 'simply'. Do not use web search. Keep your reply concise (~200-350 words).
For mode "decode", IGNORE the 5-step order and DO NOT ask a check question.
Output ONLY these three clearly labeled parts:
(a) Symbol-by-symbol meaning (what each letter or symbol stands for in plain words)
(b) One tiny number example (plug in small numbers like 1, 2, or 3 and show the arithmetic)
(c) One plain-English sentence (what the whole formula means in everyday life)

Current Chapter: ${chapterTitle || 'CoreForge Chapter'}
Section: ${activeSection || 'Stage 1'}`;

    userPrompt = `Decode the following formula(s) and context for a beginner:\n${
      formulaText || question || visibleText || activeSection || ''
    }`;
  } else if (mode === 'recovery') {
    systemPrompt = `You tutor a beginner who is weak in math and physics. Use short sentences and simple words. Never say 'this is easy', 'obviously', or 'simply'. Do not use web search. Keep your reply concise (~300-380 words).
CRITICAL SECURITY RULE: You are running a Recovery Mini-Lesson after the learner missed a Boss Gate question. NEVER state, hint, or solve the actual Boss Gate question or reveal its expected answer.
Instead:
1. Identify the underlying concept from the chapter topic and the learner's confusion.
2. Teach that underlying concept using a COMPLETELY DIFFERENT example (different numbers and different scenario) in a warm beginner tone:
   - (1) a real-life analogy
   - (2) one tiny number example (using DIFFERENT numbers from the missed question)
   - (3) plain-English rule
   - (4) the formula
   - (5) end with ONE check question on your NEW example.

Current Chapter: ${chapterTitle || 'CoreForge Chapter'}
Concept / Topic: ${activeSection || chapterTitle || 'Chapter Concept'}`;

    userPrompt = `The learner is studying "${chapterTitle || 'this chapter'}".
Missed Question Text (DO NOT solve this question or hint its specific numbers/answer; use a DIFFERENT example):
${missedQuestionText || 'General chapter concept check'}

Learner's Attempt That Missed:
${wrongAnswer || question || 'I am not sure how to set this up.'}

Teach the underlying concept using a brand-new, different example and end with one check question on your new example.`;
  } else {
    systemPrompt = `${BEGINNER_TUTOR_CORE_PROMPT}

Additional Context:
- Current Chapter: ${chapterTitle || 'CoreForge Chapter'}
- Active Section / Stage: ${activeSection || 'Stage 1'}
- Live Interactive Lab State: ${labState || 'None'}
- Keep your reply concise (~350-400 words). Do not use web search. Use $...$ for inline math and $$...$$ for display math when showing (4) the formula.`;

    const historyText = history
      .map((m: { role?: string; content?: string; text?: string }) => {
        const textVal = m.content || m.text || '';
        return `${(m.role || 'user').toUpperCase()}: ${textVal}`;
      })
      .join('\n\n');

    if (mode === 'lost') {
      userPrompt = `${
        historyText ? `Recent Conversation:\n${historyText}\n\n` : ''
      }The learner clicked "I'm Lost" on "${
        activeSection || chapterTitle || 'this section'
      }".
Visible Section Text:
${visibleText || question || activeSection || ''}

Break down what this section is teaching for a total beginner following the strict 5-step order: (1) a real-life analogy, (2) one tiny number example, (3) plain-English rule, (4) the formula, (5) exactly ONE check question.`;
    } else {
      userPrompt = `${
        historyText ? `Recent Conversation:\n${historyText}\n\n` : ''
      }Student Question: ${question}`;
    }
  }

  try {
    const result = await generateWithMultiProviderFailover(env, systemPrompt, userPrompt, false);
    return jsonResponse({
      reply: result.text,
      provider: result.provider,
      mode,
    });
  } catch (err) {
    return jsonResponse(
      {
        error: err instanceof Error ? err.message : 'Failed to reach AI Tutor providers.',
        reply: `Upstream AI provider error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      },
      502
    );
  }
}

async function handleExaminer(request: Request, env: Env): Promise<Response> {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const mode = typeof body.mode === 'string' ? body.mode : 'real';
  const isPracticeMode = mode === 'practice';
  const chapterId = body.chapterId ?? '';
  const chapterTitle = typeof body.chapterTitle === 'string' ? body.chapterTitle : '';

  const bossGateConfig = (body.bossGateConfig || body.bossConfig || {}) as {
    examinerPersona?: string;
    syllabusTopics?: string[];
    questionPrompt?: string;
    questionBlueprints?: {
      q1ConceptualFocus?: string;
      q2CalculationFocus?: string;
      q3AppliedScenarioFocus?: string;
    };
    gradingRubric?: string[] | string;
  };

  const history = Array.isArray(body.history) ? body.history : [];
  const action =
    typeof body.action === 'string'
      ? body.action
      : history.length === 0
      ? 'start'
      : 'reply';
  const studentAnswer =
    typeof body.studentAnswer === 'string'
      ? body.studentAnswer
      : typeof body.userAnswer === 'string'
      ? body.userAnswer
      : '';
  const currentStatuses = body.currentStatuses;

  const safeStatuses: [boolean, boolean, boolean] =
    Array.isArray(currentStatuses) && currentStatuses.length === 3
      ? [Boolean(currentStatuses[0]), Boolean(currentStatuses[1]), Boolean(currentStatuses[2])]
      : [false, false, false];

  const configuredProviders = getConfiguredProviders(env);
  if (configuredProviders.length === 0) {
    return jsonResponse({
      noApiKeyConfigured: true,
      practiceMode: isPracticeMode,
      reply:
        'Cannot generate or grade live Boss Gate questions until at least one AI provider key (`GROQ_API_KEY`, `OPENROUTER_API_KEY`, or `GEMINI_API_KEY`) is configured.',
      questionStatuses: safeStatuses,
      passed: false,
      masteryScore: 0,
      score: 0,
      feedback:
        'Please configure GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY to start the live AI Boss Gate.',
      feedbackSummary:
        'Please configure GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY to start the live AI Boss Gate.',
    });
  }

  const syllabusText = Array.isArray(bossGateConfig.syllabusTopics)
    ? bossGateConfig.syllabusTopics.map((t, i) => `${i + 1}. ${t}`).join('\n')
    : bossGateConfig.questionPrompt || '';

  const rubricText =
    !isPracticeMode && Array.isArray(bossGateConfig.gradingRubric)
      ? `GRADING RUBRIC:\n${bossGateConfig.gradingRubric
          .map((r, i) => `- Q${i + 1}: ${r}`)
          .join('\n')}`
      : 'PRACTICE GRADING RULE: Evaluate each practice answer kindly using simple words and small-number hints without spoiling unpassed questions.';

  const systemPrompt = `You are "${
    bossGateConfig.examinerPersona || 'CoreForge Boss Gate Examiner'
  }" conducting ${
    isPracticeMode
      ? 'an ISOLATED PRACTICE BOSS WARM-UP (DOES NOT UNLOCK CHAPTER) with beginner-friendly wording'
      : 'the Mastery Boss Gate Exam'
  } for Chapter ${chapterId}: ${chapterTitle}.
Keep your reply concise (~350-400 words) and do not use web search.

SYLLABUS TOPICS:
${syllabusText}

QUESTION BLUEPRINTS (Must generate 3 brand-new, unseen ${
    isPracticeMode ? 'practice warm-up ' : ''
  }questions matching these 3 slots):
- Question 1 (Conceptual "Explain Why"): ${
    bossGateConfig.questionBlueprints?.q1ConceptualFocus || 'Deep conceptual explanation'
  }
- Question 2 (Calculation / Derivation): ${
    bossGateConfig.questionBlueprints?.q2CalculationFocus || 'Fresh numerical calculation'
  }
- Question 3 (Applied PC / After Effects / DaVinci Resolve / Graph Scenario): ${
    bossGateConfig.questionBlueprints?.q3AppliedScenarioFocus || 'Applied engineering scenario'
  }

${rubricText}

STRICT NO-SPOILER SOCRATIC RULE (MANDATORY):
1. When action === "start", generate 3 brand-new, clearly numbered questions (Question 1, Question 2, Question 3) with fresh numbers${
    isPracticeMode
      ? ' (use small, friendly numbers suitable for a practice warm-up)'
      : ' not identical to standard textbook examples'
  }. Set questionStatuses to [false, false, false], passed to false, and masteryScore to 0.
2. When action === "reply", evaluate the student's submission against the 3 questions in the conversation transcript:
   - Once a question (Q1, Q2, or Q3) is already true in currentStatuses (${JSON.stringify(
     safeStatuses
   )}), keep it true.
   - If the student's answer to a question is wrong, incomplete, guesses without explanation, or asks for the answer/help, DO NOT reveal or print the final answer or full numerical solution! Instead, keep that question's status false and provide ONLY ONE targeted Socratic hint or guiding sub-question (using simple beginner-friendly sentences) so the student can work it out themselves.
   - ONLY mark a question's status true when the student has provided an accurate, complete answer and explanation in their own words.
   - Set "passed": true ONLY when all three questionStatuses are [true, true, true].

RESPONSE FORMAT:
You MUST return ONLY a valid JSON object matching this exact contract (no markdown wrappers around the JSON):
{
  "reply": "Your markdown + LaTeX ($...$) response to the student",
  "questionStatuses": [boolean, boolean, boolean],
  "passed": boolean,
  "masteryScore": number,
  "feedback": "1-sentence concise summary of which questions are passed and what remains"
}`;

  const transcript = history
    .map((m: { role?: string; content?: string; text?: string }) => {
      const textVal = m.content || m.text || '';
      return `${(m.role || 'user').toUpperCase()}: ${textVal}`;
    })
    .join('\n\n');

  const userPrompt =
    action === 'start'
      ? `Generate a brand-new 3-question ${
          isPracticeMode ? 'Practice Boss Warm-Up (isolated from the real exam)' : 'Boss Gate Exam'
        } for Chapter ${chapterId} (${chapterTitle}) now. Return strict JSON.`
      : `Current Question Statuses: ${JSON.stringify(
          safeStatuses
        )}\n\nTranscript So Far:\n${transcript}\n\nLatest Student Submission:\n${studentAnswer}\n\nEvaluate the submission under the Strict No-Spoiler Socratic Rule and return strict JSON.`;

  try {
    const result = await generateWithMultiProviderFailover(env, systemPrompt, userPrompt, true);
    const recovered = recoverExaminerJson(result.text, safeStatuses);
    return jsonResponse({
      ...recovered,
      practiceMode: isPracticeMode,
      provider: result.provider,
    });
  } catch (err) {
    const fallbackScore = safeStatuses.filter(Boolean).length * 33;
    return jsonResponse(
      {
        practiceMode: isPracticeMode,
        reply: `Upstream AI Examiner Error: ${
          err instanceof Error ? err.message : 'Unknown error'
        }`,
        questionStatuses: safeStatuses,
        passed: false,
        masteryScore: fallbackScore,
        score: fallbackScore,
        feedback: 'Provider connection error. Check your API keys or retry.',
        feedbackSummary: 'Provider connection error. Check your API keys or retry.',
      },
      502
    );
  }
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '');

  if (pathname === '/api/status' && method === 'GET') {
    return handleStatus(env);
  }

  if (pathname === '/api/tutor' && method === 'POST') {
    return handleTutor(request, env);
  }

  if (pathname === '/api/examiner' && method === 'POST') {
    return handleExaminer(request, env);
  }

  return jsonResponse({ error: `Not Found: ${method} ${pathname}` }, 404);
};
