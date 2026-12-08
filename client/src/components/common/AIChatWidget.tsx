import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { aiApi } from "../../services/api/aiApi";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const WELCOME: Record<"en" | "hi", string> = {
  en: "Hi! I'm KanhaiyaBot. Ask me about stamp duty, the registration process, required documents, or land records.",
  hi: "नमस्ते! मैं KanhaiyaBot हूं। स्टाम्प ड्यूटी, पंजीकरण प्रक्रिया, आवश्यक दस्तावेज़, या भूमि रिकॉर्ड के बारे में पूछें।",
};

export function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setSending(true);
    try {
      const result = await aiApi.chat(sessionId, text, language);
      setMessages((prev) => [...prev, { role: "assistant", text: result.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: language === "hi" ? "कुछ गलत हो गया। कृपया पुनः प्रयास करें।" : "Something went wrong. Please try again." },
      ]);
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        aria-label="Chat with KanhaiyaBot"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-white shadow-card-hover transition hover:bg-primary-700"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
        <span className="absolute -top-1 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-success-600 text-[9px] font-bold">
          AI
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex h-[520px] w-[360px] flex-col overflow-hidden rounded-2xl border border-border-200 bg-surface-0 shadow-card-hover">
      <div className="flex items-center justify-between bg-primary-600 px-4 py-3 text-white">
        <div>
          <p className="font-semibold">KanhaiyaBot</p>
          <p className="text-xs text-primary-100">AI Assistant</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage((l) => (l === "en" ? "hi" : "en"))}
            className="rounded-md bg-white/15 px-2 py-1 text-xs font-semibold hover:bg-white/25"
          >
            {language === "en" ? "EN" : "हि"}
          </button>
          <button onClick={() => setOpen(false)} aria-label="Close chat">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-surface-50 p-4">
        <ChatBubble role="assistant" text={WELCOME[language]} />
        {messages.map((m, i) => (
          <ChatBubble key={i} role={m.role} text={m.text} />
        ))}
        {sending && <ChatBubble role="assistant" text="…" />}
      </div>

      <div className="flex items-center gap-2 border-t border-border-200 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={language === "hi" ? "अपना प्रश्न लिखें..." : "Type your question..."}
          className="flex-1 rounded-lg border border-border-200 px-3 py-2 text-sm focus-visible:border-primary-600"
        />
        <button
          onClick={handleSend}
          disabled={sending || !input.trim()}
          aria-label="Send"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ChatBubble({ role, text }: { role: "user" | "assistant"; text: string }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
          isUser ? "bg-primary-600 text-white" : "border border-border-200 bg-surface-0 text-ink-700"
        }`}
      >
        {text}
      </div>
    </div>
  );
}
