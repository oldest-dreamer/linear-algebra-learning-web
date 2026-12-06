import React, { useState, useEffect, useRef } from 'react';
import { X, Send, GraduationCap, AlertCircle, Sparkles } from 'lucide-react';
import { RichMathText } from './MathBlock';

interface TutorMessage {
  role: 'user' | 'tutor';
  content: string;
}

export interface LostTutorRequest {
  id: number;
  stageLabel: string;
  visibleText: string;
}

interface TutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  chapterTitle: string;
  activeSectionTitle: string;
  labStateSummary: string;
  lostRequest?: LostTutorRequest | null;
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  isOpen,
  onClose,
  chapterTitle,
  activeSectionTitle,
  labStateSummary,
  lostRequest,
}) => {
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      role: 'tutor',
      content: `Welcome to the CoreForge Socratic Tutor. I have live context on **${chapterTitle}**, your active section (**${activeSectionTitle}**), and your current interactive lab state. Ask me to deepen any proof, connect a formula to hardware/After Effects/DaVinci Resolve, or walk through an intuition step by step.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [missingKeyBanner, setMissingKeyBanner] = useState<string | null>(null);
  const [providerUsed, setProviderUsed] = useState<string | null>(null);
  const lastHandledLostIdRef = useRef<number | null>(null);

  const sendQuestion = async (
    questionText: string,
    options?: { mode?: 'tutor' | 'lost'; visibleText?: string; sectionOverride?: string }
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const nextHistory: TutorMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: options?.mode || 'tutor',
          chapterTitle,
          activeSection: options?.sectionOverride || activeSectionTitle,
          labState: labStateSummary,
          visibleText: options?.visibleText,
          question: trimmed,
          history: nextHistory.slice(-6),
        }),
      });

      const data = await response.json();

      if (data.noApiKeyConfigured) {
        setMissingKeyBanner(
          data.message ||
            'No AI provider key is configured in .env yet. Configure GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY in the Secrets panel.'
        );
      } else {
        setMissingKeyBanner(null);
      }

      if (data.provider) {
        setProviderUsed(data.provider);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'tutor',
          content:
            data.reply ||
            data.error ||
            'Unable to reach the AI Tutor right now. Please verify your API key configuration in .env.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'tutor',
          content: `Network error contacting /api/tutor: ${err instanceof Error ? err.message : 'Unknown error'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      isOpen &&
      lostRequest &&
      lostRequest.id !== lastHandledLostIdRef.current &&
      !loading
    ) {
      lastHandledLostIdRef.current = lostRequest.id;
      sendQuestion(
        `I'm lost on ${lostRequest.stageLabel}. Can you explain what is on my screen right now using a simple everyday analogy, tiny numbers (1, 2, 3), and ask me 1 easy check question?`,
        {
          mode: 'lost',
          visibleText: lostRequest.visibleText,
          sectionOverride: lostRequest.stageLabel,
        }
      );
    }
  }, [isOpen, lostRequest?.id]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-slate-950 border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
              <GraduationCap className="w-4 h-4" />
              <span>Context-Aware Socratic AI Tutor</span>
              {providerUsed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400 font-mono">{providerUsed}</span>
                </>
              )}
            </div>
            <h3 className="text-base font-semibold text-slate-100 mt-0.5 truncate max-w-md">
              {chapterTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors"
            aria-label="Close AI Tutor Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Context Bar */}
        <div className="px-5 py-2.5 bg-slate-900/80 border-b border-slate-800 text-xs text-slate-400 space-y-1">
          <div className="truncate">
            <strong className="text-slate-200">Active Section:</strong> {activeSectionTitle}
          </div>
          <div className="truncate font-mono text-[11px] text-amber-300/90">
            <strong className="font-sans text-slate-300">Live Lab Telemetry:</strong> {labStateSummary}
          </div>
        </div>

        {/* Friendly Setup Banner if no API Key is configured */}
        {missingKeyBanner && (
          <div className="mx-5 mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-0.5">AI Provider Setup Notice</strong>
              <span>{missingKeyBanner}</span>
            </div>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-sky-500/15 border border-sky-500/30 text-slate-100 ml-8'
                  : 'bg-slate-900/90 border border-slate-800 text-slate-200 mr-4'
              }`}
            >
              <div className="text-xs font-medium text-slate-400 mb-1.5">
                {msg.role === 'user' ? 'You' : 'CoreForge Professor'}
              </div>
              <div className="whitespace-pre-wrap">
                <RichMathText text={msg.content} />
              </div>
            </div>
          ))}
          {loading && (
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 font-mono">
              Synthesizing derivation & hardware intuition...
            </div>
          )}
        </div>

        {/* Quick Prompts & Input Form */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              'Explain my current lab state step by step',
              'Give me a deeper hardware / DaVinci Resolve analogy',
              'Show me a common exam trap on this section',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(prompt)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{prompt}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a proof, register behavior, or current lab state..."
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask Tutor</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
