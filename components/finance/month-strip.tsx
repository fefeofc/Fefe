"use client"

import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/formatters"
import type { MonthCommitment } from "@/lib/installments"

export function MonthStrip({ months }: { months: MonthCommitment[] }) {
  const max = Math.max(...months.map((m) => m.total), 1)

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-base font-semibold text-card-foreground">Comprometido por mes</h3>
      <p className="text-xs text-muted-foreground">Soma das parcelas ativas em cada mes</p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {months.map((month) => {
          const heightPct = (month.total / max) * 100
          return (
            <div
              key={month.date.toISOString()}
              className={cn(
                "flex w-[72px] shrink-0 flex-col items-center gap-2 rounded-lg border p-2",
                month.isCurrent ? "border-warning bg-warning/10" : "border-border bg-background",
              )}
            >
              <span className="flex h-20 w-full items-end justify-center">
                <span
                  className={cn(
                    "w-6 rounded-t-md transition-all",
                    month.isCurrent ? "bg-warning" : month.total > 0 ? "bg-primary/60" : "bg-secondary",
                  )}
                  style={{ height: `${Math.max(heightPct, month.total > 0 ? 8 : 2)}%` }}
                />
              </span>
              <span
                className={cn(
                  "font-mono text-[11px] font-semibold tabular-nums",
                  month.isCurrent ? "text-warning" : "text-foreground",
                )}
              >
                {month.total > 0 ? formatCurrency(month.total).replace("R$", "").trim() : "-"}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium capitalize",
                  month.isCurrent ? "text-warning" : "text-muted-foreground",
                )}
              >
                {month.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
