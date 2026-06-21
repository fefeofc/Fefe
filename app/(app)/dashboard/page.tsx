"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { OverviewTab } from "@/components/finance/overview-tab"
import { IncomeTab } from "@/components/finance/income-tab"
import { ExpenseTab } from "@/components/finance/expense-tab"
import { InstallmentsTab } from "@/components/finance/installments-tab"
import { LayoutDashboard, TrendingUp, TrendingDown, CreditCard } from "lucide-react"

type TabKey = "visao-geral" | "receitas" | "despesas" | "parcelamentos"

const tabs: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "visao-geral", label: "Visao Geral", icon: LayoutDashboard },
  { key: "receitas", label: "Receitas", icon: TrendingUp },
  { key: "despesas", label: "Despesas", icon: TrendingDown },
  { key: "parcelamentos", label: "Parcelamentos", icon: CreditCard },
]

export default function DashboardPage() {
  const [active, setActive] = useState<TabKey>("visao-geral")

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Tab nav */}
      <nav className="sticky top-0 z-10 -mx-4 border-b border-border bg-background/95 px-4 pb-px backdrop-blur lg:mx-0 lg:rounded-xl lg:border lg:bg-card lg:p-1.5">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = active === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {active === "visao-geral" && <OverviewTab />}
      {active === "receitas" && <IncomeTab />}
      {active === "despesas" && <ExpenseTab />}
      {active === "parcelamentos" && <InstallmentsTab />}
    </div>
  )
}
