import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceArea, ResponsiveContainer, CartesianGrid } from "recharts";
import { Activity, ArrowRight } from "lucide-react";

interface MetricConfig {
  key: string;
  label: string;
  unit: string;
  targetMin: number;
  targetMax: number;
}

const METRICS: MetricConfig[] = [
  { key: "citrate", label: "Citrate", unit: "mg/day", targetMin: 320, targetMax: 640 },
  { key: "oxalate", label: "Oxalate", unit: "mg/day", targetMin: 10, targetMax: 40 },
  { key: "calcium", label: "Calcium", unit: "mg/day", targetMin: 100, targetMax: 300 },
  { key: "sodium", label: "Sodium", unit: "mEq/day", targetMin: 50, targetMax: 150 },
  { key: "uric_acid", label: "Uric Acid", unit: "mg/day", targetMin: 250, targetMax: 750 },
  { key: "ph", label: "pH", unit: "", targetMin: 6.0, targetMax: 7.0 },
  { key: "volume", label: "Volume", unit: "mL/day", targetMin: 2000, targetMax: 3000 },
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
      <p className="font-semibold">{data.value}{data.unit ? ` ${data.unit}` : ""}</p>
      <p style={{ color: "#6B7280" }}>{data.formattedDate}</p>
      {data.direction && (
        <p style={{ color: data.direction === "up" ? "#059669" : "#DC2626" }}>
          {data.direction === "up" ? "+" : "-"}{Math.abs(data.change)}
        </p>
      )}
    </div>
  );
}

export default function TrendsPage() {
  const [activeMetric, setActiveMetric] = useState("citrate");
  const metricConfig = METRICS.find((m) => m.key === activeMetric)!;

  const { data: labData, isLoading } = useQuery<LabData>({
    queryKey: ["/api/labs", activeMetric],
  });

  const chartData = labData?.dataPoints.map((dp, i, arr) => {
    const prev = i > 0 ? arr[i - 1].value : null;
    const d = new Date(dp.date);
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      formattedDate: d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      value: dp.value,
      unit: labData.unit,
      outOfRange: dp.value < labData.targetMin || dp.value > labData.targetMax,
      direction: prev !== null ? (dp.value > prev ? "up" : dp.value < prev ? "down" : null) : null,
      change: prev !== null ? dp.value - prev : 0,
    };
  }) || [];

  const annotationType = labData?.annotation?.toLowerCase().includes("alert")
    ? "alert"
    : labData?.annotation?.toLowerCase().includes("caution") || labData?.annotation?.toLowerCase().includes("warning")
    ? "warning"
    : "info";

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="flex gap-2 px-4 py-4 overflow-x-auto" style={{ scrollSnapType: "x mandatory" }}>
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setActiveMetric(m.key)}
            className="shrink-0 h-9 px-3 rounded-full text-sm font-medium transition-all"
            style={{
              backgroundColor: activeMetric === m.key ? "#2563EB" : "white",
              color: activeMetric === m.key ? "white" : "#1E3A5F",
              border: activeMetric === m.key ? "none" : "1px solid #E5E7EB",
              scrollSnapAlign: "start",
            }}
            data-testid={`pill-${m.key}`}
          >
            {m.label}
          </button>
        ))}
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
          <div
            className="rounded-xl p-4"
            style={{ border: "1px solid #F3F4F6" }}
          >
            <ResponsiveContainer width="100%" height={280}>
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
