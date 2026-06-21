"use client"

import { useMemo, useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { ExpenseForm } from "./expense-form"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { getCategoryColor, getCategoryIcon, expensePaymentMethods } from "@/lib/categories"
import { isInstallment, installmentValue } from "@/lib/installments"
import { Plus, Trash2, TrendingDown } from "lucide-react"
import { toast } from "sonner"

function paymentLabel(method?: string) {
  return expensePaymentMethods.find((p) => p.value === method)?.label ?? method ?? ""
}

export function ExpenseTab() {
  const { transactions, deleteTransaction } = useFinance()
  const [showForm, setShowForm] = useState(false)

  const expenses = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "expense")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions],
  )

  const total = expenses.reduce((acc, t) => acc + t.amount, 0)

  const handleDelete = (id: string) => {
    deleteTransaction(id)
    toast.success("Despesa removida")
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">Total gasto</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-destructive">
              {formatCurrency(total)}
            </span>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-destructive px-4 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
        >
          <Plus className="h-4 w-4" />
          Nova Despesa
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card">
        {expenses.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Nenhuma despesa registrada</p>
        ) : (
          <ul className="divide-y divide-border">
            {expenses.map((t) => {
              const Icon = getCategoryIcon(t.category)
              const color = getCategoryColor(t.category)
              const parcelado = isInstallment(t)
              return (
                <li key={t.id} className="flex items-center gap-3 p-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${color}22`, color }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-sm font-medium text-card-foreground">{t.description}</span>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span>{t.category}</span>
                      <span aria-hidden>&middot;</span>
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        {paymentLabel(t.paymentMethod)}
                      </span>
                      {parcelado && (
                        <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning">
                          {t.installmentsPaid ?? 0}/{t.installments}x
                        </span>
                      )}
                      <span aria-hidden>&middot;</span>
                      <span>{formatDate(t.date)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <span className="font-mono text-sm font-semibold tabular-nums text-destructive">
                      {formatCurrency(t.amount)}
                    </span>
                    {parcelado && (
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {formatCurrency(installmentValue(t))}/mes
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remover despesa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {showForm && <ExpenseForm onClose={() => setShowForm(false)} />}
    </div>
  )
}
