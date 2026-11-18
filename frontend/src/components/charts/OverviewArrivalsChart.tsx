import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "@/lib/status";
import { fmtDay } from "@/lib/format";
import { ChartTooltip } from "@/components/charts/ChartBits";

export default function OverviewArrivalsChart({ chartData }: { chartData: any[] }) {
  return (
    <div className="min-h-[230px] flex-1 px-3 pb-4 pt-5">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 6, right: 14, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="arrivalsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.cyan} stopOpacity={0.25} />
              <stop offset="100%" stopColor={CHART_COLORS.cyan} stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="throughputFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.blue} stopOpacity={0.2} />
              <stop offset="100%" stopColor={CHART_COLORS.blue} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={fmtDay} tickLine={false} axisLine={false} dy={8} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-400" />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={34} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-400" />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(148,163,184,0.3)" }} />
          <Area type="monotone" dataKey="arrivals" name="Arrivals" stroke={CHART_COLORS.cyan} strokeWidth={2} fill="url(#arrivalsFill)" />
          <Area type="monotone" dataKey="throughput" name="Throughput" stroke={CHART_COLORS.blue} strokeWidth={2} fill="url(#throughputFill)" />
          <Area type="monotone" dataKey="dispatches" name="Dispatches" stroke={CHART_COLORS.violet} strokeWidth={1.8} fill="transparent" strokeDasharray="4 4" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
