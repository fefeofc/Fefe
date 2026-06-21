"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { StatCard } from "./stat-card"
import { formatCurrency } from "@/lib/formatters"
import { getCategoryColor, getCategoryIcon, SAVINGS_CATEGORY } from "@/lib/categories"
import {
  committedInstallmentsForMonth,
  avistaExpensesForMonth,
  isInstallmentActive,
} from "@/lib/installments"
import { TrendingUp, TrendingDown, Wallet, PiggyBank, CalendarClock, Receipt, Layers } from "lucide-react"

export function OverviewTab() {
  const { transactions } = useFinance()

  const data = useMemo(() => {
    const incomes = transactions.filter((t) => t.type === "income")
    const expenses = transactions.filter((t) => t.type === "expense")

    const faturei = incomes.reduce((acc, t) => acc + t.amount, 0)
    const gastei = expenses.reduce((acc, t) => acc + t.amount, 0)
    const lucro = faturei - gastei
    const guardei = expenses
      .filter((t) => t.category === SAVINGS_CATEGORY)
      .reduce((acc, t) => acc + t.amount, 0)

    const now = new Date()
    const comprometido =
      committedInstallmentsForMonth(transactions, now) + avistaExpensesForMonth(transactions, now)

    const totalExpenseCount = expenses.length
    const activeInstallments = expenses.filter(isInstallmentActive).length

    // Gastos por categoria
    const byCategory: Record<string, number> = {}
    for (const t of expenses) {
      byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount
    }
    const categories = Object.entries(byCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    return { faturei, gastei, lucro, guardei, comprometido, totalExpenseCount, activeInstallments, categories, gasteiTotal: gastei }
  }, [transactions])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Faturei" value={data.faturei} icon={TrendingUp} tone="positive" hint="Total de receitas" />
        <StatCard label="Gastei" value={data.gastei} icon={TrendingDown} tone="negative" hint="Total de despesas" />
        <StatCard
          label="Lucro"
          value={data.lucro}
          icon={Wallet}
          tone={data.lucro >= 0 ? "positive" : "negative"}
          hint="Faturei - Gastei"
        />
        <StatCard label="Guardei" value={data.guardei} icon={PiggyBank} tone="neutral" hint="Poupanca & investimentos" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4 sm:col-span-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/15 text-warning">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">Comprometido este mes</span>
            <span className="font-mono text-lg font-semibold tabular-nums text-warning">
              {formatCurrency(data.comprometido)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground">
            <Receipt className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">Lancamentos de despesa</span>
            <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
              {data.totalExpenseCount}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground">
            <Layers className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">Parcelamentos ativos</span>
            <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
              {data.activeInstallments}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-card-foreground">Gastos por categoria</h3>
        <p className="text-xs text-muted-foreground">Distribuicao do total gasto</p>

        {data.categories.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma despesa registrada ainda</p>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {data.categories.map((cat) => {
              const Icon = getCategoryIcon(cat.name)
              const color = getCategoryColor(cat.name)
              const pct = data.gasteiTotal > 0 ? (cat.value / data.gasteiTotal) * 100 : 0
              return (
                <div key={cat.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${color}22`, color }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1 text-sm font-medium text-card-foreground">{cat.name}</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                      {formatCurrency(cat.value)}
                    </span>
                    <span className="w-12 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
