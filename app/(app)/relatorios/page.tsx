"use client"

import { useMemo, useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, getMonthYear } from "@/lib/formatters"
import {
  getMonthlyTransactions,
  sumByType,
  sumByCategory,
  getTotalInvested,
  calculateHealthScore,
} from "@/lib/calculations"
import { categoryColors } from "@/lib/categories"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { Printer, ChevronLeft, ChevronRight } from "lucide-react"

export default function RelatoriosPage() {
  const { transactions, investments, emergencyFund, goals } = useFinance()
  const [selectedDate, setSelectedDate] = useState(new Date())

  const year = selectedDate.getFullYear()
  const month = selectedDate.getMonth()

  const goToPrev = () => setSelectedDate(new Date(year, month - 1, 1))
  const goToNext = () => setSelectedDate(new Date(year, month + 1, 1))

  const report = useMemo(() => {
    const monthlyTx = getMonthlyTransactions(transactions, year, month)
    const income = sumByType(monthlyTx, "income")
    const expense = sumByType(monthlyTx, "expense")
    const expenses = monthlyTx.filter((t) => t.type === "expense")
    const incomes = monthlyTx.filter((t) => t.type === "income")
    const expenseByCategory = sumByCategory(expenses)
    const incomeByCategory = sumByCategory(incomes)
    const totalInvested = getTotalInvested(investments)
    const score = calculateHealthScore(transactions, investments, emergencyFund, goals)

    const expenseChartData = Object.entries(expenseByCategory)
      .map(([name, value]) => ({ name, value, color: categoryColors[name] || "hsl(0,0%,60%)" }))
      .sort((a, b) => b.value - a.value)

    const incomeChartData = Object.entries(incomeByCategory)
      .map(([name, value]) => ({ name, value, color: categoryColors[name] || "hsl(0,0%,60%)" }))
      .sort((a, b) => b.value - a.value)

    // Daily spending for bar chart
    const dailySpending: Record<number, number> = {}
    expenses.forEach((t) => {
      const day = new Date(t.date).getDate()
      dailySpending[day] = (dailySpending[day] || 0) + t.amount
    })
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const dailyData = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      valor: dailySpending[i + 1] || 0,
    }))

    return {
      income,
      expense,
      balance: income - expense,
      totalInvested,
      reserva: emergencyFund.currentAmount,
      score,
      expenseChartData,
      incomeChartData,
      dailyData,
      txCount: monthlyTx.length,
    }
  }, [transactions, investments, emergencyFund, goals, year, month])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Relatorios</h2>
          <p className="text-sm text-muted-foreground">Resumo financeiro mensal</p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <Printer className="h-4 w-4" />
          Exportar PDF
        </button>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-4 no-print">
        <button onClick={goToPrev} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-lg font-semibold text-foreground capitalize">{getMonthYear(selectedDate)}</span>
        <button onClick={goToNext} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Receitas", value: report.income, color: "text-success" },
          { label: "Despesas", value: report.expense, color: "text-destructive" },
          { label: "Saldo", value: report.balance, color: report.balance >= 0 ? "text-success" : "text-destructive" },
          { label: "Transacoes", value: report.txCount, isCount: true },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
            <p className={`mt-1 text-xl font-bold ${card.color || "text-card-foreground"}`}>
              {card.isCount ? card.value : formatCurrency(card.value as number)}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Expense pie */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-sm font-semibold text-card-foreground">Gastos por Categoria</h3>
          {report.expenseChartData.length > 0 ? (
            <div className="mt-4 flex flex-col items-center gap-4 lg:flex-row">
              <div className="h-40 w-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={report.expenseChartData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value" stroke="none">
                      {report.expenseChartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--popover-foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                {report.expenseChartData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-xs text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="text-xs font-medium text-card-foreground">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-muted-foreground">Sem dados</p>
          )}
        </div>

        {/* Daily spending bar */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-sm font-semibold text-card-foreground">Gastos Diarios</h3>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--popover-foreground)" }} />
                <Bar dataKey="valor" fill="var(--destructive)" radius={[2, 2, 0, 0]} name="Gasto" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Health Score Summary */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-sm font-semibold text-card-foreground">Resumo de Saude Financeira</h3>
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-xs text-muted-foreground">Score</p>
            <p className="text-xl font-bold" style={{ color: report.score.color }}>{report.score.total}/1000</p>
            <p className="text-xs font-medium" style={{ color: report.score.color }}>{report.score.level}</p>
          </div>
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-xs text-muted-foreground">Investido Total</p>
            <p className="text-sm font-bold text-card-foreground">{formatCurrency(report.totalInvested)}</p>
          </div>
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-xs text-muted-foreground">Reserva</p>
            <p className="text-sm font-bold text-card-foreground">{formatCurrency(report.reserva)}</p>
          </div>
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-xs text-muted-foreground">Taxa de Poupanca</p>
            <p className="text-sm font-bold text-card-foreground">
              {report.income > 0 ? `${(((report.income - report.expense) / report.income) * 100).toFixed(1)}%` : "0%"}
            </p>
          </div>
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-xs text-muted-foreground">Metas Ativas</p>
            <p className="text-sm font-bold text-card-foreground">{goals.length}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
