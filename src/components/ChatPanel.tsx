import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppMode } from '../context/ModeContext';
import { useMode } from '../context/ModeContext';
import { replyForQuestion } from '../lib/chatResponses';

type Msg = { id: string; role: 'user' | 'assistant'; text: string };

function genId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function welcomeText(mode: AppMode): string {
  return mode === 'genz'
    ? "Yo, I'm TaxSaathi — tere tax doubts ka wingman. Puch: HRA, 80C, new regime… main roast nahi, clarity dunga."
    : 'Welcome to TaxSaathi AI. Ask questions about Indian income tax — HRA, Section 80C, or regime selection. General information only, not personalized advice.';
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block size-1.5 rounded-full"
          style={{
            background: '#0000a0',
            animation: `win-bounce 0.9s ${i * 0.2}s ease-in-out infinite`,
          }}
        />
      ))}
    </span>
  );
}

export function ChatPanel() {
  const { mode, isGenZ } = useMode();
  const [messages, setMessages] = useState<Msg[]>(() => [
    { id: 'welcome', role: 'assistant', text: welcomeText(mode) },
  ]);

  useEffect(() => {
    setMessages((prev) => {
      const first = prev[0];
      if (first?.id === 'welcome') {
        return [{ ...first, text: welcomeText(mode) }, ...prev.slice(1)];
      }
      return prev;
    });
  }, [mode]);

  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollDown = useCallback(() => {
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  const send = useCallback(() => {
    const t = draft.trim();
    if (!t) return;
    setDraft('');
    setMessages((m) => [...m, { id: genId(), role: 'user', text: t }]);
    setIsTyping(true);
    scrollDown();
    window.setTimeout(() => {
      const answer = replyForQuestion(t, mode);
      setMessages((m) => [...m, { id: genId(), role: 'assistant', text: answer }]);
      setIsTyping(false);
      scrollDown();
    }, 650);
  }, [draft, mode, scrollDown]);

  return (
    <section className="win-panel mb-0 flex flex-col" style={{ minHeight: 400 }}>
      {/* Title bar */}
      <div className="win-titlebar" style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}>
        <svg className="size-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
        <span className="text-white text-xs font-bold">
          {isGenZ ? '💬 TaxSaathi Chat' : 'Tax Assistant Chat'}
        </span>
      </div>

      {/* Chat history — sunken listbox style */}
      <div
        className="win-inset flex-1 overflow-y-auto p-2 flex flex-col gap-1.5 mx-3 mt-3"
        style={{ background: '#ffffff', minHeight: 240 }}
        role="log"
        aria-live="polite"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`text-xs leading-relaxed px-2 py-1.5 ${
              msg.role === 'user'
                ? 'ml-6 text-right'
                : 'mr-6'
            }`}
          >
            {msg.role === 'user' ? (
              <span
                className="inline-block px-2 py-1"
                style={{
                  background: '#0000a0',
                  color: '#ffffff',
                  border: '1px solid #000080',
                }}
              >
                {msg.text}
              </span>
            ) : (
              <span
                className="inline-block px-2 py-1"
                style={{
                  background: '#d4d0c8',
                  color: '#000000',
                  borderTop: '1px solid #ffffff',
                  borderLeft: '1px solid #ffffff',
                  borderRight: '1px solid #808080',
                  borderBottom: '1px solid #808080',
                }}
              >
                <span className="font-bold text-[#0000a0]">TaxSaathi: </span>
                {msg.text}
              </span>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="mr-6 px-2 py-1.5">
            <span
              className="inline-flex items-center gap-1 px-2 py-1 text-xs"
              style={{
                background: '#d4d0c8',
                borderTop: '1px solid #ffffff',
                borderLeft: '1px solid #ffffff',
                borderRight: '1px solid #808080',
                borderBottom: '1px solid #808080',
              }}
            >
              <span className="font-bold text-[#0000a0]">TaxSaathi:</span>
              <TypingDots />
              <span className="text-[#444444]">typing...</span>
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div
        className="flex gap-2 p-3 mt-0 border-t border-[#808080]"
        style={{ background: '#d4d0c8' }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={isGenZ ? 'Try: "80C kya hai?"' : 'e.g. Explain HRA exemption rules'}
          className="win-input flex-1 text-sm"
          style={{ minWidth: 0 }}
          aria-label="Chat message input"
        />
        <button
          type="button"
          onClick={send}
          className="win-btn text-sm"
          disabled={!draft.trim()}
        >
          Send
        </button>
      </div>

      {/* Disclaimer */}
      <p className="text-[10px] text-[#444444] px-3 pb-2">
        {isGenZ
          ? 'General education only — ITR file karte waqt CA guidance follow karo.'
          : 'Educational responses only; consult a CA for complex cases.'}
      </p>

      <style>{`
        @keyframes win-bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
