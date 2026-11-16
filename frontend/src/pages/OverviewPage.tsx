import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Anchor,
  ArrowUpRight,
  Boxes,
  ChevronRight,
  Container as ContainerIcon,
  Gauge,
  Layers,
  Settings2,
  Ship,
  Truck,
  UserRound,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDashboard, queryClient, keys } from "@/lib/hooks";
import { cn, fmtAgo, fmtDay, fmtNumber, fmtTime } from "@/lib/format";
import { CHART_COLORS, DOCK_STATUS_STYLE, SEVERITY_STYLE, SHIP_STATUS_STYLE } from "@/lib/status";
import { Badge, Button, EmptyState, InlineNote, Panel, PanelHeader, Skeleton } from "@/components/ui/primitives";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { KpiTile, PageIntro, ScoreRing } from "@/components/common/Bits";
import { ChartLegend, ChartTooltip } from "@/components/charts/ChartBits";
import type { HealthComponent } from "@/lib/types";

const KPI_ICONS: Record<string, ReactNode> = {
  ships_total: <Ship size={14} />,
  ships_arriving: <Anchor size={14} />,
  ships_active: <Activity size={14} />,
  available_docks: <Anchor size={14} />,
  dock_occupancy: <Gauge size={14} />,
  active_cranes: <Layers size={14} />,
  available_trucks: <Truck size={14} />,
  available_drivers: <UserRound size={14} />,
  containers_in_queue: <Boxes size={14} />,
  warehouse_occupancy: <WarehouseIcon size={14} />,
};

const KPI_TONES: Record<string, "default" | "cyan" | "amber" | "red" | "green"> = {
  dock_occupancy: "cyan",
  containers_in_queue: "amber",
  warehouse_occupancy: "red",
  available_docks: "green",
};

function HealthWeightsDialog({
  open,
  onOpenChange,
  components,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  components: HealthComponent[];
}) {
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(components.map((component) => [component.key, Math.round(component.weight * 100)])),
  );

  const total = Object.values(values).reduce((sum, value) => sum + value, 0);

  const mutation = useMutation({
    mutationFn: () => api.system.updateHealthWeights(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value / 100]))),
    onSuccess: (result) => {
      toast.success("Health formula updated", { description: result.note });
      queryClient.invalidateQueries({ queryKey: keys.dashboard });
      queryClient.invalidateQueries({ queryKey: keys.analytics(7, "day") });
      queryClient.invalidateQueries({ queryKey: keys.settings });
      onOpenChange(false);
    },
    onError: (error) => toast.error("Could not update weights", { description: error.message }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="sm"
        title="Port health formula"
        description="Every component is scored 0–100. Weights are normalised to sum to 100% before the backend persists them."
      >
        <div className="space-y-3">
          {components.map((component) => (
            <div key={component.key}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[12px] text-slate-300">{component.label}</span>
                <span className="font-mono text-2xs tabular-nums text-slate-400">{values[component.key] ?? 0}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={1}
                value={values[component.key] ?? 0}
                onChange={(event) => setValues((current) => ({ ...current, [component.key]: Number(event.target.value) }))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-ink-600 accent-cyan-400"
              />
              <div className="mt-1 flex items-center justify-between font-mono text-3xs uppercase tracking-[0.08em] text-slate-600">
                <span>Score {component.value}/100</span>
                <span>Contributes {component.contribution.toFixed(1)} pts</span>
              </div>
            </div>
          ))}
        </div>
        <InlineNote tone={Math.abs(total - 100) > 2 ? "warning" : "info"}>
          Raw total {total}% — the backend normalises the weights and recalibrates the score immediately.
        </InlineNote>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="primary" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Save formula
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function OverviewPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard();
  const [weightsOpen, setWeightsOpen] = useState(false);

  const chartData = useMemo(() => data?.charts.arrivals_7d ?? [], [data]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton key={index} className="h-[92px]" />
          ))}
        </div>
        <div className="grid gap-3 xl:grid-cols-12">
          <Skeleton className="h-[360px] xl:col-span-8" />
          <Skeleton className="h-[360px] xl:col-span-4" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <PageIntro
          eyebrow="Command centre"
          title="Terminal overview"
          description="The operations API did not answer. PortSync falls back to polling, but this view needs a first successful load."
        />
        <InlineNote tone="critical">
          {error instanceof Error ? error.message : "Unknown API error"} — ensure the backend is running on port 8010.
        </InlineNote>
        <Button variant="primary" onClick={() => refetch()}>
          Retry connection
        </Button>
      </div>
    );
  }

  const health = data.health;
  const utilization = data.charts.utilization;
  const pendingDispatches = data.charts.pending_dispatches;
  const warehouses = data.charts.warehouses;

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Command centre · Live terminal"
        title="Operational Overview"
        description="Comprehensive terminal telemetry connecting vessel arrivals, berth assignments, crane allocations, container flows, yard capacity, and active dispatches."
        meta={
          <>
            <Badge className="border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-semibold">Simulator Active</Badge>
            <span className="font-sans text-xs text-slate-400">
              Snapshot {fmtTime(data.generated_at, true)} UTC
            </span>
            <span className="font-sans text-xs font-medium text-slate-400">·</span>
            <span className="font-sans text-xs font-semibold text-slate-100">Terminal Health {health.score}/100</span>
          </>
        }
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => refetch()}>
              Refresh
            </Button>
            <Link to="/app/twin">
              <Button variant="secondary" size="sm">
                <Anchor size={14} /> Digital twin
              </Button>
            </Link>
            <Link to="/app/optimizer">
              <Button variant="primary" size="sm">
                <Gauge size={14} /> Allocate resources
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-5">
        {data.kpis.map((kpi) => (
          <KpiTile
            key={kpi.key}
            label={kpi.label}
            value={fmtNumber(kpi.value)}
            unit={kpi.unit}
            hint={kpi.hint}
            icon={KPI_ICONS[kpi.key]}
            tone={KPI_TONES[kpi.key]}
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <div className="grid gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-5">
              <PanelHeader
                title="Port health index"
                description="Weighted composite of berth turnaround, resource availability, backlog, and dispatch SLA."
                icon={<Gauge size={16} />}
                action={
                  <Button variant="ghost" size="icon" onClick={() => setWeightsOpen(true)} aria-label="Configure health weights">
                    <Settings2 size={15} />
                  </Button>
                }
              />
              <div className="flex flex-col items-center gap-5 p-5 sm:flex-row lg:flex-col">
                <ScoreRing score={health.score} grade={health.grade} />
                <div className="w-full min-w-0 flex-1 space-y-3">
                  {health.components.map((component) => (
                    <div key={component.key}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 font-medium text-slate-300">{component.label}</span>
                        <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-slate-400">
                          {component.value.toFixed(1)}
                          <span className="ml-1 text-slate-400">({(component.weight * 100).toFixed(0)}%)</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-800">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            component.value >= 80 ? "bg-emerald-500" : component.value >= 60 ? "bg-cyan-500" : component.value >= 45 ? "bg-amber-500" : "bg-red-500",
                          )}
                          style={{ width: `${Math.max(2, Math.min(100, component.value))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="pt-1 font-sans text-[11px] text-slate-400">
                    Weighted calculation · Fully configurable
                  </div>
                </div>
              </div>
            </Panel>

            <Panel className="lg:col-span-7 flex flex-col">
              <PanelHeader
                title="Weekly Throughput & Arrivals"
                description="Seven-day operational pulse from the terminal event ledger."
                icon={<Activity size={16} />}
                action={<ChartLegend items={[{ label: "Arrivals", color: CHART_COLORS.cyan }, { label: "Throughput", color: CHART_COLORS.blue }, { label: "Dispatches", color: CHART_COLORS.violet }]} />}
              />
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
            </Panel>
          </div>

          <Panel>
            <PanelHeader
              title="Recent Operational Activity"
              description="Live ledger of vessel, resource, container and dispatch events."
              icon={<Activity size={16} />}
              action={
                <Link to="/app/analytics" className="flex items-center gap-1 font-sans text-xs font-semibold text-marine-500 hover:text-marine-600 dark:text-marine-400">
                  Full history <ChevronRight size={13} />
                </Link>
              }
            />
            <div className="divide-y divide-line">
              {data.activity.map((event) => {
                const tone = SEVERITY_STYLE[event.severity] ?? SEVERITY_STYLE.info;
                return (
                  <div key={event.id} className="flex items-start gap-3.5 px-5 py-3 transition-colors hover:bg-ink-700/40">
                    <span className="mt-1 flex w-16 shrink-0 items-center gap-2">
                      <span className={cn("status-dot", tone.dot)} />
                      <span className="font-mono text-xs tabular-nums text-slate-400">{fmtTime(event.ts)}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-slate-100">{event.title}</span>
                        {event.entity_code ? (
                          <span className="shrink-0 rounded-md border border-line bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                            {event.entity_code}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-400">{event.message}</p>
                    </div>
                    <span className="shrink-0 font-sans text-xs text-slate-400">{fmtAgo(event.ts)}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="space-y-5 xl:col-span-4">
          <Panel>
            <PanelHeader title="Resource Utilisation" description="Cranes · trucks · drivers · berths · storage." icon={<Gauge size={16} />} />
            <div className="space-y-3.5 p-5">
              {utilization.map((row) => (
                <div key={row.name}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-300">{row.name}</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-100">{row.value.toFixed(1)}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-800">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        row.value >= 90 ? "bg-red-500" : row.value >= 75 ? "bg-amber-500" : "bg-marine-500",
                      )}
                      style={{ width: `${Math.max(2, row.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Berth board"
              description="Active berths and assigned vessels."
              icon={<Anchor size={16} />}
              action={
                <Link to="/app/ships" className="font-sans text-xs font-semibold text-marine-500 hover:text-marine-600 dark:text-marine-400">
                  Manage berths
                </Link>
              }
            />
            <div className="divide-y divide-line">
              {data.charts.dock_status.map((dock) => (
                <div key={dock.code} className="flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-ink-700/40">
                  <span className="flex h-8 w-10 items-center justify-center rounded-lg border border-line bg-ink-800 font-mono text-xs font-bold text-slate-100">
                    {dock.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-slate-100">{dock.name}</div>
                    <div className="truncate font-sans text-xs text-slate-400">
                      {dock.ship ? `${dock.ship.code} · ${dock.ship.name}` : "Berth available · no vessel"}
                    </div>
                  </div>
                  <Badge className={cn("capitalize font-medium", DOCK_STATUS_STYLE[dock.status])}>{dock.status}</Badge>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Pending dispatch" description="Outbound moves awaiting gate clearance." icon={<Truck size={16} />} />
            {pendingDispatches.length === 0 ? (
              <EmptyState title="No open dispatches" description="Every outbound manifest has cleared the gate." />
            ) : (
              <div className="divide-y divide-line">
                {pendingDispatches.map((dispatch) => (
                  <div key={dispatch.code} className="flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-ink-700/40">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-ink-800 text-slate-400">
                      <Truck size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[13px] text-slate-100">
                        <span className="font-mono text-xs font-bold text-slate-300">{dispatch.code}</span>
                        <span className="text-slate-400">·</span>
                        <span className="truncate font-medium">{dispatch.destination}</span>
                      </div>
                      <div className="font-sans text-xs text-slate-400">
                        {dispatch.mode} · {dispatch.container_count} box{dispatch.container_count === 1 ? "" : "es"} · {fmtTime(dispatch.scheduled_departure)}
                      </div>
                    </div>
                    <Badge className={cn("capitalize font-medium", SEVERITY_STYLE.info.bg, SEVERITY_STYLE.info.border, SEVERITY_STYLE.info.text)}>
                      {dispatch.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t border-line px-5 py-2.5 bg-ink-900/30">
              <Link to="/app/warehouse" className="flex items-center justify-between font-sans text-xs font-semibold text-marine-500 hover:text-marine-600 dark:text-marine-400">
                <span>View all warehouse & dispatch</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Storage occupancy" description="Legacy stock plus tracked receipts." icon={<WarehouseIcon size={16} />} />
            <div className="space-y-4 p-5">
              {warehouses.map((warehouse) => (
                <div key={warehouse.code}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-2 text-slate-200">
                      <ContainerIcon size={14} className="text-slate-400" />
                      <span className="font-semibold text-slate-100">{warehouse.code}</span> · {warehouse.zone}
                    </span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {warehouse.occupancy}/{warehouse.capacity_teu}
                      <span className={cn("ml-2 font-bold", warehouse.above_threshold ? "text-amber-500" : "text-emerald-500")}>({warehouse.utilization}%)</span>
                    </span>
                  </div>
                  <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-ink-800">
                    <div
                      className={cn("h-full rounded-full transition-all duration-300", warehouse.utilization >= 95 ? "bg-red-500" : warehouse.above_threshold ? "bg-amber-500" : "bg-emerald-500")}
                      style={{ width: `${warehouse.utilization}%` }}
                    />
                    <span className="absolute inset-y-0 w-px bg-slate-400" style={{ left: `${warehouse.threshold}%` }} />
                  </div>
                  <div className="mt-1 font-mono text-3xs uppercase tracking-[0.06em] text-slate-600">
                    {warehouse.available} TEU free · alert at {warehouse.threshold}%
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Vessel mix" description="Current port state by vessel status." icon={<Ship size={15} />} />
            <div className="flex flex-wrap gap-1.5 px-4 py-3.5">
              {Object.entries(data.charts.ships_by_status).map(([status, count]) => (
                <Badge key={status} className={cn("normal-case tracking-[0.04em]", SHIP_STATUS_STYLE[status])}>
                  {status} · {count}
                </Badge>
              ))}
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <p className="text-[10.5px] leading-relaxed text-slate-600">{data.data_note}</p>
            </div>
          </Panel>
        </div>
      </div>

      <HealthWeightsDialog open={weightsOpen} onOpenChange={setWeightsOpen} components={health.components} />
    </div>
  );
}
