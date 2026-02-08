import { Droplets, BeakerIcon, Milk, Salad, Drumstick, ChevronRight, Info } from "lucide-react";

interface RiskData {
  label: string;
  value: number;
  low: number;
  high: number;
  unit: string;
}

const MOCK_RISKS: RiskData[] = [
  { label: "Calcium Oxalate", value: 8.2, low: 1, high: 4, unit: "DG" },
  { label: "Calcium Phosphate", value: 1.4, low: 0.5, high: 2, unit: "DG" },
  { label: "Uric Acid", value: 2.8, low: 0, high: 2, unit: "DG" },
];

interface InfluenceItem {
  id: string;
  label: string;
  value: string;
  status: "good" | "caution" | "high";
  note?: string;
  icon: typeof Droplets;
}

const MOCK_INFLUENCES: InfluenceItem[] = [
  { id: "volume", label: "Volume", value: "1.4 L/day", status: "caution", icon: Droplets },
  { id: "salt", label: "Salt", value: "220 mEq/day", status: "high", icon: BeakerIcon },
  { id: "calcium", label: "Calcium", value: "180 mg/day", status: "good", note: "Don't avoid dietary calcium*", icon: Milk },
  { id: "oxalate", label: "Oxalate", value: "52 mg/day", status: "high", icon: Salad },
  { id: "animal_protein", label: "Animal Protein", value: "Elevated", status: "caution", note: "Based on urinary markers (UUN, sulfate, ammonium)", icon: Drumstick },
];

function getRiskLevel(value: number, low: number, high: number): "low" | "moderate" | "high" {
  if (value <= low) return "low";
  if (value <= high) return "moderate";
  return "high";
}

function getRiskColor(level: "low" | "moderate" | "high") {
  if (level === "low") return "#16A34A";
  if (level === "moderate") return "#EAB308";
  return "#DC2626";
}

function getRiskLabel(level: "low" | "moderate" | "high") {
  if (level === "low") return "Low";
  if (level === "moderate") return "Moderate";
  return "High";
}

function getStatusColor(status: "good" | "caution" | "high") {
  if (status === "good") return "#16A34A";
  if (status === "caution") return "#EAB308";
  return "#DC2626";
}

function getStatusLabel(status: "good" | "caution" | "high") {
  if (status === "good") return "On track";
  if (status === "caution") return "Needs attention";
  return "Out of range";
}

function RiskBar({ risk }: { risk: RiskData }) {
  const level = getRiskLevel(risk.value, risk.low, risk.high);
  const color = getRiskColor(level);
  const label = getRiskLabel(level);

  const maxVal = risk.high * 2.5;
  const lowPct = (risk.low / maxVal) * 100;
  const highPct = (risk.high / maxVal) * 100;
  const valuePct = Math.min((risk.value / maxVal) * 100, 97);

  return (
    <div className="mb-5" data-testid={`risk-${risk.label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-semibold" style={{ color: "#1F2937" }}>{risk.label}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold" style={{ color }}>{risk.value} {risk.unit}</span>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: `${color}18`, color }}
          >
            {label}
          </span>
        </div>
      </div>

      <div className="relative h-3 rounded-full overflow-hidden" style={{ backgroundColor: "#F3F4F6" }}>
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${lowPct}%`, backgroundColor: "#16A34A", opacity: 0.7 }}
        />
        <div
          className="absolute inset-y-0 rounded-full"
          style={{ left: `${lowPct}%`, width: `${highPct - lowPct}%`, backgroundColor: "#EAB308", opacity: 0.7 }}
        />
        <div
          className="absolute inset-y-0 rounded-full"
          style={{ left: `${highPct}%`, right: 0, backgroundColor: "#DC2626", opacity: 0.7 }}
        />

        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2"
          style={{
            left: `${valuePct}%`,
            transform: `translate(-50%, -50%)`,
            backgroundColor: "white",
            borderColor: color,
            boxShadow: `0 0 0 2px ${color}40`,
          }}
        />
      </div>

      <div className="flex justify-between mt-1">
        <span className="text-[10px]" style={{ color: "#9CA3AF" }}>0</span>
        <span className="text-[10px]" style={{ color: "#9CA3AF" }}>{risk.high * 2.5} {risk.unit}</span>
      </div>
    </div>
  );
}

function InfluenceRow({ item }: { item: InfluenceItem }) {
  const statusColor = getStatusColor(item.status);
  const statusLabel = getStatusLabel(item.status);
  const Icon = item.icon;

  return (
    <div
      className="flex items-center gap-3 py-3"
      style={{ borderBottom: "1px solid #F3F4F6" }}
      data-testid={`influence-${item.id}`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${statusColor}12` }}
      >
        <Icon className="w-5 h-5" style={{ color: statusColor }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="text-sm font-semibold" style={{ color: "#1F2937" }}>{item.label}</span>
          {item.note && (
            <Info className="w-3.5 h-3.5 shrink-0" style={{ color: "#9CA3AF" }} />
          )}
        </div>
        {item.note && (
          <p className="text-[11px] mt-0.5" style={{ color: "#9CA3AF" }}>{item.note}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p className="text-sm font-bold" style={{ color: "#1F2937" }}>{item.value}</p>
          <p className="text-[11px] font-medium" style={{ color: statusColor }}>{statusLabel}</p>
        </div>
        <ChevronRight className="w-4 h-4" style={{ color: "#D1D5DB" }} />
      </div>
    </div>
  );
}

export default function TrendsPage() {
  return (
    <div className="flex flex-col h-full overflow-y-auto" data-testid="trends-page">
      <div className="px-4 pt-5 pb-4">
        <h2 className="text-lg font-bold mb-1" style={{ color: "#1E3A5F" }}>
          Your Stone Risk
        </h2>
        <p className="text-[13px] mb-4" style={{ color: "#6B7280" }}>
          Current supersaturation levels from your latest labs
        </p>

        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: "#FAFAFA", border: "1px solid #F0F0F0" }}
        >
          {MOCK_RISKS.map((risk) => (
            <RiskBar key={risk.label} risk={risk} />
          ))}

          <div className="flex items-start gap-2 mt-1 pt-3" style={{ borderTop: "1px solid #E5E7EB" }}>
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#9CA3AF" }} />
            <p className="text-[11px] leading-relaxed" style={{ color: "#9CA3AF" }}>
              Supersaturation measures how likely minerals are to crystallize. Lower is better.
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 pb-6">
        <h2 className="text-lg font-bold mb-1" style={{ color: "#1E3A5F" }}>
          Things You Can Influence
        </h2>
        <p className="text-[13px] mb-3" style={{ color: "#6B7280" }}>
          These factors affect your stone risk — small changes make a big difference
        </p>

        <div className="rounded-xl px-4" style={{ backgroundColor: "white", border: "1px solid #F0F0F0" }}>
          {MOCK_INFLUENCES.map((item) => (
            <InfluenceRow key={item.id} item={item} />
          ))}
        </div>

        <p className="text-[11px] mt-3 px-1" style={{ color: "#9CA3AF" }}>
          *Reducing dietary calcium can actually increase stone risk. Talk to your doctor before making changes.
        </p>
      </div>
    </div>
  );
}
