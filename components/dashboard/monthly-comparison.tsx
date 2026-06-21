"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { getMonthlyTransactions, sumByType } from "@/lib/calculations"
import { formatCurrency, getMonthName } from "@/lib/formatters"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts"

export function MonthlyComparison() {
  const { transactions } = useFinance()

  const data = useMemo(() => {
    const now = new Date()
    const months: { name: string; receitas: number; despesas: number }[] = []

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthly = getMonthlyTransactions(transactions, d.getFullYear(), d.getMonth())
      months.push({
        name: getMonthName(d).slice(0, 3).charAt(0).toUpperCase() + getMonthName(d).slice(1, 3),
        receitas: sumByType(monthly, "income"),
        despesas: sumByType(monthly, "expense"),
      })
    }

    return months
  }, [transactions])

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-card-foreground">Receitas vs Despesas</h3>
      <p className="text-xs text-muted-foreground">Ultimos 6 meses</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip
              formatter={(value: number, name: string) => [
                formatCurrency(value),
                name === "receitas" ? "Receitas" : "Despesas",
              ]}
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--popover-foreground)",
              }}
            />
            <Bar dataKey="receitas" fill="var(--success)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="despesas" fill="var(--destructive)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
