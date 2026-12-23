"use client";

import { useState } from "react";
import { MessageSquare, Send, X, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function BechedawAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Bechedaw Assistant. Tell me what item, budget, condition, or city you're looking for, or ask about payments and reviews.",
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: text }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{ reply: string }>("/api/assistant/chat", {
        method: "POST",
        body: JSON.stringify({ message: text, history: nextHistory }),
      });
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Assistant request failed.";
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I ran into an error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full bg-teal-700 px-4 py-6 text-white shadow-lg hover:bg-teal-800"
        >
          <MessageSquare className="mr-2 h-5 w-5" />
          Bechedaw Assistant
        </Button>
      ) : (
        <div className="flex h-[460px] w-[350px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[380px]">
          <div className="flex items-center justify-between bg-teal-700 px-4 py-3 text-white">
            <span className="font-semibold">Bechedaw Assistant</span>
            <button onClick={() => setOpen(false)} aria-label="Close assistant">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 whitespace-pre-wrap ${
                  m.role === "user"
                    ? "ml-8 bg-teal-700 text-white"
                    : "mr-8 bg-slate-100 text-slate-800"
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching listings...
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. used iPhone under 30,000 BDT..."
              disabled={loading}
            />
            <Button type="submit" size="icon" disabled={loading} className="bg-teal-700">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}