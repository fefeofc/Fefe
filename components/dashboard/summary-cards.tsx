"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency } from "@/lib/formatters"
import {
  getMonthlyTransactions,
  sumByType,
  getTotalInvested,
} from "@/lib/calculations"
import { TrendingUp, TrendingDown, Wallet, Shield, Scale } from "lucide-react"

export function SummaryCards() {
  const { transactions, investments, emergencyFund } = useFinance()

  const data = useMemo(() => {
    const now = new Date()
    const currentMonth = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())
    const prevMonth = now.getMonth() === 0
      ? getMonthlyTransactions(transactions, now.getFullYear() - 1, 11)
      : getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth() - 1)

    const income = sumByType(currentMonth, "income")
    const expense = sumByType(currentMonth, "expense")
    const prevIncome = sumByType(prevMonth, "income")
    const prevExpense = sumByType(prevMonth, "expense")
    const totalInvested = getTotalInvested(investments)

    return {
      balance: income - expense,
      income,
      expense,
      totalInvested,
      emergencyFund: emergencyFund.currentAmount,
      incomeChange: prevIncome > 0 ? ((income - prevIncome) / prevIncome) * 100 : 0,
      expenseChange: prevExpense > 0 ? ((expense - prevExpense) / prevExpense) * 100 : 0,
    }
  }, [transactions, investments, emergencyFund])

  const cards = [
    {
      label: "Saldo do Mes",
      value: data.balance,
      icon: Scale,
      color: data.balance >= 0 ? "text-success" : "text-destructive",
      bgColor: data.balance >= 0 ? "bg-success/10" : "bg-destructive/10",
    },
    {
      label: "Entradas",
      value: data.income,
      icon: TrendingUp,
      change: data.incomeChange,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Saidas",
      value: data.expense,
      icon: TrendingDown,
      change: data.expenseChange,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      label: "Investido",
      value: data.totalInvested,
      icon: Wallet,
      color: "text-info",
      bgColor: "bg-info/10",
    },
    {
      label: "Reserva",
      value: data.emergencyFund,
      icon: Shield,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex flex-col rounded-xl border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{card.label}</span>
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </div>
          <span className={`mt-2 text-xl font-bold text-card-foreground lg:text-2xl`}>
            {formatCurrency(card.value)}
          </span>
          {card.change !== undefined && (
            <span
              className={`mt-1 text-xs font-medium ${card.change >= 0 ? "text-success" : "text-destructive"}`}
            >
              {card.change >= 0 ? "+" : ""}
              {card.change.toFixed(1)}% vs mes anterior
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
