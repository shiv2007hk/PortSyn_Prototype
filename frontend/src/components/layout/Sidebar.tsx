import { useMemo } from "react";
import { NavLink } from "react-router-dom";
import {
  Activity,
  BarChart3,
  BellRing,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  FlaskConical,
  LayoutDashboard,
  Map,
  Radio,
  ShieldCheck,
  Ship,
  Sparkles,
  Truck,
  Warehouse,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/format";
import { useRealtime } from "@/lib/realtime";
import { useAlertSummary, useSystemInfo } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { hasRouteAccess } from "@/lib/rbac";
import { LogoMark } from "./Logo";

const GROUPS = [
  {
    label: "Command",
    items: [
      { to: "/app", end: true, label: "Overview", icon: LayoutDashboard },
      { to: "/app/twin", label: "Digital Twin", icon: Map },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/app/ships", label: "Ships & Docks", icon: Ship },
      { to: "/app/optimizer", label: "Resource Optimizer", icon: Sparkles },
      { to: "/app/fleet", label: "Fleet & Equipment", icon: Truck },
      { to: "/app/containers", label: "Container Tracking", icon: Boxes },
      { to: "/app/warehouse", label: "Warehouse & Dispatch", icon: Warehouse },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { to: "/app/simulations", label: "Simulation Centre", icon: FlaskConical },
      { to: "/app/alerts", label: "Alerts & Maintenance", icon: BellRing },
      { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Administration",
    items: [
      { to: "/app/system", label: "System & Roles", icon: ShieldCheck },
    ],
  },
];

function ConnectionChip({ collapsed }: { collapsed: boolean }) {
  const { status } = useRealtime();
  const config = {
    live: { label: "Live operations", dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", Icon: Wifi },
    connecting: { label: "Connecting", dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400", Icon: Radio },
    offline: { label: "Polling fallback", dot: "bg-red-500", text: "text-red-600 dark:text-red-400", Icon: WifiOff },
  }[status];

  if (collapsed) {
    return (
      <div className="flex justify-center py-1" title={config.label}>
        <span className={cn("status-dot", config.dot, status === "live" && "animate-pulse-dot")} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-line bg-ink-800/80 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className={cn("status-dot", config.dot, status === "live" && "animate-pulse-dot")} />
        <span className={cn("font-sans text-[11px] font-semibold tracking-wide", config.text)}>{config.label}</span>
      </div>
      <config.Icon size={13} className="text-slate-400" />
    </div>
  );
}

export function Sidebar({
  open,
  collapsed,
  onClose,
  onToggleCollapse,
}: {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}) {
  const { user } = useAuth();
  const { data: summary } = useAlertSummary();
  const { data: info } = useSystemInfo();
  const activeAlerts = summary?.active ?? 0;

  const permittedGroups = useMemo(() => {
    return GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => hasRouteAccess(user?.role, item.to)),
    })).filter((group) => group.items.length > 0);
  }, [user?.role]);

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-30 bg-ink-950/70 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden="true" />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-line bg-ink-850 transition-all duration-200 shadow-sm",
          collapsed ? "w-[76px]" : "w-[260px]",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className={cn("flex h-[64px] items-center border-b border-line", collapsed ? "justify-center px-2" : "justify-between px-5")}>
          <NavLink to="/app" className="flex items-center gap-3" onClick={onClose}>
            <LogoMark size={collapsed ? 28 : 32} />
            {!collapsed ? (
              <div className="flex flex-col">
                <span className="font-display text-[15px] font-bold tracking-[0.12em] text-slate-100">PORTSYNC</span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Terminal OS</span>
              </div>
            ) : null}
          </NavLink>
          {!collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-ink-700 hover:text-slate-100 lg:inline-flex"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft size={16} />
            </button>
          ) : null}
        </div>

        {!collapsed ? (
          <div className="border-b border-line px-5 py-3.5 bg-ink-900/40">
            <div className="flex items-center justify-between">
              <span className="micro-label text-slate-400">Current terminal</span>
              <span className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-cyan-600 dark:text-cyan-400">
                Simulated
              </span>
            </div>
            <div className="mt-1 font-display text-[13.5px] font-semibold text-slate-100">Mumbai Port · Terminal 2</div>
            <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span>INBOM-T2</span>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <span>UTC</span>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <span>Seed {info?.simulation.seed ?? "20261"}</span>
            </div>
          </div>
        ) : (
          <div className="border-b border-line py-2" aria-hidden="true" />
        )}

        <nav className={cn("flex-1 overflow-y-auto scroll-thin py-4", collapsed ? "px-2" : "px-3.5")}>
          {permittedGroups.map((group) => (
            <div key={group.label} className={collapsed ? "mb-3" : "mb-5"}>
              {!collapsed ? (
                <div className="mb-2 px-3 font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</div>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-line" />
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        "sidebar-link",
                        collapsed && "justify-center px-0 py-2.5",
                        isActive
                          ? "bg-marine-500/10 font-semibold text-marine-600 dark:text-marine-300 shadow-sm before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-marine-500"
                          : "text-slate-400 hover:text-slate-100",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon size={16} className={cn("shrink-0 transition-colors", isActive ? "text-marine-500" : "text-slate-400")} />
                        {!collapsed ? <span className="flex-1 truncate">{item.label}</span> : null}
                        {!collapsed && item.to === "/app/alerts" && activeAlerts > 0 ? (
                          <span className="rounded-md bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-red-500">{activeAlerts}</span>
                        ) : null}
                        {collapsed && item.to === "/app/alerts" && activeAlerts > 0 ? (
                          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className={cn("space-y-2 border-t border-line", collapsed ? "px-2 py-3" : "px-3 py-3")}>
          <ConnectionChip collapsed={collapsed} />
          {!collapsed ? (
            <div className="flex items-center gap-2 px-1 font-mono text-3xs uppercase tracking-[0.1em] text-slate-600">
              <Activity size={11} />
              <span>Tick {info?.simulation.tick ?? 0}</span>
              <span className="text-slate-700">·</span>
              <span>{info?.simulation.tick_seconds ?? 4}s</span>
              <span className="text-slate-700">·</span>
              <span>v{info?.version ?? "1.0.0"}</span>
            </div>
          ) : (
            <div className="text-center font-mono text-[8px] uppercase tracking-[0.08em] text-slate-600" title={`Tick ${info?.simulation.tick ?? 0}`}>
              {info?.simulation.tick ?? 0}
            </div>
          )}
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="mx-auto hidden rounded-md p-1.5 text-slate-500 transition-colors hover:bg-ink-800 hover:text-slate-200 lg:flex"
              aria-label="Expand sidebar"
            >
              <ChevronsRight size={15} />
            </button>
          ) : null}
        </div>
      </aside>
    </>
  );
}
