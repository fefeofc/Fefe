"use client"

import { useMemo, useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { categoryColors } from "@/lib/categories"
import type { TransactionType } from "@/lib/types"
import { Trash2, TrendingUp, TrendingDown, RefreshCw, Check, Circle } from "lucide-react"
import { toast } from "sonner"

interface TransactionListProps {
  type: TransactionType
}

export function TransactionList({ type }: TransactionListProps) {
  const { transactions, deleteTransaction, toggleTransactionPaid } = useFinance()
  const [filterMonth, setFilterMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  })
  const [filterCategory, setFilterCategory] = useState("all")

  const filtered = useMemo(() => {
    let result = transactions.filter((t) => t.type === type)

    if (filterMonth) {
      const [year, month] = filterMonth.split("-").map(Number)
      result = result.filter((t) => {
        const d = new Date(t.date)
        return d.getFullYear() === year && d.getMonth() === month - 1
      })
    }

    if (filterCategory !== "all") {
      result = result.filter((t) => t.category === filterCategory)
    }

    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, type, filterMonth, filterCategory])

  const categories = useMemo(() => {
    const cats = new Set(transactions.filter((t) => t.type === type).map((t) => t.category))
    return Array.from(cats).sort()
  }, [transactions, type])

  const total = filtered.reduce((acc, t) => acc + t.amount, 0)

  const handleDelete = (id: string) => {
    deleteTransaction(id)
    toast.success("Transacao removida")
  }

  const handleTogglePaid = (id: string, isPaid: boolean) => {
    toggleTransactionPaid(id)
    toast.success(isPaid ? "Marcada como pendente" : "Marcada como paga")
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">Todas categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <div className="ml-auto rounded-lg bg-secondary px-3 py-1.5">
          <span className="text-sm font-medium text-secondary-foreground">
            Total: {formatCurrency(total)}
          </span>
        </div>
      </div>

      {/* List */}
      <div className="rounded-xl border border-border bg-card">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-muted-foreground">
              Nenhuma {type === "income" ? "receita" : "despesa"} encontrada
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((t) => (
              <div key={t.id} className="flex items-center gap-3 p-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    type === "income" ? "bg-success/10" : "bg-destructive/10"
                  }`}
                >
                  {type === "income" ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-card-foreground">{t.description}</span>
                    {t.isRecurring && <RefreshCw className="h-3 w-3 text-muted-foreground" />}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: `${categoryColors[t.category] || "hsl(0,0%,60%)"}20`,
                        color: categoryColors[t.category] || "hsl(0,0%,60%)",
                      }}
                    >
                      {t.category}
                    </span>
                    <span>{formatDate(t.date)}</span>
                    {t.paymentMethod && <span className="capitalize">{t.paymentMethod}</span>}
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    type === "income" ? "text-success" : "text-destructive"
                  } ${t.isPaid ? "line-through opacity-60" : ""}`}
                >
                  {formatCurrency(t.amount)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePaid(t.id, !!t.isPaid)}
                    className={`rounded-lg p-1.5 transition-colors ${
                      t.isPaid 
                        ? "text-success hover:bg-success/10" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                    aria-label={t.isPaid ? "Marcar como pendente" : "Marcar como pago"}
                    title={t.isPaid ? "Marcar como pendente" : "Marcar como pago"}
                  >
                    {t.isPaid ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    aria-label="Remover transacao"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
