"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { getMonthlyTransactions, sumByCategory } from "@/lib/calculations"
import { formatCurrency } from "@/lib/formatters"
import { categoryColors } from "@/lib/categories"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"

export function ExpenseChart() {
  const { transactions } = useFinance()

  const data = useMemo(() => {
    const now = new Date()
    const currentMonth = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())
    const expenses = currentMonth.filter((t) => t.type === "expense")
    const byCategory = sumByCategory(expenses)

    return Object.entries(byCategory)
      .map(([name, value]) => ({
        name,
        value,
        color: categoryColors[name] || "hsl(0, 0%, 60%)",
      }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  if (data.length === 0) {
    return (
      <div className="flex flex-col rounded-xl border border-border bg-card p-6">
        <h3 className="text-sm font-semibold text-card-foreground">Distribuicao de Gastos</h3>
        <div className="flex flex-1 items-center justify-center py-12 text-sm text-muted-foreground">
          Nenhuma despesa neste mes
        </div>
      </div>
    )
  }

  const total = data.reduce((acc, d) => acc + d.value, 0)

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-card-foreground">Distribuicao de Gastos</h3>
      <div className="mt-4 flex flex-col items-center gap-4 lg:flex-row">
        <div className="h-48 w-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--popover-foreground)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {data.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-muted-foreground">{d.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium text-card-foreground">{formatCurrency(d.value)}</span>
                <span className="text-xs text-muted-foreground">
                  {((d.value / total) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
