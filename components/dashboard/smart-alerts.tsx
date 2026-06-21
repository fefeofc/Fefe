"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { getMonthlyTransactions, sumByType, sumByCategory } from "@/lib/calculations"
import { formatCurrency } from "@/lib/formatters"
import { categoryColors } from "@/lib/categories"
import { AlertTriangle, TrendingDown } from "lucide-react"

export function SmartAlerts() {
  const { transactions, categoryLimits, emergencyFund, goals } = useFinance()

  const alerts = useMemo(() => {
    const now = new Date()
    const currentMonth = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())
    const expenses = currentMonth.filter((t) => t.type === "expense")
    const byCategory = sumByCategory(expenses)
    const result: { type: "warning" | "danger" | "info"; title: string; message: string }[] = []

    // Category limit alerts
    categoryLimits.forEach((cl) => {
      const spent = byCategory[cl.category] || 0
      if (spent > cl.limit) {
        result.push({
          type: "danger",
          title: `Limite ultrapassado: ${cl.category}`,
          message: `Voce gastou ${formatCurrency(spent)} de ${formatCurrency(cl.limit)} neste mes.`,
        })
      } else if (spent > cl.limit * 0.8) {
        result.push({
          type: "warning",
          title: `Atencao: ${cl.category}`,
          message: `Voce ja gastou ${formatCurrency(spent)} de ${formatCurrency(cl.limit)} (${((spent / cl.limit) * 100).toFixed(0)}%).`,
        })
      }
    })

    // Income vs Expense alert
    const income = sumByType(currentMonth, "income")
    const expense = sumByType(currentMonth, "expense")
    if (expense > income && income > 0) {
      result.push({
        type: "danger",
        title: "Gastos maiores que receitas",
        message: `Voce gastou ${formatCurrency(expense - income)} a mais do que recebeu neste mes.`,
      })
    }

    // Goals behind schedule
    goals.forEach((g) => {
      const deadline = new Date(g.deadline)
      const monthsLeft = (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth())
      if (monthsLeft > 0 && monthsLeft <= 3 && g.currentAmount < g.targetAmount * 0.5) {
        result.push({
          type: "warning",
          title: `Meta atrasada: ${g.name}`,
          message: `Faltam ${monthsLeft} meses e voce atingiu apenas ${((g.currentAmount / g.targetAmount) * 100).toFixed(0)}% da meta.`,
        })
      }
    })

    return result.slice(0, 3)
  }, [transactions, categoryLimits, emergencyFund, goals])

  if (alerts.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      {alerts.map((alert, i) => (
        <div
          key={i}
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            alert.type === "danger"
              ? "border-destructive/30 bg-destructive/5"
              : "border-warning/30 bg-warning/5"
          }`}
        >
          {alert.type === "danger" ? (
            <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          )}
          <div>
            <p
              className={`text-sm font-semibold ${
                alert.type === "danger" ? "text-destructive" : "text-warning"
              }`}
            >
              {alert.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
