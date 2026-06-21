"use client"

import { useMemo, useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { IncomeForm } from "./income-form"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { getCategoryColor, getCategoryIcon } from "@/lib/categories"
import { Plus, Trash2, TrendingUp } from "lucide-react"
import { toast } from "sonner"

export function IncomeTab() {
  const { transactions, deleteTransaction } = useFinance()
  const [showForm, setShowForm] = useState(false)

  const incomes = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "income")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions],
  )

  const total = incomes.reduce((acc, t) => acc + t.amount, 0)

  const handleDelete = (id: string) => {
    deleteTransaction(id)
    toast.success("Receita removida")
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/5 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/15 text-success">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">Total faturado</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-success">{formatCurrency(total)}</span>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-4 text-sm font-medium text-success-foreground transition-colors hover:bg-success/90"
        >
          <Plus className="h-4 w-4" />
          Nova Receita
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card">
        {incomes.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Nenhuma receita registrada</p>
        ) : (
          <ul className="divide-y divide-border">
            {incomes.map((t) => {
              const Icon = getCategoryIcon(t.category)
              const color = getCategoryColor(t.category)
              return (
                <li key={t.id} className="flex items-center gap-3 p-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${color}22`, color }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-card-foreground">{t.description}</span>
                    <span className="text-xs text-muted-foreground">
                      {t.category} &middot; {formatDate(t.date)}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-success">
                    {formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remover receita"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {showForm && <IncomeForm onClose={() => setShowForm(false)} />}
    </div>
  )
}
