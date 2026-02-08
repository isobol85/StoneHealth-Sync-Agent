import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import OnboardingPage from "@/pages/onboarding";
import HomePage from "@/pages/home";
import TrendsPage from "@/pages/trends";
import RecordsPage from "@/pages/records";
import SettingsPage from "@/pages/settings";
import { Menu, X, ChevronRight, MessageSquare, TrendingUp, FolderSync, Settings, SquarePen, Clock, Search } from "lucide-react";

const CHAT_HISTORY = [
  { id: "current", label: "Current conversation", time: "Now", active: true },
  { id: "h1", label: "Oxalate food questions", time: "Yesterday" },
  { id: "h2", label: "Lab results review", time: "Feb 5" },
  { id: "h3", label: "Medication side effects", time: "Feb 2" },
  { id: "h4", label: "Diet plan discussion", time: "Jan 28" },
];

function HamburgerMenu({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate: (path: string) => void }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = CHAT_HISTORY.filter((chat) =>
    chat.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (!open) setSearchQuery("");
  }, [open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
      document.addEventListener("keydown", handleKey);
      return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", handleKey); };
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open, onClose]);

  return (
    <>
      <div
        className="fixed inset-0 z-40 transition-opacity"
        style={{
          backgroundColor: "rgba(0,0,0,0.5)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
        }}
        onClick={onClose}
      />
      <div
        className="fixed top-0 left-0 h-full z-50 flex flex-col transition-transform"
        style={{
          width: "min(280px, 85vw)",
          backgroundColor: "white",
          borderRight: "1px solid #E2E8F0",
          transform: open ? "translateX(0)" : "translateX(-100%)",
          transitionDuration: "300ms",
          transitionTimingFunction: "ease",
        }}
      >
        <div className="p-4 flex items-center justify-between">
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center" data-testid="button-close-menu">
            <X className="w-5 h-5" style={{ color: "#1E3A5F" }} />
          </button>
          <button
            onClick={() => { onNavigate("newchat"); onClose(); }}
            className="w-9 h-9 flex items-center justify-center rounded-lg"
            style={{ backgroundColor: "#EFF6FF" }}
            data-testid="button-new-chat"
          >
            <SquarePen className="w-[18px] h-[18px]" style={{ color: "#2563EB" }} />
          </button>
        </div>

        <div className="px-4 mb-3">
          <div
            className="flex items-center gap-2 h-9 px-3 rounded-lg"
            style={{ backgroundColor: "#F3F4F6" }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: "#9CA3AF" }} />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: "#1F2937" }}
              data-testid="input-search-chats"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="shrink-0" data-testid="button-clear-search">
                <X className="w-3.5 h-3.5" style={{ color: "#9CA3AF" }} />
              </button>
            )}
          </div>
        </div>

        <div className="px-4 flex-1 overflow-y-auto">
          <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "#9CA3AF" }}>
            {searchQuery ? "Results" : "Chat History"}
          </p>

          {filteredChats.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{ color: "#9CA3AF" }}>No chats found</p>
          ) : (
            filteredChats.map((chat) => (
              <button
                key={chat.id}
                onClick={onClose}
                className="w-full flex items-start gap-3 py-2.5 text-left"
                data-testid={`chat-history-${chat.id}`}
              >
                <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" style={{ color: chat.active ? "#2563EB" : "#9CA3AF" }} />
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm truncate"
                    style={{ color: chat.active ? "#1E3A5F" : "#4B5563", fontWeight: chat.active ? 600 : 400 }}
                  >
                    {chat.label}
                  </p>
                  <p className="text-[11px]" style={{ color: "#9CA3AF" }}>{chat.time}</p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 pb-2" style={{ borderTop: "1px solid #F3F4F6" }}>
          <button
            onClick={() => { onNavigate("settings"); onClose(); }}
            className="w-full flex items-center gap-3 py-3"
            data-testid="menu-settings"
          >
            <Settings className="w-4 h-4" style={{ color: "#6B7280" }} />
            <span className="text-sm font-medium" style={{ color: "#4B5563" }}>Settings</span>
          </button>
        </div>

        <div className="px-4 pb-4 text-center">
          <p className="text-[10px]" style={{ color: "#94A3B8" }}>Powered by MedGemma</p>
        </div>
      </div>
    </>
  );
}

function BottomTabNavigation({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: "agent", label: "Agent", icon: MessageSquare },
    { id: "trends", label: "Trends", icon: TrendingUp },
    { id: "records", label: "Records", icon: FolderSync },
  ];

  return (
    <div
      className="flex shrink-0"
      style={{ borderTop: "1px solid #E2E8F0", backgroundColor: "white" }}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors relative"
          style={{
            color: activeTab === tab.id ? "#2563EB" : "#94A3B8",
          }}
          data-testid={`tab-${tab.id}`}
        >
          {activeTab === tab.id && (
            <div
              className="absolute top-0 left-3 right-3 h-[3px] rounded-b"
              style={{ backgroundColor: "#2563EB" }}
            />
          )}
          <tab.icon className="w-5 h-5" />
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function MainApp() {
  const [activeTab, setActiveTab] = useState("agent");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  if (showSettings) {
    return (
      <div className="h-screen flex flex-col max-w-[420px] mx-auto" style={{ backgroundColor: "white" }}>
        <SettingsPage onBack={() => setShowSettings(false)} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col max-w-[420px] mx-auto" style={{ backgroundColor: "white" }}>
      <header
        className="flex items-center justify-between px-4 shrink-0"
        style={{
          height: "52px",
          backgroundColor: "white",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <button
          onClick={() => setMenuOpen(prev => !prev)}
          className="w-11 h-11 flex items-center justify-center"
          data-testid="button-hamburger"
        >
          <Menu className="w-6 h-6" style={{ color: "#1E3A5F" }} />
        </button>
        <span className="text-lg font-semibold" style={{ color: "#1E3A5F" }} data-testid="text-brand">
          Stone
        </span>
        <div className="w-11" />
      </header>

      <main className="flex-1 overflow-hidden">
        {activeTab === "agent" && <HomePage />}
        {activeTab === "trends" && <TrendsPage />}
        {activeTab === "records" && <RecordsPage />}
      </main>

      <BottomTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      <HamburgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={(path) => {
          if (path === "settings") setShowSettings(true);
        }}
      />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/onboard" component={OnboardingPage} />
      <Route path="/" component={AuthenticatedRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedRoute() {
  const sessionId = localStorage.getItem("sessionId");
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!sessionId) {
      setLocation("/onboard");
    }
  }, [sessionId, setLocation]);

  if (!sessionId) return null;

  return <MainApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
