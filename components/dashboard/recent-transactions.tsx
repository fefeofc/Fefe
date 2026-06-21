"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { TrendingUp, TrendingDown } from "lucide-react"

export function RecentTransactions() {
  const { transactions } = useFinance()

  const recent = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 7),
    [transactions]
  )

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-card-foreground">Transacoes Recentes</h3>
      <div className="mt-4 flex flex-col gap-3">
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhuma transacao registrada
          </p>
        ) : (
          recent.map((t) => (
            <div key={t.id} className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  t.type === "income" ? "bg-success/10" : "bg-destructive/10"
                }`}
              >
                {t.type === "income" ? (
                  <TrendingUp className="h-4 w-4 text-success" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-destructive" />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium text-card-foreground">{t.description}</span>
                <span className="text-xs text-muted-foreground">
                  {t.category} - {formatDate(t.date)}
                </span>
              </div>
              <span
                className={`text-sm font-semibold ${
                  t.type === "income" ? "text-success" : "text-destructive"
                }`}
              >
                {t.type === "income" ? "+" : "-"}
                {formatCurrency(t.amount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
