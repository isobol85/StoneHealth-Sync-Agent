import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Message } from "@shared/schema";
import { Send, Mic, Phone, Keyboard, X, Plus, Image, FileText, Camera } from "lucide-react";

function TypingIndicator() {
  return (
    <div className="flex items-start mb-2 max-w-[80%]">
      <div className="py-3 px-4 rounded-2xl" style={{ backgroundColor: "#F3F4F6", borderBottomLeftRadius: "4px" }}>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: "#9CA3AF", animationDelay: "0ms" }} />
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: "#9CA3AF", animationDelay: "150ms" }} />
          <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: "#9CA3AF", animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}

function ConnectionDot({ status }: { status: "connected" | "connecting" | "disconnected" }) {
  const colors = {
    connected: "#059669",
    connecting: "#EAB308",
    disconnected: "#DC2626",
  };
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${status === "connecting" ? "animate-pulse" : ""}`}
      style={{ backgroundColor: colors[status] }}
      data-testid="status-connection"
    />
  );
}

interface CardData {
  icon?: string;
  title?: string;
  body?: string;
  type?: string;
  sections?: { type: string; header: string; items: string[] }[];
  dosage?: string;
  nextDose?: string;
}

function MessageCard({ card }: { card: CardData }) {
  if (card.type === "food_list" && card.sections) {
    return (
      <div
        className="rounded-xl p-3 mt-1 max-w-full"
        style={{ border: "1px solid #E5E7EB", backgroundColor: "white" }}
      >
        <p className="text-sm font-semibold mb-2" style={{ color: "#1E3A5F" }}>
          {card.icon} {card.title}
        </p>
        {card.sections.map((sec, i) => (
          <div
            key={i}
            className="rounded-md p-2.5 mb-2 last:mb-0"
            style={{
              backgroundColor: sec.type === "increase" ? "#ECFDF5" : "#FEF2F2",
              borderLeft: `3px solid ${sec.type === "increase" ? "#059669" : "#DC2626"}`,
            }}
          >
            <p
              className="text-xs font-semibold mb-1"
              style={{ color: sec.type === "increase" ? "#059669" : "#DC2626" }}
            >
              {sec.header}
            </p>
            <ul className="space-y-0.5">
              {sec.items.map((item, j) => (
                <li key={j} className="text-sm" style={{ color: "#374151" }}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (card.type === "medication") {
    return (
      <div
        className="rounded-xl p-3 mt-1 max-w-full"
        style={{ border: "1px solid #E5E7EB", backgroundColor: "white" }}
      >
        <p className="text-sm font-semibold" style={{ color: "#1E3A5F" }}>
          {card.icon} {card.title}
        </p>
        <p className="text-sm mt-1" style={{ color: "#374151" }}>{card.dosage}</p>
        <p className="text-xs italic mt-0.5" style={{ color: "#6B7280" }}>{card.nextDose}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl p-3 mt-1 max-w-full"
      style={{ border: "1px solid #E5E7EB", backgroundColor: "white" }}
    >
      <p className="text-sm font-semibold" style={{ color: "#1E3A5F" }}>
        {card.icon} {card.title}
      </p>
      <p className="text-sm mt-1 leading-relaxed" style={{ color: "#374151" }}>
        {card.body}
      </p>
    </div>
  );
}

function QuickChips({
  chips,
  onSelect,
  disabled,
}: {
  chips: string[];
  onSelect: (text: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2 mt-3 max-w-[80%]">
      {chips.map((chip) => (
        <button
          key={chip}
          onClick={() => !disabled && onSelect(chip)}
          disabled={disabled}
          className="text-[13px] font-medium py-2 px-4 rounded-full transition-all"
          style={{
            color: disabled ? "#9CA3AF" : "#1E3A5F",
            border: "1px solid #E5E7EB",
            backgroundColor: "white",
            cursor: disabled ? "not-allowed" : "pointer",
          }}
          data-testid={`chip-${chip.replace(/\s/g, "-").toLowerCase()}`}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}

function VoiceMode({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"listening" | "speaking">("listening");

  useEffect(() => {
    const t = setInterval(() => {
      setMode((m) => (m === "listening" ? "speaking" : "listening"));
    }, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="absolute inset-0 bg-background z-20 flex flex-col items-center justify-center gap-5 p-5 animate-in fade-in duration-300">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center rounded-md"
        style={{ border: "1px solid #E5E7EB", color: "#6B7280" }}
        data-testid="button-switch-text"
      >
        <Keyboard className="w-5 h-5" />
      </button>

      <div className="w-[180px] h-[180px] flex items-center justify-center relative">
        {mode === "listening" ? (
          <>
            <div
              className="absolute w-[140px] h-[140px] rounded-full animate-ping"
              style={{ backgroundColor: "rgba(37, 99, 235, 0.15)" }}
            />
            <div
              className="w-[100px] h-[100px] rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#2563EB" }}
            >
              <Mic className="w-8 h-8 text-white" />
            </div>
          </>
        ) : (
          <div className="flex items-end gap-1">
            {[20, 40, 60, 40, 20].map((h, i) => (
              <div
                key={i}
                className="w-1.5 rounded-full transition-all"
                style={{
                  backgroundColor: "#2563EB",
                  height: `${h}px`,
                  animation: `wave 0.6s ease-in-out ${i * 0.1}s infinite alternate`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="text-2xl font-semibold" style={{ color: "#1E3A5F" }}>Stone</p>
        <p className="text-base font-medium mt-1" style={{ color: "#6B7280" }}>
          {mode === "listening" ? "Listening..." : "Speaking..."}
        </p>
      </div>

      {mode === "listening" && (
        <div
          className="rounded-md p-3 min-h-[40px] max-w-[90%] text-center"
          style={{ backgroundColor: "#F3F4F6" }}
        >
          <p className="text-[15px]" style={{ color: "#374151" }}>
            Tap to speak...
          </p>
        </div>
      )}

      <button
        onClick={onClose}
        className="w-14 h-14 rounded-full flex items-center justify-center mt-4 transition-colors"
        style={{ backgroundColor: "#DC2626" }}
        data-testid="button-hangup"
      >
        <Phone className="w-6 h-6 text-white rotate-[135deg]" />
      </button>
    </div>
  );
}

function AttachmentMenu({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (type: string) => void }) {
  if (!open) return null;

  const options = [
    { id: "camera", label: "Camera", icon: Camera, color: "#2563EB" },
    { id: "photo", label: "Photo Library", icon: Image, color: "#059669" },
    { id: "file", label: "File", icon: FileText, color: "#D97706" },
  ];

  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div
        className="absolute bottom-full left-3 mb-2 z-20 rounded-xl overflow-hidden"
        style={{
          backgroundColor: "white",
          border: "1px solid #E5E7EB",
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          minWidth: "180px",
        }}
      >
        {options.map((opt, i) => (
          <button
            key={opt.id}
            onClick={() => { onSelect(opt.id); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
            style={{
              borderBottom: i < options.length - 1 ? "1px solid #F3F4F6" : "none",
            }}
            data-testid={`attach-${opt.id}`}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${opt.color}14` }}
            >
              <opt.icon className="w-4 h-4" style={{ color: opt.color }} />
            </div>
            <span className="text-sm font-medium" style={{ color: "#1F2937" }}>{opt.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export default function HomePage() {
  const queryClient = useQueryClient();
  const [inputText, setInputText] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const sessionId = localStorage.getItem("sessionId") || "";
  const patientName = localStorage.getItem("patientName") || "there";

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    enabled: !!sessionId,
  });

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const sendMutation = useMutation({
    mutationFn: async (text: string) => {
      setIsTyping(true);
      const res = await apiRequest("POST", "/api/messages", { content: text });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setIsTyping(false);
    },
    onError: () => {
      setIsTyping(false);
    },
  });

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText("");
    sendMutation.mutate(text);
    inputRef.current?.focus();
  };

  const handleChipSelect = (text: string) => {
    sendMutation.mutate(text);
  };

  const handleAttachment = (type: string) => {
    if (type === "camera") {
      cameraInputRef.current?.click();
    } else if (type === "photo") {
      fileInputRef.current?.click();
    } else if (type === "file") {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      sendMutation.mutate(`[Attached: ${file.name}]`);
    }
    e.target.value = "";
  };

  const formatTime = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  const groupedMessages = messages.reduce<{ date: string; msgs: Message[] }[]>((groups, msg) => {
    const dateStr = new Date(msg.createdAt!).toLocaleDateString();
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.date === dateStr) {
      lastGroup.msgs.push(msg);
    } else {
      groups.push({ date: dateStr, msgs: [msg] });
    }
    return groups;
  }, []);

  const isToday = (dateStr: string) => {
    return dateStr === new Date().toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full relative">
      <div
        className="flex items-center justify-between px-4 shrink-0"
        style={{ height: "40px", borderBottom: "1px solid #E5E7EB", backgroundColor: "white" }}
      >
        <span className="text-base font-semibold" style={{ color: "#1E3A5F" }} data-testid="text-agent-name">
          Stone
        </span>
        <ConnectionDot status="connected" />
      </div>

      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 pb-5"
        style={{ scrollBehavior: "smooth" }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#2563EB", borderTopColor: "transparent" }} />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#ECFDF5" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-1" style={{ color: "#1F2937" }}>
              Welcome, {patientName.split(" ")[0]}
            </h3>
            <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
              Start a conversation with Stone to learn about preventing kidney stones.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {["Get started", "Tell me about my medications", "Show my history"].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleChipSelect(chip)}
                  className="text-[13px] font-medium py-2 px-4 rounded-full transition-all"
                  style={{ color: "#1E3A5F", border: "1px solid #E5E7EB", backgroundColor: "white" }}
                  data-testid={`chip-welcome-${chip.replace(/\s/g, "-").toLowerCase()}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {groupedMessages.map((group) => (
              <div key={group.date}>
                <div className="text-center my-4">
                  <span className="text-xs" style={{ color: "#9CA3AF" }}>
                    {isToday(group.date) ? "Today" : group.date}
                  </span>
                </div>
                {group.msgs.map((msg, idx) => {
                  const isAgent = msg.sender === "agent";
                  const cards = msg.cardData as CardData[] | null;
                  const chips = msg.chips as string[] | null;
                  const isLastInGroup = idx === group.msgs.length - 1;

                  return (
                    <div key={msg.id}>
                      <div className={`flex ${isAgent ? "justify-start" : "justify-end"} mb-2`}>
                        <div className="max-w-[80%]">
                          <div
                            className="py-3 px-4 text-[15px] leading-relaxed"
                            style={{
                              backgroundColor: isAgent ? "#F3F4F6" : "#2563EB",
                              color: isAgent ? "#1F2937" : "white",
                              borderRadius: isAgent
                                ? "16px 16px 16px 4px"
                                : "16px 16px 4px 16px",
                            }}
                            data-testid={`message-${msg.id}`}
                          >
                            {msg.content}
                          </div>

                          {cards && cards.length > 0 && (
                            <div className="space-y-2 mt-2">
                              {cards.map((card, i) => (
                                <MessageCard key={i} card={card} />
                              ))}
                            </div>
                          )}

                          <div className={`mt-1 text-xs ${isAgent ? "text-left" : "text-right"}`} style={{ color: "#9CA3AF" }}>
                            {formatTime(msg.createdAt!)}
                          </div>
                        </div>
                      </div>

                      {chips && chips.length > 0 && isLastInGroup && (
                        <QuickChips
                          chips={chips}
                          onSelect={handleChipSelect}
                          disabled={sendMutation.isPending}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            {isTyping && <TypingIndicator />}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {voiceMode && (
        <VoiceMode onClose={() => setVoiceMode(false)} />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx"
        className="hidden"
        onChange={handleFileChange}
        data-testid="input-file"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
        data-testid="input-camera"
      />

      <div
        className="shrink-0 px-3 py-2 relative"
        style={{
          borderTop: "1px solid #E5E7EB",
          backgroundColor: "white",
        }}
      >
        <AttachmentMenu
          open={attachOpen}
          onClose={() => setAttachOpen(false)}
          onSelect={handleAttachment}
        />

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAttachOpen(!attachOpen)}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all"
            style={{
              backgroundColor: attachOpen ? "#2563EB" : "#F3F4F6",
              color: attachOpen ? "white" : "#6B7280",
            }}
            data-testid="button-attach"
          >
            <Plus className="w-5 h-5" style={{ transform: attachOpen ? "rotate(45deg)" : "none", transition: "transform 200ms" }} />
          </button>

          <div
            className="flex-1 flex items-center h-10 rounded-full px-3"
            style={{ backgroundColor: "#F3F4F6" }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Type a message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="flex-1 bg-transparent text-[15px] outline-none"
              style={{ color: "#1F2937" }}
              data-testid="input-message"
            />
          </div>

          {inputText.trim() && (
            <button
              onClick={handleSend}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all"
              style={{
                backgroundColor: "#2563EB",
                color: "white",
              }}
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          onClick={() => setVoiceMode(true)}
          className="w-full flex items-center justify-center gap-2 mt-2 py-3 rounded-full transition-all"
          style={{
            background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
            color: "white",
            boxShadow: "0 2px 8px rgba(37, 99, 235, 0.3)",
          }}
          data-testid="button-mic"
        >
          <Mic className="w-5 h-5" />
          <span className="text-[15px] font-semibold">Talk to Agent</span>
        </button>
      </div>

      <style>{`
        @keyframes wave {
          0% { height: 20px; }
          100% { height: 50px; }
        }
      `}</style>
    </div>
  );
}
