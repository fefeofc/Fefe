"use client"

import { useState, useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { formatCurrency } from "@/lib/formatters"
import { getMonthlyTransactions, sumByType } from "@/lib/calculations"
import { Plus, TrendingUp } from "lucide-react"

export default function ReceitasPage() {
  const [showForm, setShowForm] = useState(false)
  const { transactions } = useFinance()

  const monthlyIncome = useMemo(() => {
    const now = new Date()
    const current = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())
    return sumByType(current, "income")
  }, [transactions])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Receitas</h2>
          <p className="text-sm text-muted-foreground">
            Total no mes: <span className="font-semibold text-success">{formatCurrency(monthlyIncome)}</span>
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-4 text-sm font-medium text-success-foreground hover:bg-success/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Receita
        </button>
      </div>

      <TransactionList type="income" />

      {showForm && <TransactionForm type="income" onClose={() => setShowForm(false)} />}
    </div>
  )
}
