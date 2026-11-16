import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cn } from "@/lib/format";

export const Tabs = TabsPrimitive.Root;

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <TabsPrimitive.List
      className={cn("inline-flex items-center gap-1 rounded-xl bg-ink-800/80 p-1 border border-line shadow-sm", className)}
    >
      {children}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({ value, children, count }: { value: string; children: ReactNode; count?: number }) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className="flex items-center gap-2 rounded-lg px-3.5 py-1.5 font-sans text-xs font-semibold tracking-normal text-slate-400 transition-all hover:text-slate-100 data-[state=active]:bg-ink-850 data-[state=active]:text-marine-600 dark:data-[state=active]:text-marine-400 data-[state=active]:shadow-sm"
    >
      {children}
      {count !== undefined ? (
        <span className="rounded-md bg-ink-700/60 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-400">{count}</span>
      ) : null}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  return (
    <TabsPrimitive.Content value={value} className={cn("mt-4 focus:outline-none", className)}>
      {children}
    </TabsPrimitive.Content>
  );
}
