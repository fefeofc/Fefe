"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { MonthStrip } from "./month-strip"
import { InstallmentCard } from "./installment-card"
import { StatCard } from "./stat-card"
import {
  buildMonthStrip,
  isInstallment,
  isInstallmentActive,
  installmentValue,
  committedInstallmentsForMonth,
} from "@/lib/installments"
import { CalendarClock, Layers, CreditCard } from "lucide-react"

export function InstallmentsTab() {
  const { transactions } = useFinance()

  const { installments, months, totalRemaining, currentMonthTotal, activeCount } = useMemo(() => {
    const list = transactions
      .filter((t) => t.type === "expense" && isInstallment(t))
      .sort((a, b) => {
        // ativos primeiro, depois por data mais recente
        const aActive = isInstallmentActive(a) ? 0 : 1
        const bActive = isInstallmentActive(b) ? 0 : 1
        if (aActive !== bActive) return aActive - bActive
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      })

    const months = buildMonthStrip(transactions)

    const totalRemaining = list.reduce((acc, t) => {
      const remaining = (t.installments ?? 0) - (t.installmentsPaid ?? 0)
      return acc + remaining * installmentValue(t)
    }, 0)

    const currentMonthTotal = committedInstallmentsForMonth(transactions, new Date())
    const activeCount = list.filter(isInstallmentActive).length

    return { installments: list, months, totalRemaining, currentMonthTotal, activeCount }
  }, [transactions])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Parcela deste mes" value={currentMonthTotal} icon={CalendarClock} tone="amber" />
        <StatCard label="Saldo devedor total" value={totalRemaining} icon={CreditCard} tone="negative" hint="Parcelas ainda nao pagas" />
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-muted-foreground">Compras parceladas ativas</span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">{activeCount}</span>
          </div>
        </div>
      </div>

      <MonthStrip months={months} />

      {installments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-12 text-center">
          <p className="text-sm text-muted-foreground">Nenhuma compra parcelada ainda.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Adicione uma despesa no cartao de credito marcada como parcelada.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {installments.map((t) => (
            <InstallmentCard key={t.id} t={t} />
          ))}
        </div>
      )}
    </div>
  )
}
