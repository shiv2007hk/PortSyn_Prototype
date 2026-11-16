import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bell, Boxes, ChevronDown, LogOut, Menu, Moon, RefreshCw, Search, ShieldCheck, Ship, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAlertSummary, useAlerts, useSystemInfo } from "@/lib/hooks";
import { useClock, utcClock } from "@/lib/use-clock";
import { useRealtime } from "@/lib/realtime";
import { useAuth } from "@/lib/auth";
import { cn, fmtAgo } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { SEVERITY_STYLE } from "@/lib/status";
import { ROLE_LABELS } from "@/lib/rbac";
import { Badge, Button } from "@/components/ui/primitives";
import { DropdownContent, DropdownItem, DropdownLabel, DropdownMenu, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";

const PAGE_TITLES: Record<string, { section: string; title: string }> = {
  "/app": { section: "Command", title: "Port overview" },
  "/app/twin": { section: "Command", title: "Digital twin" },
  "/app/ships": { section: "Operations", title: "Ships & docks" },
  "/app/optimizer": { section: "Operations", title: "Resource optimizer" },
  "/app/fleet": { section: "Operations", title: "Fleet & equipment" },
  "/app/containers": { section: "Operations", title: "Container tracking" },
  "/app/warehouse": { section: "Operations", title: "Warehouse & dispatch" },
  "/app/simulations": { section: "Intelligence", title: "Simulation centre" },
  "/app/alerts": { section: "Intelligence", title: "Alerts & maintenance" },
  "/app/analytics": { section: "Intelligence", title: "Operational analytics" },
  "/app/system": { section: "Administration", title: "System configuration & roles" },
};

function GlobalSearch() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const trimmed = term.trim();

  const ships = useQuery({
    queryKey: ["global-search", "ships", trimmed],
    queryFn: () => api.ships.list({ q: trimmed, page_size: 4 }),
    enabled: trimmed.length >= 2,
  });
  const containers = useQuery({
    queryKey: ["global-search", "containers", trimmed],
    queryFn: () => api.containers.list({ q: trimmed, page_size: 4 }),
    enabled: trimmed.length >= 2,
  });

  const go = (path: string) => {
    setOpen(false);
    setTerm("");
    navigate(path);
  };

  return (
    <div ref={boxRef} className="relative hidden md:block">
      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && trimmed) go(`/app/ships?q=${encodeURIComponent(trimmed)}`);
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Search vessels or containers..."
          aria-label="Global search"
          className="h-9 w-56 rounded-xl border border-line bg-ink-800/80 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-400 transition-all focus:w-72 focus:border-marine-500 focus:bg-ink-850 focus:outline-none focus:ring-2 focus:ring-marine-500/15 shadow-sm"
        />
      </div>
      {open && trimmed.length >= 2 ? (
        <div className="absolute right-0 top-10 z-50 w-[320px] overflow-hidden rounded-panel border border-line bg-ink-850 shadow-float">
          <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
            <span className="micro-label">Search results</span>
            <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-slate-600">Demo terminal</span>
          </div>
          {ships.isLoading || containers.isLoading ? (
            <div className="px-3 py-3 text-[11px] text-slate-500">Searching…</div>
          ) : (
            <>
              {(ships.data?.items ?? []).map((ship) => (
                <button key={ship.code} type="button" onMouseDown={() => go(`/app/ships?q=${encodeURIComponent(ship.code)}`)} className="flex w-full items-center gap-2.5 border-b border-line/60 px-3 py-2 text-left hover:bg-ink-800">
                  <Ship size={13} className="text-slate-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[11px] text-slate-200">{ship.code} · {ship.name}</span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.08em] text-slate-600">{ship.status} · {ship.dock_code ?? "no berth"}</span>
                  </span>
                </button>
              ))}
              {(containers.data?.items ?? []).map((container) => (
                <button key={container.code} type="button" onMouseDown={() => go(`/app/containers?q=${encodeURIComponent(container.code)}`)} className="flex w-full items-center gap-2.5 border-b border-line/60 px-3 py-2 text-left hover:bg-ink-800">
                  <Boxes size={13} className="text-slate-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[11px] text-slate-200">{container.code}</span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.08em] text-slate-600">{container.status} · {container.location}</span>
                  </span>
                </button>
              ))}
              {!ships.data?.items.length && !containers.data?.items.length ? (
                <div className="px-3 py-4 text-center text-[11px] text-slate-500">No matching vessels or containers</div>
              ) : null}
            </>
          )}
          <button type="button" onMouseDown={() => go(`/app/ships?q=${encodeURIComponent(trimmed)}`)} className="flex w-full items-center justify-between px-3 py-2 text-[10.5px] text-slate-500 hover:bg-ink-800 hover:text-slate-300">
            Open full vessel search <span className="kbd">↵</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const now = useClock();
  const clock = utcClock(now);
  const { status } = useRealtime();
  const { user, readOnly, logout } = useAuth();
  const { data: summary } = useAlertSummary();
  const { data: alerts } = useAlerts({ status: "active", page_size: 6 });
  const { data: info } = useSystemInfo();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const page = PAGE_TITLES[location.pathname] ?? { section: "PortSync", title: "Operations" };
  const activeAlerts = summary?.active ?? 0;
  const initials = (user?.name ?? "Port Operator")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const resetDemo = async () => {
    setResetting(true);
    try {
      const result = await api.system.resetDemo();
      await queryClient.invalidateQueries();
      toast.success(result.message, { description: `Deterministic seed ${result.seed} restored.` });
      setResetOpen(false);
    } catch (error) {
      toast.error("Reset failed", { description: error instanceof Error ? error.message : "Unknown error" });
    } finally {
      setResetting(false);
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      toast.success("Signed out", { description: "Your server session was revoked." });
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const roleTitle = ROLE_LABELS[user?.role ?? ""] ?? user?.role ?? "Supervisor";

  return (
    <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-line bg-ink-850/90 px-5 backdrop-blur-md lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-400 hover:bg-ink-700 hover:text-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-sans text-[11px] font-medium tracking-wide text-slate-400">
            <span>{page.section}</span>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <span className="text-slate-500">Terminal 2</span>
          </div>
          <h1 className="truncate font-display text-[16px] font-bold tracking-tight text-slate-100">{page.title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <GlobalSearch />

        <div className="hidden items-center gap-2 rounded-xl border border-line bg-ink-800/80 px-3 py-1.5 lg:flex shadow-sm">
          <span className={cn("status-dot", status === "live" ? "bg-emerald-500 animate-pulse-dot" : status === "offline" ? "bg-red-500" : "bg-amber-500")} />
          <span className="font-sans text-[11px] font-semibold text-slate-400">
            {status === "live" ? "Live" : status === "offline" ? "Polling" : "Linking"}
          </span>
          <span className="h-3 w-px bg-line" />
          <span className="font-mono text-xs font-medium tabular-nums text-slate-200">{clock.time}</span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">UTC</span>
        </div>

        <DropdownMenu>
          <DropdownTrigger asChild>
            <button
              type="button"
              className="relative rounded-xl border border-line bg-ink-800/80 p-2.5 text-slate-400 transition-colors hover:text-slate-100 hover:border-line-strong shadow-sm"
              aria-label="Notifications"
            >
              <Bell size={16} />
              {activeAlerts > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 font-mono text-[9px] font-bold text-white shadow-sm">
                  {activeAlerts > 99 ? "99" : activeAlerts}
                </span>
              ) : null}
            </button>
          </DropdownTrigger>
          <DropdownContent className="w-[340px] p-0">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">Active alerts</span>
              <Badge className="border-red-500/25 bg-red-500/10 text-red-500 font-semibold">{activeAlerts} open</Badge>
            </div>
            <div className="max-h-[320px] overflow-y-auto scroll-thin">
              {(alerts?.items ?? []).length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-400">No active alerts</div>
              ) : (
                (alerts?.items ?? []).map((alert) => {
                  const tone = SEVERITY_STYLE[alert.severity] ?? SEVERITY_STYLE.info;
                  return (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => navigate("/app/alerts")}
                      className="flex w-full items-start gap-2.5 border-b border-line px-4 py-3 text-left transition-colors last:border-0 hover:bg-ink-700/60"
                    >
                      <span className={cn("mt-1.5 status-dot", tone.dot)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-slate-100">{alert.title}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-slate-400">{alert.entity_code ?? alert.category}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400">{fmtAgo(alert.created_at)}</span>
                    </button>
                  );
                })
              )}
            </div>
            <div className="border-t border-line p-1.5">
              <DropdownItem onSelect={() => navigate("/app/alerts")}>Open alert centre</DropdownItem>
            </div>
          </DropdownContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-xl border border-line bg-ink-800/80 p-2.5 text-slate-400 transition-colors hover:border-line-strong hover:text-slate-100 shadow-sm"
        >
          {theme === "dark" ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-600" />}
        </button>

        <DropdownMenu>
          <DropdownTrigger asChild>
            <button type="button" className="flex items-center gap-2.5 rounded-xl border border-line bg-ink-800/80 py-1.5 pl-1.5 pr-2.5 text-left transition-colors hover:border-line-strong shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marine-500/10 font-sans text-xs font-bold text-marine-600 dark:text-marine-400">
                {initials}
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-[12.5px] font-semibold text-slate-100">{user?.name ?? info?.current_user?.name ?? "Operator"}</span>
                <span className="block font-sans text-[10.5px] text-slate-400">
                  {readOnly ? "Read-only viewer" : roleTitle}
                </span>
              </span>
              <ChevronDown size={13} className="text-slate-400" />
            </button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownLabel>Signed-in session</DropdownLabel>
            <div className="px-2.5 pb-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <UserRound size={13} className="text-slate-500" />
                {user?.email ?? info?.current_user?.email ?? "—"}
              </div>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck size={12} />
                {readOnly ? "Read-only viewer · server enforced" : `${roleTitle} access · audited`}
              </div>
            </div>
            <DropdownSeparator />
            <DropdownItem onSelect={() => navigate("/app/analytics")}>Open analytics</DropdownItem>
            {user?.role === "super_admin" ? (
              <DropdownItem onSelect={() => navigate("/app/system")}>
                <ShieldCheck size={13} />
                System & role management
              </DropdownItem>
            ) : null}
            {user?.role === "super_admin" ? (
              <DropdownItem onSelect={() => setResetOpen(true)} danger>
                <RefreshCw size={13} />
                Reset demo dataset
              </DropdownItem>
            ) : null}
            <DropdownSeparator />
            <DropdownItem onSelect={() => void signOut()} danger disabled={signingOut}>
              <LogOut size={13} />
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownItem>
          </DropdownContent>
        </DropdownMenu>
      </div>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent
          size="sm"
          title="Reset the demo dataset?"
          description="This is a destructive operator action. It deletes every vessel, container, dispatch, alert and audit record, then reseeds the deterministic demo snapshot."
        >
          <div className="space-y-3 text-[12.5px] leading-relaxed text-slate-400">
            <p>
              The reset is backed by seed <span className="font-mono text-slate-200">{info?.simulation.seed ?? 20261}</span>, so
              every metric returns to the same reproducible baseline.
            </p>
            <p className="rounded border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-amber-300">
              Any allocation, dispatch or simulation you applied during this session will be lost. User accounts and sessions are
              preserved.
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={resetting} onClick={resetDemo}>
              Reset and reseed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
