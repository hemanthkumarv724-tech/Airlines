import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, X, MessageSquare } from 'lucide-react';
import { geminiAiService } from '../services/geminiService';

export const AiConciergeChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; time: string }>>([
    {
      role: 'assistant',
      content:
        'Hello! I am the SkyWings Global travel assistant. Ask me about flight routes (e.g. "Tirupati to Dubai"), baggage allowances, or festival promo codes.',
      time: 'Now',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg = {
      role: 'user' as const,
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const lower = text.toLowerCase();
      if (/(flight|fly|from|to|cheapest|under\s*₹|via\s+)/.test(lower)) {
        const res = await fetch('/api/ai/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: text }),
        });
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.explanation || 'No matching flights found for that request.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        const history = messages.map((m) => ({ role: m.role, content: m.content }));
        const reply = await geminiAiService.sendMessage(text, history);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: reply,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to process your request right now. Please try the main Flight Search or AI Assistant page.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#0B1F3A] hover:bg-[#16345C] dark:bg-[#0284C7] dark:hover:bg-sky-500 text-white shadow-xl flex items-center gap-2 text-xs font-bold cursor-pointer print:hidden"
          aria-label="Open travel assistant"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">Travel Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-5 right-4 sm:right-5 z-50 w-[94vw] sm:w-[390px] h-[520px] max-h-[82vh] bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden print:hidden">
          <div className="px-4 py-3.5 bg-[#0B1F3A] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0284C7] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">SkyWings Assistant</h3>
                <p className="text-[11px] text-sky-200">Backed by real catalog search</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-slate-50 dark:bg-slate-950/60">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] p-3 rounded-xl leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0B1F3A] text-white dark:bg-[#0284C7]'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  <span className="text-[9px] opacity-65 block mt-1">{m.time}</span>
                </div>
                {m.role === 'user' && (
                  <div className="w-6 h-6 rounded-md bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && <div className="text-xs text-slate-500">Searching flights...</div>}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 flex gap-1.5 overflow-x-auto whitespace-nowrap">
            {['Flights from Tirupati to Dubai', 'Baggage policy?', 'Festival offers?'].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-[#0B1F3A] dark:text-sky-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about flights, baggage, offers..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="p-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
