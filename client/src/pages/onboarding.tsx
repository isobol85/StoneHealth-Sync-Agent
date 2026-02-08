import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return `+${digits}`;
}

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<"form" | "confirmation">("form");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [virtualPhone, setVirtualPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("code") || "";

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      newErrors.fullName = "Please enter your name";
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      newErrors.phone = "Please enter a valid phone number (e.g., 123-456-7890)";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onboardMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/onboard", {
        code,
        fullName: fullName.trim(),
        phoneNumber: normalizePhone(phone),
        email: email.trim().toLowerCase(),
      });
      return await res.json();
    },
    onSuccess: (data: any) => {
      if (data.success) {
        localStorage.setItem("sessionId", data.sessionId);
        localStorage.setItem("virtualPhoneNumber", data.virtualPhoneNumber);
        localStorage.setItem("patientName", fullName.trim());
        setVirtualPhone(data.virtualPhoneNumber);
        setStep("confirmation");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message.includes("409")
          ? "Email already registered. Please try again."
          : "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validate();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ fullName: true, phone: true, email: true });
    if (validate()) {
      onboardMutation.mutate();
    }
  };

  const downloadVCard = () => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:Stone Agent
TEL:${virtualPhone}
ORG:Stone
NOTE:Your kidney stone prevention agent
END:VCARD`;
    const blob = new Blob([vcard], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "stone-agent.vcf";
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDisplayPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 11) {
      return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return phone;
  };

  if (step === "confirmation") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-[360px] flex flex-col items-center py-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
            style={{ backgroundColor: "#10B981" }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <h2
            className="text-2xl font-bold mb-2 text-center"
            style={{ color: "#1E3A5F" }}
            data-testid="text-confirmation-heading"
          >
            You're all set
          </h2>
          <p
            className="text-base text-center mb-8 leading-relaxed max-w-[320px]"
            style={{ color: "#64748B" }}
          >
            You'll receive a call from your Stone prevention agent shortly.
          </p>

          <div className="w-full mb-6">
            <p
              className="text-sm font-semibold text-center mb-2"
              style={{ color: "#0F172A" }}
            >
              Your Stone Agent Number
            </p>
            <div
              className="w-full rounded-md p-4 text-center"
              style={{
                backgroundColor: "#F8FAFC",
                border: "1px solid #E2E8F0",
              }}
            >
              <p
                className="text-lg font-bold font-mono"
                style={{ color: "#1E3A5F" }}
                data-testid="text-virtual-phone"
              >
                {formatDisplayPhone(virtualPhone)}
              </p>
            </div>
          </div>

          <button
            onClick={downloadVCard}
            className="w-full h-12 rounded-md text-base font-semibold mb-3 transition-colors"
            style={{
              backgroundColor: "#F8FAFC",
              color: "#2563EB",
              border: "1px solid #2563EB",
            }}
            data-testid="button-add-contacts"
          >
            Add to Contacts
          </button>

          <button
            onClick={() => {
              setLocation("/");
            }}
            className="w-full h-12 rounded-md text-base font-semibold text-white transition-colors"
            style={{ backgroundColor: "#2563EB" }}
            data-testid="button-open-app"
          >
            Open App
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-[360px] py-8">
        <div className="text-center mb-8">
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: "#1E3A5F" }}
          >
            Stone
          </h2>
          <p className="text-sm" style={{ color: "#64748B" }}>
            Your kidney stone prevention partner
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm font-semibold mb-1.5"
              style={{ color: "#0F172A" }}
              htmlFor="fullName"
            >
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (touched.fullName) validate();
              }}
              onBlur={() => handleBlur("fullName")}
              className="w-full text-base py-3 px-4 rounded-md outline-none transition-all"
              style={{
                border: `1px solid ${touched.fullName && errors.fullName ? "#EF4444" : "#E2E8F0"}`,
                color: "#0F172A",
                backgroundColor: "white",
              }}
              data-testid="input-full-name"
              autoComplete="name"
            />
            {touched.fullName && errors.fullName && (
              <p className="text-xs mt-1" style={{ color: "#EF4444" }} data-testid="error-full-name">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              className="block text-sm font-semibold mb-1.5"
              style={{ color: "#0F172A" }}
              htmlFor="phone"
            >
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="(123) 456-7890"
              value={phone}
              onChange={(e) => {
                const formatted = formatPhone(e.target.value);
                setPhone(formatted);
                if (touched.phone) validate();
              }}
              onBlur={() => handleBlur("phone")}
              className="w-full text-base py-3 px-4 rounded-md outline-none transition-all"
              style={{
                border: `1px solid ${touched.phone && errors.phone ? "#EF4444" : "#E2E8F0"}`,
                color: "#0F172A",
                backgroundColor: "white",
              }}
              data-testid="input-phone"
              autoComplete="tel"
            />
            {touched.phone && errors.phone && (
              <p className="text-xs mt-1" style={{ color: "#EF4444" }} data-testid="error-phone">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label
              className="block text-sm font-semibold mb-1.5"
              style={{ color: "#0F172A" }}
              htmlFor="email"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (touched.email) validate();
              }}
              onBlur={() => handleBlur("email")}
              className="w-full text-base py-3 px-4 rounded-md outline-none transition-all"
              style={{
                border: `1px solid ${touched.email && errors.email ? "#EF4444" : "#E2E8F0"}`,
                color: "#0F172A",
                backgroundColor: "white",
              }}
              data-testid="input-email"
              autoComplete="email"
            />
            {touched.email && errors.email && (
              <p className="text-xs mt-1" style={{ color: "#EF4444" }} data-testid="error-email">
                {errors.email}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={onboardMutation.isPending}
            className="w-full h-12 rounded-md text-base font-semibold text-white mt-8 transition-colors flex items-center justify-center gap-2"
            style={{
              backgroundColor: onboardMutation.isPending ? "#CBD5E1" : "#2563EB",
              cursor: onboardMutation.isPending ? "not-allowed" : "pointer",
              marginTop: "32px",
            }}
            data-testid="button-get-started"
          >
            {onboardMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Setting up...
              </>
            ) : (
              "Get Started"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
