"use client"

import { SummaryCards } from "@/components/dashboard/summary-cards"
import { ExpenseChart } from "@/components/dashboard/expense-chart"
import { MonthlyComparison } from "@/components/dashboard/monthly-comparison"
import { HealthScore } from "@/components/dashboard/health-score"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { SmartAlerts } from "@/components/dashboard/smart-alerts"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Visao geral das suas financas</p>
      </div>

      <SmartAlerts />
      <SummaryCards />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonthlyComparison />
        </div>
        <HealthScore />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ExpenseChart />
        <RecentTransactions />
      </div>
    </div>
  )
}
