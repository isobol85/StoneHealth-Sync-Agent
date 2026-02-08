import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceArea, ResponsiveContainer, CartesianGrid } from "recharts";
import { Activity } from "lucide-react";

interface MetricConfig {
  key: string;
  label: string;
  unit: string;
  targetMin: number;
  targetMax: number;
  group: string;
}

const METRIC_GROUPS = [
  { id: "supersaturations", label: "Supersaturations" },
  { id: "urinary", label: "Urinary Chemistries" },
  { id: "protein", label: "Protein Markers" },
];

const METRICS: MetricConfig[] = [
  { key: "ss_caox", label: "SS CaOx", unit: "DG", targetMin: 0, targetMax: 2, group: "supersaturations" },
  { key: "ss_caphos", label: "SS CaP", unit: "DG", targetMin: 0, targetMax: 1, group: "supersaturations" },
  { key: "ss_ua", label: "SS UA", unit: "DG", targetMin: 0, targetMax: 1, group: "supersaturations" },
  { key: "citrate", label: "Citrate", unit: "mg/day", targetMin: 320, targetMax: 640, group: "urinary" },
  { key: "oxalate", label: "Oxalate", unit: "mg/day", targetMin: 10, targetMax: 40, group: "urinary" },
  { key: "calcium", label: "Calcium", unit: "mg/day", targetMin: 100, targetMax: 300, group: "urinary" },
  { key: "sodium", label: "Sodium", unit: "mEq/day", targetMin: 50, targetMax: 150, group: "urinary" },
  { key: "ph", label: "pH", unit: "", targetMin: 6.0, targetMax: 7.0, group: "urinary" },
  { key: "volume", label: "Volume", unit: "L/day", targetMin: 2.0, targetMax: 3.0, group: "urinary" },
  { key: "uun", label: "UUN", unit: "g/day", targetMin: 6, targetMax: 14, group: "protein" },
  { key: "sulfate", label: "Sulfate", unit: "mEq/day", targetMin: 15, targetMax: 30, group: "protein" },
  { key: "ammonium", label: "Ammonium", unit: "mEq/day", targetMin: 15, targetMax: 40, group: "protein" },
  { key: "phosphorus", label: "Phosphorus", unit: "mg/day", targetMin: 600, targetMax: 1100, group: "protein" },
];

interface LabDataPoint {
  date: string;
  value: number;
}

interface LabData {
  metric: string;
  unit: string;
  targetMin: number;
  targetMax: number;
  dataPoints: LabDataPoint[];
  interventions: { date: string; label: string }[];
  annotation: string;
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div
      className="rounded-md p-2 px-3 text-xs"
      style={{
        backgroundColor: "white",
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
        color: "#1F2937",
      }}
    >
      <p className="font-semibold">{data.displayValue}{data.unit ? ` ${data.unit}` : ""}</p>
      <p style={{ color: "#6B7280" }}>{data.formattedDate}</p>
      {data.direction && (
        <p style={{ color: data.direction === "up" ? "#059669" : "#DC2626" }}>
          {data.direction === "up" ? "+" : ""}{data.changeDisplay}
        </p>
      )}
    </div>
  );
}

function formatVal(value: number, metric: MetricConfig): string {
  if (metric.group === "supersaturations" || metric.key === "volume") {
    return value.toFixed(2);
  }
  if (metric.key === "ph") {
    return value.toFixed(1);
  }
  return String(Math.round(value));
}

export default function TrendsPage() {
  const [activeMetric, setActiveMetric] = useState("ss_caox");
  const metricConfig = METRICS.find((m) => m.key === activeMetric)!;

  const { data: labData, isLoading } = useQuery<LabData>({
    queryKey: ["/api/labs", activeMetric],
  });

  const chartData = labData?.dataPoints.map((dp, i, arr) => {
    const prev = i > 0 ? arr[i - 1].value : null;
    const d = new Date(dp.date);
    const value = dp.value / 100;
    const prevVal = prev !== null ? prev / 100 : null;
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      formattedDate: d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      value,
      displayValue: formatVal(value, metricConfig),
      unit: labData.unit,
      outOfRange: value < labData.targetMin || value > labData.targetMax,
      direction: prevVal !== null ? (value > prevVal ? "up" : value < prevVal ? "down" : null) : null,
      change: prevVal !== null ? value - prevVal : 0,
      changeDisplay: prevVal !== null ? (value - prevVal > 0 ? "+" : "") + formatVal(value - prevVal, metricConfig) : "",
    };
  }) || [];

  const annotationType = labData?.annotation?.toLowerCase().includes("alert")
    ? "alert"
    : labData?.annotation?.toLowerCase().includes("caution") || labData?.annotation?.toLowerCase().includes("warning")
    ? "warning"
    : "info";

  const activeGroup = metricConfig.group;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-4 pt-4 pb-1">
        {METRIC_GROUPS.map((group) => {
          const groupMetrics = METRICS.filter((m) => m.group === group.id);
          return (
            <div key={group.id} className="mb-3">
              <p
                className="text-[11px] font-bold uppercase tracking-wider mb-1.5"
                style={{ color: "#9CA3AF" }}
              >
                {group.label}
              </p>
              <div className="flex gap-1.5 flex-wrap">
                {groupMetrics.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setActiveMetric(m.key)}
                    className="h-8 px-3 rounded-full text-[13px] font-medium transition-all"
                    style={{
                      backgroundColor: activeMetric === m.key ? "#2563EB" : "white",
                      color: activeMetric === m.key ? "white" : "#1E3A5F",
                      border: activeMetric === m.key ? "none" : "1px solid #E5E7EB",
                    }}
                    data-testid={`pill-${m.key}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#2563EB", borderTopColor: "transparent" }} />
        </div>
      ) : !labData || chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 px-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#EFF6FF" }}>
            <Activity className="w-8 h-8" style={{ color: "#2563EB" }} />
          </div>
          <h3 className="text-2xl font-semibold mb-4" style={{ color: "#1F2937" }}>No lab data yet</h3>
          <p className="text-base mb-6 max-w-[280px] leading-relaxed" style={{ color: "#4B5563" }}>
            Sync your health records or text a photo of your lab results to your Stone agent to get started.
          </p>
          <a
            href="#records"
            className="inline-flex items-center justify-center h-11 px-6 rounded-md text-base font-semibold text-white transition-colors"
            style={{ backgroundColor: "#2563EB" }}
            data-testid="button-go-records"
          >
            Go to Records
          </a>
        </div>
      ) : (
        <div className="px-4 space-y-4 pb-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-base font-semibold" style={{ color: "#1F2937" }}>
              {metricConfig.label}
            </h3>
            {chartData.length > 0 && (
              <span
                className="text-sm font-bold"
                style={{
                  color: chartData[chartData.length - 1].outOfRange ? "#DC2626" : "#059669",
                }}
                data-testid="text-latest-value"
              >
                {chartData[chartData.length - 1].displayValue} {metricConfig.unit}
              </span>
            )}
          </div>

          <div
            className="rounded-xl p-4"
            style={{ border: "1px solid #F3F4F6" }}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                {labData && (
                  <ReferenceArea
                    y1={labData.targetMin}
                    y2={labData.targetMax}
                    fill="rgba(5, 150, 105, 0.12)"
                    strokeOpacity={0}
                  />
                )}
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={50}
                  label={metricConfig.unit ? {
                    value: metricConfig.unit,
                    position: "insideTopLeft",
                    offset: 0,
                    style: { fill: "#9CA3AF", fontSize: 11 },
                  } : undefined}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={(props: any) => {
                    const { cx, cy, payload } = props;
                    return (
                      <circle
                        key={`${cx}-${cy}`}
                        cx={cx}
                        cy={cy}
                        r={payload.outOfRange ? 5 : 4}
                        fill={payload.outOfRange ? "#DC2626" : "#2563EB"}
                        stroke="white"
                        strokeWidth={2}
                        style={{ cursor: "pointer" }}
                      />
                    );
                  }}
                  activeDot={{
                    r: 6,
                    stroke: "white",
                    strokeWidth: 2,
                    style: { cursor: "pointer", filter: "drop-shadow(0 0 4px rgba(37, 99, 235, 0.3))" },
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {labData?.annotation && (
            <div
              className="rounded-md p-4"
              style={{
                backgroundColor: annotationType === "alert" ? "#FEE2E2" : annotationType === "warning" ? "#FEF3C7" : "#F0F9FF",
                borderLeft: `4px solid ${annotationType === "alert" ? "#DC2626" : annotationType === "warning" ? "#D97706" : "#2563EB"}`,
                borderRadius: "0 8px 8px 0",
              }}
            >
              <p className="text-sm leading-relaxed" style={{ color: "#1F2937" }}>
                {labData.annotation}
              </p>
            </div>
          )}

          {labData?.interventions && labData.interventions.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "#6B7280" }}>
                Timeline
              </h4>
              <div className="flex gap-6 overflow-x-auto pb-2" style={{ scrollSnapType: "x mandatory" }}>
                {labData.interventions.map((iv, i) => (
                  <div key={i} className="flex flex-col items-center shrink-0" style={{ scrollSnapAlign: "start" }}>
                    <div className="w-3 h-3 rounded-full mb-2" style={{ backgroundColor: "#2563EB", border: "2px solid white" }} />
                    <p className="text-xs font-medium text-center max-w-[120px]" style={{ color: "#1F2937" }}>
                      {iv.label}
                    </p>
                    <p className="text-[11px] mt-0.5" style={{ color: "#6B7280" }}>
                      {new Date(iv.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
