import { Bot, MessageCircle, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm your Ranchi trip assistant. Ask me about routes, travel modes, landmarks, or costs!",
  timestamp: new Date(),
};

const QUICK_REPLIES = [
  "Walking cost?",
  "Best route?",
  "Top places",
  "CO2 help",
];

function getBotResponse(message: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes("route") ||
    lower.includes("plan") ||
    lower.includes("path")
  ) {
    return "To plan a route, enter your Origin and Destination in the Home tab and tap 'Plan Route'. You can also tap anywhere on the map to set a location!";
  }
  if (lower.includes("walk") || lower.includes("walking")) {
    return "Walking is the greenest option — 0g CO2! Great for short distances under 2km in Ranchi. Estimated cost: free.";
  }
  if (lower.includes("bus")) {
    return "City buses in Ranchi cost approx ₹5–15 per trip. CO2 emission: ~80g/km. Good for medium distances.";
  }
  if (lower.includes("auto") || lower.includes("rickshaw")) {
    return "Auto rickshaws cost approx ₹10–20 per km in Ranchi. CO2 emission: ~120g/km. Best for flexible, door-to-door travel.";
  }
  if (
    lower.includes("cost") ||
    lower.includes("money") ||
    lower.includes("fare") ||
    lower.includes("price")
  ) {
    return "Cost estimates: Walking = free, Bus = ₹5–15, Auto = ₹10–20/km. Switch to the Modes tab for exact calculations based on your route.";
  }
  if (
    lower.includes("pollution") ||
    lower.includes("co2") ||
    lower.includes("carbon") ||
    lower.includes("environment")
  ) {
    return "CO2 per km: Walking = 0g, Bus = ~80g, Auto = ~120g. Choose walking or bus to reduce your carbon footprint!";
  }
  if (
    lower.includes("explore") ||
    lower.includes("landmark") ||
    lower.includes("places") ||
    lower.includes("tourist")
  ) {
    return "Famous places near Ranchi: Hundru Falls, Pahari Mandir, Jagannath Temple, Dassam Falls, Rock Garden, Birsa Zoological Park. Check the Explore tab!";
  }
  if (
    lower.includes("history") ||
    lower.includes("past") ||
    lower.includes("trip")
  ) {
    return "Your past trips are saved in the History tab. Each trip shows the distance, mode, and date.";
  }
  if (lower.includes("ranchi") || lower.includes("jharkhand")) {
    return "Ranchi is the capital of Jharkhand! Known for its waterfalls and pleasant weather. This app helps you navigate the city smartly.";
  }
  if (
    lower.includes("dark") ||
    lower.includes("theme") ||
    lower.includes("mode")
  ) {
    return "You can toggle dark/light mode using the sun/moon icon in the top-right of the Home tab!";
  }
  if (
    lower.includes("help") ||
    lower.includes("how") ||
    lower.includes("what") ||
    lower.includes("?")
  ) {
    return "I can help with: route planning, travel modes (walk/bus/auto), cost & pollution estimates, and famous Ranchi landmarks. Just ask!";
  }
  return "I'm not sure about that, but I can help with routes, travel modes (walk/bus/auto), costs, or Ranchi landmarks. Try asking about those!";
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message/typing changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBotTyping]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsBotTyping(true);

    // Simulate typing delay
    setTimeout(
      () => {
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: getBotResponse(trimmed),
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsBotTyping(false);
      },
      600 + Math.random() * 400,
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const handleQuickReply = (text: string) => {
    sendMessage(text);
  };

  return (
    <>
      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="absolute inset-x-0 bottom-[72px] z-[500] flex flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card shadow-float"
            style={{ maxHeight: "70vh" }}
            aria-label="AI Trip Assistant"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15">
                <Bot size={18} className="text-primary" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <p className="font-display text-sm font-bold text-foreground">
                  Trip Assistant
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Powered by local knowledge
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted/60 transition-colors hover:bg-muted"
                aria-label="Close chat"
              >
                <X size={15} className="text-muted-foreground" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
              <div className="space-y-3">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm bg-secondary/60 text-foreground"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {/* Typing indicator */}
                <AnimatePresence>
                  {isBotTyping && (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex justify-start"
                    >
                      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-secondary/60 px-4 py-3">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Number.POSITIVE_INFINITY,
                              delay: i * 0.12,
                            }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Quick Replies */}
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 no-scrollbar">
              {QUICK_REPLIES.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => handleQuickReply(reply)}
                  className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60"
                >
                  {reply}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border px-3 pb-3 pt-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about routes, costs, places…"
                className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
                aria-label="Chat message"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isBotTyping}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary transition-all hover:bg-primary/90 disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={15} className="text-primary-foreground" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="absolute bottom-[72px] right-4 z-[500] flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-float transition-colors hover:bg-primary/90"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        animate={isOpen ? { rotate: 0 } : { rotate: 0 }}
        aria-label={isOpen ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={isOpen}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
              transition={{ duration: 0.18 }}
            >
              <X size={20} className="text-primary-foreground" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ opacity: 0, scale: 0.5, rotate: 90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: -90 }}
              transition={{ duration: 0.18 }}
            >
              <MessageCircle size={20} className="text-primary-foreground" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
