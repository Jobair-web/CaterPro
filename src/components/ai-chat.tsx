"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { apiPost, friendlyError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button, Input } from "./ui";

interface ChatMessage { role: "user" | "assistant"; content: string; }
const EXAMPLES = [
  "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a package?",
  "What wedding packages do you have for 300 guests?",
  "Suggest a corporate lunch menu under 500 BDT per person.",
];
const GREETING: ChatMessage = {
  role: "assistant",
  content: "Hello! I'm the CaterPro assistant. Tell me about your event — guests, budget and occasion — and I'll suggest packages from our real catalogue.",
};

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFailed = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || typing) return;
    // Server schema caps history at 20 entries / 4000 chars each.
    const history = messages.filter((m) => m !== GREETING).slice(-20)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput(""); setError(null); setTyping(true);
    try {
      const data = await apiPost<{ reply: string }>("/api/ai/assistant", { message, history });
      setMessages((prev) => [...prev, { role: "assistant", content: data?.reply || "I could not find a suggestion just now — please try rephrasing." }]);
      lastFailed.current = null;
    } catch (err) {
      lastFailed.current = message;
      setError(friendlyError(err, "The assistant is unavailable right now."));
    } finally { setTyping(false); }
  };
  const retry = () => {
    if (!lastFailed.current) return;
    const msg = lastFailed.current;
    setMessages((prev) => prev.slice(0, -1)); // drop the failed user bubble; send() re-adds it
    void send(msg);
  };

  return (
    <>
      <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className="fixed right-5 bottom-5 z-[70] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-forest text-ivory shadow-lift transition hover:scale-105 hover:bg-forest-light">
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.section aria-label="CaterPro AI assistant"
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="fixed right-4 bottom-24 z-[70] flex h-[min(560px,calc(100dvh-130px))] w-[min(384px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-forest/15 bg-ivory shadow-lift sm:right-5">
            <header className="flex items-center gap-3 bg-forest px-5 py-4 text-ivory">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brass text-white">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-xl leading-none">CaterPro Assistant</p>
                <p className="mt-1 text-xs text-ivory/65">Package suggestions from our catalogue</p>
              </div>
            </header>
            <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                  m.role === "user" ? "ml-auto rounded-br-md bg-forest text-ivory" : "rounded-bl-md bg-white text-ink shadow-card")}>
                  {m.content}
                </div>
              ))}
              {messages.length === 1 && !typing && (
                <div className="space-y-2 pt-1">
                  {EXAMPLES.map((ex) => (
                    <button key={ex} onClick={() => send(ex)}
                      className="block w-full cursor-pointer rounded-2xl border border-brass/50 bg-white/70 px-4 py-2.5 text-left text-sm text-forest transition hover:border-brass hover:bg-brass/10">
                      {ex}
                    </button>
                  ))}
                </div>
              )}
              {typing && (
                <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-card" aria-label="Assistant is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="typing-dot h-2 w-2 rounded-full bg-brass" style={{ animationDelay: `${i * 0.18}s` }} />
                  ))}
                </div>
              )}
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  <p>{error}</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={retry}>
                    <RotateCcw className="h-3.5 w-3.5" /> Retry
                  </Button>
                </div>
              )}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void send(input); }}
              className="flex gap-2 border-t border-forest/10 bg-white/70 p-3">
              <Input value={input} maxLength={2000} onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your event…" aria-label="Message the assistant" disabled={typing} />
              <Button type="submit" size="icon" loading={typing} aria-label="Send message" className="h-[42px] w-[42px] shrink-0">
                {!typing && <Send className="h-4 w-4" />}
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
