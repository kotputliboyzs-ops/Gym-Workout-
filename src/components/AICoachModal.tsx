import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { AIChatMessage, UserProfile } from '../types/fitpro';

interface AICoachModalProps {
  isOpen: boolean;
  profile: UserProfile;
  todayFocus: string;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'Suggest a high-protein Indian meal plan for my goal',
  'How do I improve my bench press and squat safely?',
  'Give me a 20-minute fat-burn finisher',
  'Tips for faster muscle recovery after leg day',
];

export function AICoachModal({
  isOpen,
  profile,
  todayFocus,
  onClose,
}: AICoachModalProps) {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        profile.language === 'hi'
          ? `नमस्ते ${profile.name}! मैं आपका FITPRO AI कोच हूँ। वर्कआउट फॉर्म, डाइट प्लान या रिकवरी के बारे में कुछ भी पूछें।`
          : `Hey ${profile.name}! I'm your FITPRO AI Coach. Ask me anything about today's ${todayFocus} workout, proper form, or Indian high-protein nutrition.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isOpen) return null;

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          context: {
            name: profile.name,
            goal: profile.goal,
            experience: profile.experience,
            dietType: profile.dietPreference,
            language: profile.language,
            todayFocus,
          },
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error || 'Coach se jawab nahi mila. Dobara try karein.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply || '' },
      ]);
    } catch {
      setError('Network error — server se connect nahi ho paya.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="FITPRO AI Coach"
      onClick={onClose}
    >
      <div
        className="glass-modal flex h-[86vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:h-[640px] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="glass-accent flex h-9 w-9 items-center justify-center rounded-xl">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                FITPRO AI Coach
              </h2>
              <p className="text-[11px] text-accent">
                {profile.goal} · {profile.dietPreference === 'veg' ? 'Veg' : 'Non-Veg'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Coach"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'glass-accent font-medium'
                    : 'glass-surface text-slate-800 dark:text-slate-100'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="glass-surface rounded-2xl px-4 py-2.5 text-xs font-medium text-accent">
                Coach thinking...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length <= 2 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void sendPrompt(qp)}
                className="glass-surface glass-surface-hover shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 p-3.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              profile.language === 'hi'
                ? 'वर्कआउट या डाइट के बारे में पूछें...'
                : 'Ask about workout form, diet, or recovery...'
            }
            maxLength={1200}
            className="glass-input h-11 flex-1 rounded-xl px-3.5 text-sm text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="glass-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-xl disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
