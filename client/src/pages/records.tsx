import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ChevronDown, ChevronRight, Search, X, FileText, Pill, ClipboardList, Stethoscope, FileCheck, Shield, Check, Loader2, AlertTriangle } from "lucide-react";

interface RecordStatus {
  connected: boolean;
  provider?: string;
  lastSynced?: string;
  summary?: {
    labs: number;
    medications: number;
    conditions: number;
  };
}

const PROVIDERS = [
  { id: "urology_va", name: "Urology of Virginia" },
  { id: "sentara", name: "Sentara MyChart" },
  { id: "epic", name: "Epic MyChart" },
  { id: "cerner", name: "Cerner Patient Portal" },
  { id: "mayo", name: "Mayo Clinic MyChart" },
  { id: "kaiser", name: "Kaiser Permanente" },
  { id: "cleveland", name: "Cleveland Clinic MyChart" },
  { id: "duke", name: "Duke MyChart" },
];

function ExpandableSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-md overflow-hidden" style={{ border: "1px solid #E5E7EB" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left"
        style={{ backgroundColor: "#FAFBFC" }}
        data-testid={`accordion-${title.replace(/\s/g, "-").toLowerCase()}`}
      >
        <span className="text-[15px] font-semibold" style={{ color: "#1F2937" }}>
          {title}
        </span>
        <ChevronDown
          className="w-5 h-5 transition-transform"
          style={{ color: "#6B7280", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>
      <div
        className="overflow-hidden transition-all"
        style={{
          maxHeight: open ? "500px" : "0",
          opacity: open ? 1 : 0,
        }}
      >
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

function NotSyncedState({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="flex flex-col items-center px-4 py-8">
      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#EFF6FF" }}>
        <FileText className="w-10 h-10" style={{ color: "#2563EB" }} />
      </div>

      <h2 className="text-[28px] font-bold text-center mb-4" style={{ color: "#1F2937", lineHeight: "1.2" }}>
        Connect Your Health Records
      </h2>

      <p className="text-base text-center mb-6 max-w-[340px] leading-relaxed" style={{ color: "#4B5563" }}>
        Get more personalized stone prevention advice based on your actual lab results, medications, and medical history. It takes about 60 seconds.
      </p>

      <button
        onClick={onConnect}
        className="w-full h-12 rounded-md text-base font-semibold text-white transition-colors mb-2"
        style={{ backgroundColor: "#2563EB" }}
        data-testid="button-connect-mychart"
      >
        Connect with MyChart
      </button>

      <button
        className="text-sm font-medium py-2"
        style={{ color: "#6B7280" }}
        data-testid="button-skip-records"
      >
        Not now — I'll do this later
      </button>

      <div className="w-full space-y-3 mt-6">
        <ExpandableSection title="What we'll access">
          <div className="space-y-3">
            {[
              { icon: <FileCheck className="w-5 h-5" style={{ color: "#2563EB" }} />, text: "Labs & test results — from 24-hour urine, blood work, imaging" },
              { icon: <Pill className="w-5 h-5" style={{ color: "#2563EB" }} />, text: "Medications — current prescriptions and supplements" },
              { icon: <ClipboardList className="w-5 h-5" style={{ color: "#2563EB" }} />, text: "Conditions & diagnoses — active and past medical history" },
              { icon: <Stethoscope className="w-5 h-5" style={{ color: "#2563EB" }} />, text: "Procedures & surgeries — urological interventions" },
              { icon: <FileText className="w-5 h-5" style={{ color: "#2563EB" }} />, text: "Clinical notes — provider documentation and assessments" },
            ].map((item, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="mt-0.5 shrink-0">{item.icon}</div>
                <p className="text-sm leading-relaxed" style={{ color: "#4B5563" }}>{item.text}</p>
              </div>
            ))}
          </div>
        </ExpandableSection>

        <ExpandableSection title="How your data is protected">
          <div className="space-y-3">
            <p className="text-sm leading-relaxed" style={{ color: "#4B5563" }}>
              Your health data is encrypted in transit and at rest. We comply with HIPAA regulations and never share your information without your explicit consent.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: "#4B5563" }}>
              You can disconnect at any time, and all your data will be securely deleted within 30 days.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: "#4B5563" }}>
              For details, see our Privacy Policy and Terms of Service (links in Settings).
            </p>
          </div>
        </ExpandableSection>
      </div>
    </div>
  );
}

function ProviderPicker({ onBack, onSelect }: { onBack: () => void; onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const filtered = PROVIDERS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div
        className="flex items-center justify-between p-4 shrink-0"
        style={{ borderBottom: "1px solid #E5E7EB" }}
      >
        <button onClick={onBack} className="w-11 h-11 flex items-center justify-center" data-testid="button-back-provider">
          <X className="w-6 h-6" style={{ color: "#1F2937" }} />
        </button>
        <span className="text-lg font-semibold flex-1 text-center" style={{ color: "#1F2937" }}>
          Select Your Health System
        </span>
        <div className="w-11" />
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px]" style={{ color: "#9CA3AF" }} />
          <input
            type="search"
            placeholder="Search for your health system..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-10 text-sm rounded-md outline-none transition-all"
            style={{ border: "1px solid #E5E7EB", color: "#1F2937" }}
            data-testid="input-search-provider"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: "#9CA3AF" }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-2 pb-4">
        {filtered.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: "#6B7280" }}>
            No health systems found. Try searching by location or provider name.
          </p>
        ) : (
          filtered.map((provider) => (
            <button
              key={provider.id}
              onClick={() => onSelect(provider.id)}
              className="w-full flex items-center gap-3 p-3 px-4 rounded-md transition-all"
              style={{ border: "1px solid #E5E7EB", backgroundColor: "white" }}
              data-testid={`provider-${provider.id}`}
            >
              <div
                className="w-8 h-8 rounded flex items-center justify-center shrink-0 text-sm font-semibold text-white"
                style={{ backgroundColor: "#2563EB" }}
              >
                {provider.name[0]}
              </div>
              <span className="text-[15px] font-semibold flex-1 text-left" style={{ color: "#1F2937" }}>
                {provider.name}
              </span>
              <ChevronRight className="w-5 h-5" style={{ color: "#D1D5DB" }} />
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function SyncingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4">
      <div className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mb-6" style={{ borderColor: "#2563EB", borderTopColor: "transparent" }} />
      <h3 className="text-xl font-semibold mb-4" style={{ color: "#1F2937" }}>
        Syncing your records...
      </h3>
      <p className="text-sm text-center max-w-[260px] leading-relaxed" style={{ color: "#6B7280" }}>
        This may take a minute. You can close this page — we'll text you when it's done.
      </p>
    </div>
  );
}

function SyncedState({ status, onResync, onDisconnect }: { status: RecordStatus; onResync: () => void; onDisconnect: () => void }) {
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);

  return (
    <div className="flex flex-col items-center px-4 py-8">
      <div className="w-16 h-16 rounded-full flex items-center justify-center mb-8" style={{ backgroundColor: "#059669" }}>
        <Check className="w-8 h-8 text-white" strokeWidth={3} />
      </div>

      <h2 className="text-[28px] font-bold text-center mb-4" style={{ color: "#1F2937", lineHeight: "1.2" }}>
        Records Connected
      </h2>

      {status.lastSynced && (
        <p className="text-[13px] mb-4" style={{ color: "#6B7280" }}>
          Last synced: {new Date(status.lastSynced).toLocaleString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      )}

      {status.summary && (
        <div
          className="w-full rounded-md p-3 px-4 mb-4"
          style={{ backgroundColor: "#F0F9FF", border: "1px solid #E5E7EB" }}
        >
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[13px] font-medium" style={{ color: "#1F2937" }}>{status.summary.labs} results</p>
            </div>
            <div>
              <p className="text-[13px] font-medium" style={{ color: "#1F2937" }}>{status.summary.medications} meds</p>
            </div>
            <div>
              <p className="text-[13px] font-medium" style={{ color: "#1F2937" }}>{status.summary.conditions} conditions</p>
            </div>
          </div>
        </div>
      )}

      <p className="text-sm text-center leading-relaxed mb-4" style={{ color: "#4B5563" }}>
        Your agent now has access to your full medical history for more personalized guidance.
      </p>

      <button
        onClick={onResync}
        className="w-full h-11 rounded-md text-sm font-semibold transition-colors mt-4"
        style={{ backgroundColor: "white", border: "1px solid #E5E7EB", color: "#1F2937" }}
        data-testid="button-resync"
      >
        Re-Sync Records
      </button>

      <button
        onClick={() => setShowDisconnectDialog(true)}
        className="text-[13px] font-medium underline mt-3 py-2"
        style={{ color: "#DC2626" }}
        data-testid="button-disconnect"
      >
        Disconnect
      </button>

      {showDisconnectDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[360px] p-6 rounded-xl" style={{ backgroundColor: "white", boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }}>
            <h3 className="text-lg font-semibold mb-3" style={{ color: "#1F2937" }}>
              Disconnect from MyChart?
            </h3>
            <p className="text-sm leading-relaxed mb-5" style={{ color: "#4B5563" }}>
              Your agent will no longer have access to your health records. You can reconnect anytime.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDisconnectDialog(false)}
                className="flex-1 h-11 rounded-md text-sm font-semibold"
                style={{ backgroundColor: "white", border: "1px solid #E5E7EB", color: "#1F2937" }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowDisconnectDialog(false);
                  onDisconnect();
                }}
                className="flex-1 h-11 rounded-md text-sm font-semibold"
                style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "1px solid #FECACA" }}
                data-testid="button-confirm-disconnect"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RecordsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [view, setView] = useState<"main" | "picker" | "syncing">("main");

  const { data: status, isLoading } = useQuery<RecordStatus>({
    queryKey: ["/api/records/status"],
  });

  const connectMutation = useMutation({
    mutationFn: async (providerId: string) => {
      const res = await apiRequest("POST", "/api/oauth/initiate", { providerId });
      return await res.json();
    },
    onSuccess: () => {
      setView("syncing");
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/records/status"] });
        setView("main");
      }, 3000);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to connect. Please try again.", variant: "destructive" });
      setView("main");
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/oauth/disconnect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/records/status"] });
      toast({ title: "Disconnected", description: "Your records have been disconnected." });
    },
  });

  const resyncMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/oauth/resync");
    },
    onSuccess: () => {
      setView("syncing");
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/records/status"] });
        setView("main");
      }, 3000);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#2563EB", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (view === "picker") {
    return (
      <ProviderPicker
        onBack={() => setView("main")}
        onSelect={(id) => connectMutation.mutate(id)}
      />
    );
  }

  if (view === "syncing") {
    return <SyncingState />;
  }

  if (status?.connected) {
    return (
      <SyncedState
        status={status}
        onResync={() => resyncMutation.mutate()}
        onDisconnect={() => disconnectMutation.mutate()}
      />
    );
  }

  return <NotSyncedState onConnect={() => setView("picker")} />;
}
