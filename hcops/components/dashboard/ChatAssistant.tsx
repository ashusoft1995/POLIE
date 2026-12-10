"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2 } from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

const quickReplies = [
  "File a case",
  "Case status",
  "Officers",
  "Reports",
  "Support",
];

const botResponses: Record<string, string> = {
  "file a case": "Go to the Cases page from your sidebar and click 'File New Case'. Fill in crime type, location, and description.",
  "case status": "Visit the Cases page and use the search bar to find your case by tracking ID. Each case shows its current status badge.",
  "officers": "The officer directory is in the Officers page. Search by name, badge, or department.",
  "reports": "Reports can be generated from the Reports page. Select type and date range, then click 'Generate'.",
  "support": "Email: hossannapolice@gmail.com | Phone: +251 46 775 0000 (Mon–Fri 8:00–17:00). Emergency: 911.",
  default: "I'm here to help! Ask me about filing cases, checking statuses, finding officers, or generating reports.",
};

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{
      id: "welcome",
      sender: "bot",
      text: "Hello! I'm your Hossana Police assistant. How can I help you today?",
      timestamp: new Date(),
    }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(text?: string) {
    const msg = text || inputText.trim();
    if (!msg) return;

    setMessages(prev => [...prev, {
      id: Date.now().toString(), sender: "user", text: msg, timestamp: new Date(),
    }]);
    setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      const lower = msg.toLowerCase();
      let reply = botResponses.default;
      for (const [key, val] of Object.entries(botResponses)) {
        if (lower.includes(key)) { reply = val; break; }
      }
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), sender: "bot", text: reply, timestamp: new Date(),
      }]);
      setIsTyping(false);
    }, 800 + Math.random() * 700);
  }

  return (
    <>
      {/* ── Floating button ─────────────────────────────── */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.93 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open chat assistant"
            className="fixed bottom-4 right-4 z-50 w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}
          >
            <MessageCircle size={19} />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center text-[8px] font-bold text-white border border-white">
              1
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Chat window ─────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="fixed z-50 flex flex-col overflow-hidden rounded-2xl shadow-2xl border"
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border)",
              /* Mobile: 8px from right, 8px from left, sits above button */
              bottom: "64px",
              right: "8px",
              left: "8px",
              maxHeight: isMinimized ? "52px" : "55vh",
            }}
          >
            {/* Responsive override — sm breakpoint via media query class is not available
                so we use a scoped style tag for the width override at ≥480px */}
            <style>{`
              @media(min-width:480px){
                #hcops-chat {
                  left: auto !important;
                  width: 300px !important;
                  right: 16px !important;
                  bottom: 68px !important;
                  max-height: ${isMinimized ? "52px" : "440px"} !important;
                }
              }
            `}</style>

            {/* We apply the id to the outer div via a wrapper */}
            <div id="hcops-chat" className="hidden" aria-hidden />

            {/* ── Header ───────────────────────────────── */}
            <div
              className="flex items-center justify-between px-3 py-2.5 shrink-0"
              style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-xs leading-tight">Police Assistant</p>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                    <p className="text-green-100 text-[9px]">Online</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsMinimized(m => !m)}
                  className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                  aria-label={isMinimized ? "Expand" : "Minimize"}
                >
                  {isMinimized ? <Maximize2 size={11} /> : <Minimize2 size={11} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                  aria-label="Close chat"
                >
                  <X size={12} />
                </button>
              </div>
            </div>

            {/* ── Body (hidden when minimized) ─────────── */}
            {!isMinimized && (
              <>
                {/* Messages */}
                <div
                  className="flex-1 overflow-y-auto p-2.5 space-y-2.5"
                  style={{ backgroundColor: "var(--surface2)" }}
                >
                  {messages.map(msg => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-start gap-1.5 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-white ${msg.sender === "bot" ? "bg-[var(--green)]" : "bg-blue-500"
                          }`}
                      >
                        {msg.sender === "bot" ? <Bot size={12} /> : <User size={12} />}
                      </div>
                      <div className={`flex-1 ${msg.sender === "user" ? "text-right" : ""}`}>
                        <div
                          className={`inline-block px-2.5 py-1.5 rounded-xl text-[11px] leading-relaxed max-w-[85%] ${msg.sender === "bot"
                              ? "text-[var(--charcoal)]"
                              : "bg-blue-500 text-white"
                            }`}
                          style={msg.sender === "bot" ? { backgroundColor: "var(--card-bg)" } : {}}
                        >
                          {msg.text}
                        </div>
                        <p className="text-[9px] mt-0.5" style={{ color: "var(--muted)" }}>
                          {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </motion.div>
                  ))}

                  {/* Typing dots */}
                  {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-1.5">
                      <div className="w-6 h-6 rounded-md bg-[var(--green)] text-white flex items-center justify-center shrink-0">
                        <Bot size={12} />
                      </div>
                      <div className="px-2.5 py-2 rounded-xl" style={{ backgroundColor: "var(--card-bg)" }}>
                        <div className="flex items-center gap-1">
                          {[0, 0.2, 0.4].map((d, i) => (
                            <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                              style={{ backgroundColor: "var(--green)", animationDelay: `${d}s` }} />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick replies */}
                <div
                  className="px-2.5 py-2 border-t shrink-0"
                  style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border)" }}
                >
                  <p className="text-[9px] font-semibold mb-1.5" style={{ color: "var(--slate)" }}>Quick ask:</p>
                  <div className="flex flex-wrap gap-1">
                    {quickReplies.map(r => (
                      <button
                        key={r}
                        onClick={() => handleSend(r)}
                        className="px-2 py-0.5 rounded-lg text-[10px] font-medium border transition-colors"
                        style={{
                          backgroundColor: "var(--surface2)",
                          borderColor: "var(--border)",
                          color: "var(--charcoal)",
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input */}
                <div
                  className="px-2.5 pb-2.5 pt-2 border-t shrink-0"
                  style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border)" }}
                >
                  <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={inputText}
                      onChange={e => setInputText(e.target.value)}
                      placeholder="Type a message…"
                      className="flex-1 input text-[11px] h-8 px-2.5"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="w-8 h-8 rounded-lg text-white flex items-center justify-center disabled:opacity-40 shrink-0"
                      style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}
                    >
                      <Send size={13} />
                    </button>
                  </form>
                  <p className="text-[8px] text-center mt-1.5" style={{ color: "var(--muted)" }}>
                    Hossana Police AI Assistant
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
