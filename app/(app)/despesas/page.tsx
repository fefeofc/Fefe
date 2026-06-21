"use client"

import { useState, useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { formatCurrency } from "@/lib/formatters"
import { getMonthlyTransactions, sumByType } from "@/lib/calculations"
import { Plus } from "lucide-react"

export default function DespesasPage() {
  const [showForm, setShowForm] = useState(false)
  const { transactions } = useFinance()

  const monthlyExpense = useMemo(() => {
    const now = new Date()
    const current = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())
    return sumByType(current, "expense")
  }, [transactions])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Despesas</h2>
          <p className="text-sm text-muted-foreground">
            Total no mes: <span className="font-semibold text-destructive">{formatCurrency(monthlyExpense)}</span>
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Despesa
        </button>
      </div>

      <TransactionList type="expense" />

      {showForm && <TransactionForm type="expense" onClose={() => setShowForm(false)} />}
    </div>
  )
}
