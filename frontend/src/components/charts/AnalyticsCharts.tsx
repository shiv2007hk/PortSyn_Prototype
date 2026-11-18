import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "@/lib/status";
import { fmtDay, fmtNumber } from "@/lib/format";
import { ChartShell, ChartTooltip } from "@/components/charts/ChartBits";

export function AnalyticsThroughputChart({ data }: { data: any[] }) {
  return (
    <ChartShell className="h-[280px] px-2 pb-3 pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 12, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="throughputFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.blue} stopOpacity={0.2} />
              <stop offset="100%" stopColor={CHART_COLORS.blue} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="arrivalsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.cyan} stopOpacity={0.16} />
              <stop offset="100%" stopColor={CHART_COLORS.cyan} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={fmtDay} tickLine={false} axisLine={false} dy={6} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={34} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(148,163,184,0.25)" }} />
          <Area type="monotone" dataKey="throughput" name="Throughput" stroke={CHART_COLORS.blue} strokeWidth={1.8} fill="url(#throughputFill)" />
          <Area type="monotone" dataKey="arrivals" name="Arrivals" stroke={CHART_COLORS.cyan} strokeWidth={1.6} fill="url(#arrivalsFill)" />
          <Area type="monotone" dataKey="dispatches" name="Dispatches" stroke={CHART_COLORS.violet} strokeWidth={1.3} fill="transparent" strokeDasharray="4 4" />
          <Area type="monotone" dataKey="alerts" name="Alerts" stroke={CHART_COLORS.amber} strokeWidth={1.2} fill="transparent" strokeDasharray="2 3" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function AnalyticsUtilizationChart({ data, maxUtil }: { data: any[]; maxUtil: number }) {
  return (
    <>
      <ChartShell className="h-[196px] px-2 pb-2 pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
            <YAxis type="category" dataKey="name" width={82} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />} cursor={{ fill: "rgba(148,163,184,0.06)" }} />
            <Bar dataKey="value" name="Utilisation" radius={[0, 2, 2, 0]} barSize={9}>
              {data.map((row) => (
                <Cell key={row.name} fill={row.value >= 90 ? CHART_COLORS.red : row.value >= 75 ? CHART_COLORS.amber : row.value >= 40 ? CHART_COLORS.cyan : CHART_COLORS.slate} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartShell>
      <div className="border-t border-line px-4 py-2">
        <p className="font-mono text-3xs uppercase tracking-[0.06em] text-slate-600">peak {fmtNumber(maxUtil, 1)}% · synthetic dataset</p>
      </div>
    </>
  );
}

export default function AnalyticsChartsBundle({ data, maxUtil }: { data: any; maxUtil: number }) {
  return (
    <>
      <AnalyticsThroughputChart data={data.series} />
      <AnalyticsUtilizationChart data={data.utilization} maxUtil={maxUtil} />
    </>
  );
}
