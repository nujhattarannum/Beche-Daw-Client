"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Loader2, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        'Hi! I am Bechedaw Assistant. Tell me what you are looking for (e.g., "Used iPhone under 30,000 BDT in Dhaka") or ask about buying, selling, or payments.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: prompt }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{ reply?: string; message?: string }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: prompt, history: nextMessages.slice(-6) }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply || res.message || "I could not find a matching answer right now.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, the assistant is temporarily unavailable. Please try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex h-[440px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">Bechedaw Assistant</p>
                <p className="text-[11px] text-teal-300">AI Shopping Helper</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-teal-700 text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-700" />
                  Searching listings...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a product..."
              disabled={loading}
              className="focus-visible:ring-teal-700"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              className="shrink-0 bg-teal-700 text-white hover:bg-teal-800"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <Button
        size="lg"
        onClick={() => setOpen((prev) => !prev)}
        className="h-12 rounded-full bg-teal-700 px-5 text-white shadow-lg hover:bg-teal-800"
      >
        {open ? (
          <>
            <X className="mr-2 h-4 w-4" />
            Close
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            AI Assistant
          </>
        )}
      </Button>
    </div>
  );
}