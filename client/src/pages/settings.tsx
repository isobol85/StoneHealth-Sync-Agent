import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Pencil, Check, X, AlertTriangle, Loader2, Clock, ChevronRight } from "lucide-react";

interface ProfileData {
  name: string;
  phone: string;
  email: string;
  communicationChannels: {
    sms: boolean;
    whatsapp: boolean;
    voice: boolean;
    email: boolean;
  };
  notificationFrequency: string;
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
  recordsConnected: {
    connected: boolean;
    provider?: string;
    lastSynced?: string;
  };
}

function Toggle({ checked, onChange, color = "#059669", disabled = false }: { checked: boolean; onChange: (v: boolean) => void; color?: string; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!checked)}
      className="relative w-[50px] h-7 rounded-full transition-colors shrink-0"
      style={{
        backgroundColor: checked ? color : "#E5E7EB",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
      data-testid="toggle-switch"
    >
      <div
        className="absolute top-0.5 w-6 h-6 rounded-full bg-white transition-all"
        style={{ left: checked ? "calc(100% - 26px)" : "2px" }}
      />
    </button>
  );
}

function EditableField({
  label,
  value,
  note,
  type = "text",
  onSave,
}: {
  label: string;
  value: string;
  note?: string;
  type?: string;
  onSave: (value: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(editValue);
      setEditing(false);
    } catch (e) {
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-between py-3 gap-3" style={{ borderBottom: "1px solid #F3F4F6" }}>
      <div className="flex-1">
        <p className="text-xs font-semibold uppercase" style={{ color: "#6B7280" }}>{label}</p>
        {editing ? (
          <input
            type={type}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full text-[15px] font-medium py-1 outline-none rounded px-2"
            style={{ color: "#1F2937", backgroundColor: "#F0F9FF" }}
            autoFocus
            data-testid={`input-edit-${label.toLowerCase().replace(/\s/g, "-")}`}
          />
        ) : (
          <>
            <p className="text-[15px] font-medium" style={{ color: "#1F2937" }}>{value}</p>
            {note && <p className="text-[11px] mt-0.5" style={{ color: "#6B7280" }}>{note}</p>}
          </>
        )}
      </div>
      {editing ? (
        <div className="flex gap-1 shrink-0">
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" style={{ color: "#2563EB" }} />
          ) : (
            <>
              <button
                onClick={handleSave}
                className="text-xs font-semibold px-3 py-2"
                style={{ color: "#2563EB" }}
              >
                Save
              </button>
              <button
                onClick={() => { setEditing(false); setEditValue(value); }}
                className="text-xs px-3 py-2"
                style={{ color: "#6B7280" }}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      ) : (
        <button
          onClick={() => { setEditing(true); setEditValue(value); }}
          className="p-2 shrink-0"
          style={{ color: "#9CA3AF" }}
          data-testid={`button-edit-${label.toLowerCase().replace(/\s/g, "-")}`}
        >
          <Pencil className="w-[18px] h-[18px]" />
        </button>
      )}
    </div>
  );
}

export default function SettingsPage({ onBack }: { onBack: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const { data: profile, isLoading } = useQuery<ProfileData>({
    queryKey: ["/api/profile"],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      await apiRequest("PATCH", "/api/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Unable to save. Please try again.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/account/delete", { confirmed: true });
    },
    onSuccess: () => {
      localStorage.clear();
      window.location.href = "/onboard";
    },
    onError: () => {
      toast({ title: "Error", description: "Unable to delete account. Please try again.", variant: "destructive" });
    },
  });

  if (isLoading || !profile) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#2563EB", borderTopColor: "transparent" }} />
      </div>
    );
  }

  const formatPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 11) {
      return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return phone;
  };

  const channels = [
    { key: "sms", name: "SMS", desc: `Text messages to ${formatPhone(profile.phone)}` },
    { key: "whatsapp", name: "WhatsApp", desc: "Messages via WhatsApp" },
    { key: "voice", name: "Voice calls", desc: `Phone calls to ${formatPhone(profile.phone)}` },
    { key: "email", name: "Email", desc: `Messages to ${profile.email}` },
  ] as const;

  const frequencies = [
    { value: "daily", label: "Daily", desc: "Your agent checks in once per day" },
    { value: "few_times_week", label: "A few times a week", desc: "Reach out 2-3 times per week" },
    { value: "weekly", label: "Weekly", desc: "One check-in per week" },
  ];

  const enabledCount = Object.values(profile.communicationChannels).filter(Boolean).length;

  return (
    <div className="flex flex-col h-full">
      <div
        className="flex items-center justify-between p-4 shrink-0"
        style={{ borderBottom: "1px solid #E5E7EB", backgroundColor: "white" }}
      >
        <button onClick={onBack} className="w-11 h-11 flex items-center justify-center" data-testid="button-back-settings">
          <ArrowLeft className="w-6 h-6" style={{ color: "#1F2937" }} />
        </button>
        <span className="text-lg font-semibold" style={{ color: "#1F2937" }}>Settings</span>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        <div className="px-4 pt-4">
          <EditableField
            label="Full Name"
            value={profile.name}
            onSave={async (v) => { await updateMutation.mutateAsync({ name: v }); }}
          />
          <EditableField
            label="Phone Number"
            value={formatPhone(profile.phone)}
            note="(Used for SMS messages from your agent)"
            type="tel"
            onSave={async (v) => { await updateMutation.mutateAsync({ phone: v }); }}
          />
          <EditableField
            label="Email Address"
            value={profile.email}
            note="(Used for notifications and account recovery)"
            type="email"
            onSave={async (v) => { await updateMutation.mutateAsync({ email: v }); }}
          />
        </div>

        <div className="px-4 mt-6">
          <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: "#9CA3AF" }}>
            Communication
          </p>
          <p className="text-[13px] mb-4 leading-relaxed" style={{ color: "#6B7280" }}>
            Choose how and how often your Stone agent reaches out with updates and reminders.
          </p>

          <div className="space-y-0">
            {channels.map((ch) => {
              const isEnabled = profile.communicationChannels[ch.key];
              const isLastEnabled = isEnabled && enabledCount <= 1;
              return (
                <div key={ch.key} className="flex items-center justify-between py-3 gap-3" style={{ borderBottom: "1px solid #F3F4F6" }}>
                  <div className="flex-1">
                    <p className="text-[15px] font-medium" style={{ color: "#1F2937" }}>{ch.name}</p>
                    <p className="text-xs" style={{ color: "#6B7280" }}>{ch.desc}</p>
                  </div>
                  <Toggle
                    checked={isEnabled}
                    onChange={(v) => {
                      if (isLastEnabled && !v) {
                        toast({ title: "Cannot disable", description: "You need at least one way to receive messages." });
                        return;
                      }
                      updateMutation.mutate({
                        communicationChannels: { ...profile.communicationChannels, [ch.key]: v },
                      });
                    }}
                    disabled={isLastEnabled}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-4 mt-6 py-4" style={{ borderTop: "1px solid #F3F4F6" }}>
          <p className="text-[15px] font-semibold mb-3" style={{ color: "#1F2937" }}>Notification Frequency</p>
          <p className="text-[13px] mb-4" style={{ color: "#6B7280" }}>How often should your agent check in?</p>
          <div className="space-y-3">
            {frequencies.map((f) => (
              <button
                key={f.value}
                onClick={() => updateMutation.mutate({ notificationFrequency: f.value })}
                className="w-full flex items-start gap-3 p-3 rounded-md transition-all"
                style={{
                  border: profile.notificationFrequency === f.value ? "2px solid #2563EB" : "1px solid #E5E7EB",
                  backgroundColor: profile.notificationFrequency === f.value ? "#F0F9FF" : "white",
                }}
                data-testid={`radio-${f.value}`}
              >
                <div
                  className="w-5 h-5 rounded-full shrink-0 mt-0.5 flex items-center justify-center"
                  style={{
                    border: `2px solid ${profile.notificationFrequency === f.value ? "#2563EB" : "#D1D5DB"}`,
                  }}
                >
                  {profile.notificationFrequency === f.value && (
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#2563EB" }} />
                  )}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold" style={{ color: "#1F2937" }}>{f.label}</p>
                  <p className="text-xs" style={{ color: "#6B7280" }}>{f.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-4" style={{ borderTop: "1px solid #F3F4F6" }}>
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-[15px] font-semibold" style={{ color: "#1F2937" }}>Quiet Hours</p>
              <p className="text-xs" style={{ color: "#6B7280" }}>Pause notifications during these times</p>
            </div>
            <Toggle
              checked={profile.quietHours.enabled}
              onChange={(v) => updateMutation.mutate({ quietHours: { ...profile.quietHours, enabled: v } })}
            />
          </div>
          {profile.quietHours.enabled && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[13px]" style={{ color: "#6B7280" }}>From</span>
              <input
                type="time"
                value={profile.quietHours.startTime}
                onChange={(e) =>
                  updateMutation.mutate({
                    quietHours: { ...profile.quietHours, startTime: e.target.value },
                  })
                }
                className="h-11 px-3 text-sm rounded-md"
                style={{ border: "1px solid #E5E7EB", color: "#1F2937" }}
              />
              <span className="text-[13px]" style={{ color: "#6B7280" }}>to</span>
              <input
                type="time"
                value={profile.quietHours.endTime}
                onChange={(e) =>
                  updateMutation.mutate({
                    quietHours: { ...profile.quietHours, endTime: e.target.value },
                  })
                }
                className="h-11 px-3 text-sm rounded-md"
                style={{ border: "1px solid #E5E7EB", color: "#1F2937" }}
              />
            </div>
          )}
        </div>

        <div className="px-4 mt-6">
          <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: "#9CA3AF" }}>
            Connected Records
          </p>
          <div className="p-4 rounded-md" style={{ border: "1px solid #E5E7EB" }}>
            <div className="flex items-center gap-2 mb-2">
              {profile.recordsConnected.connected ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded" style={{ backgroundColor: "#F0FDF4", color: "#059669", border: "1px solid #D1FAE5" }}>
                  Connected
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded" style={{ backgroundColor: "#F3F4F6", color: "#6B7280", border: "1px solid #E5E7EB" }}>
                  Not connected
                </span>
              )}
              <span className="text-[15px] font-semibold" style={{ color: "#1F2937" }}>
                {profile.recordsConnected.provider || "Health Records"}
              </span>
            </div>
            {profile.recordsConnected.lastSynced && (
              <div className="flex items-center gap-1 mb-2">
                <Clock className="w-3.5 h-3.5" style={{ color: "#6B7280" }} />
                <span className="text-xs" style={{ color: "#6B7280" }}>
                  Last synced {new Date(profile.recordsConnected.lastSynced).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="px-4 mt-8 pt-6" style={{ borderTop: "2px solid #FEE2E2" }}>
          <p className="text-xs font-bold uppercase tracking-wide mb-4" style={{ color: "#DC2626" }}>
            Danger Zone
          </p>

          <div className="flex items-center justify-between py-3 gap-3" style={{ borderBottom: "1px solid #FEE2E2" }}>
            <div>
              <p className="text-[15px] font-semibold" style={{ color: "#1F2937" }}>Pause All Communications</p>
              <div className="inline-block mt-1 rounded px-2 py-1" style={{ backgroundColor: "#FEE2E2" }}>
                <p className="text-xs font-medium" style={{ color: "#DC2626" }}>
                  Your agent won't reach out until you unpause.
                </p>
              </div>
            </div>
            <Toggle
              checked={profile.pausedCommunications || false}
              onChange={(v) => updateMutation.mutate({ pausedCommunications: v })}
              color="#D97706"
            />
          </div>

          <div className="py-4" style={{ borderBottom: "1px solid #FEE2E2" }}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] font-semibold" style={{ color: "#1F2937" }}>Delete My Account</p>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="text-[13px] font-semibold underline py-2 px-2"
                style={{ color: "#DC2626" }}
                data-testid="button-delete-account"
              >
                Delete
              </button>
            </div>
            <p className="text-xs mt-2" style={{ color: "#6B7280" }}>
              Permanently delete all your account data and records.
            </p>
          </div>
        </div>

        <div className="px-4 mt-8 pb-8 text-center" style={{ borderTop: "1px solid #F3F4F6", paddingTop: "32px" }}>
          <p className="text-[11px]" style={{ color: "#9CA3AF" }}>Version 1.0.0</p>
          <p className="text-xs font-medium mt-2" style={{ color: "#6B7280" }}>Powered by MedGemma</p>
          <div className="flex justify-center gap-4 mt-2">
            <a className="text-xs font-medium" style={{ color: "#2563EB" }} href="#" data-testid="link-privacy">Privacy Policy</a>
            <a className="text-xs font-medium" style={{ color: "#2563EB" }} href="#" data-testid="link-terms">Terms of Service</a>
          </div>
        </div>
      </div>

      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[360px] p-6 rounded-xl" style={{ backgroundColor: "white", border: "2px solid #FEE2E2", boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }}>
            <div className="flex justify-center mb-4">
              <AlertTriangle className="w-12 h-12" style={{ color: "#DC2626" }} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-center" style={{ color: "#1F2937" }}>Delete Your Account?</h3>
            <p className="text-sm leading-relaxed mb-3 text-center" style={{ color: "#4B5563" }}>
              This will permanently delete your account and all data. This action cannot be undone.
            </p>
            <div className="space-y-1.5 mb-4">
              {["Your profile and settings", "All stored lab data and health records", "Conversation history with your agent", "Account access and preferences"].map((item) => (
                <p key={item} className="text-xs flex items-start gap-2" style={{ color: "#4B5563" }}>
                  <span style={{ color: "#DC2626" }}>-</span> {item}
                </p>
              ))}
            </div>
            <p className="text-xs font-semibold mb-2" style={{ color: "#1F2937" }}>To confirm, type your name:</p>
            <input
              type="text"
              placeholder="Type your full name..."
              value={deleteConfirmName}
              onChange={(e) => setDeleteConfirmName(e.target.value)}
              className="w-full h-10 px-3 text-[13px] rounded-md mb-5 outline-none"
              style={{ border: "1px solid #FEE2E2", color: "#1F2937" }}
              data-testid="input-delete-confirm"
            />
            <div className="flex gap-2">
              <button
                onClick={() => { setShowDeleteDialog(false); setDeleteConfirmName(""); }}
                className="flex-1 h-11 rounded-md text-sm font-semibold"
                style={{ backgroundColor: "white", border: "1px solid #E5E7EB", color: "#1F2937" }}
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteConfirmName.toLowerCase() !== profile.name.toLowerCase() || deleteMutation.isPending}
                className="flex-1 h-11 rounded-md text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{
                  backgroundColor: deleteConfirmName.toLowerCase() === profile.name.toLowerCase() ? "#DC2626" : "#DC2626",
                  opacity: deleteConfirmName.toLowerCase() === profile.name.toLowerCase() ? 1 : 0.5,
                  cursor: deleteConfirmName.toLowerCase() === profile.name.toLowerCase() ? "pointer" : "not-allowed",
                }}
                data-testid="button-confirm-delete"
              >
                {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
