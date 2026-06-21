"use client"

import { useMemo, useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { getAverageMonthlyExpense, getEmergencyFundTarget } from "@/lib/calculations"
import { formatCurrency } from "@/lib/formatters"
import { Shield, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react"
import { toast } from "sonner"

export default function ReservaPage() {
  const { transactions, emergencyFund, updateEmergencyFund } = useFinance()
  const [newAmount, setNewAmount] = useState("")
  const [showForm, setShowForm] = useState(false)

  const data = useMemo(() => {
    const avg = getAverageMonthlyExpense(transactions)
    const target6 = getEmergencyFundTarget(avg, 6)
    const target12 = getEmergencyFundTarget(avg, 12)
    const current = emergencyFund.currentAmount
    const progress6 = target6 > 0 ? Math.min(100, (current / target6) * 100) : 0
    const progress12 = target12 > 0 ? Math.min(100, (current / target12) * 100) : 0
    const missing6 = Math.max(0, target6 - current)
    const missing12 = Math.max(0, target12 - current)

    return { avg, target6, target12, current, progress6, progress12, missing6, missing12 }
  }, [transactions, emergencyFund])

  const handleUpdateFund = (e: React.FormEvent) => {
    e.preventDefault()
    const val = parseFloat(newAmount)
    if (isNaN(val) || val < 0) {
      toast.error("Informe um valor valido")
      return
    }
    updateEmergencyFund(val)
    toast.success("Reserva atualizada!")
    setShowForm(false)
    setNewAmount("")
  }

  const getStatusIcon = (progress: number) => {
    if (progress >= 100) return <CheckCircle className="h-5 w-5 text-success" />
    if (progress >= 50) return <TrendingUp className="h-5 w-5 text-warning" />
    return <AlertTriangle className="h-5 w-5 text-destructive" />
  }

  const getStatusText = (progress: number) => {
    if (progress >= 100) return "Meta atingida!"
    if (progress >= 75) return "Quase la!"
    if (progress >= 50) return "Bom progresso"
    if (progress >= 25) return "Continue guardando"
    return "Precisa melhorar"
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reserva de Emergencia</h2>
          <p className="text-sm text-muted-foreground">Calculo automatico baseado nos seus gastos</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Shield className="h-4 w-4" />
          Atualizar Reserva
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleUpdateFund} className="flex items-end gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-sm font-medium text-card-foreground">Valor atual da sua reserva (R$)</label>
            <input
              type="number"
              step="0.01"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder={data.current.toString()}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button type="submit" className="h-10 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Salvar
          </button>
        </form>
      )}

      {/* Current Amount */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10">
            <Shield className="h-6 w-6 text-warning" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Reserva atual</p>
            <p className="text-3xl font-bold text-card-foreground">{formatCurrency(data.current)}</p>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-secondary/50 p-3">
          <p className="text-sm text-muted-foreground">
            Media mensal de gastos: <span className="font-semibold text-card-foreground">{formatCurrency(data.avg)}</span>
          </p>
        </div>
      </div>

      {/* 6 months target */}
      <div className="grid gap-6 lg:grid-cols-2">
        {([
          { months: 6, target: data.target6, progress: data.progress6, missing: data.missing6 },
          { months: 12, target: data.target12, progress: data.progress12, missing: data.missing12 },
        ] as const).map((item) => (
          <div key={item.months} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Meta {item.months} meses</h3>
              {getStatusIcon(item.progress)}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {getStatusText(item.progress)}
            </p>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.progress.toFixed(0)}%</span>
                <span className="font-medium text-card-foreground">{formatCurrency(item.target)}</span>
              </div>
              <div className="mt-2 h-4 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${item.progress}%`,
                    backgroundColor: item.progress >= 100 ? "var(--success)" : item.progress >= 50 ? "var(--warning)" : "var(--destructive)",
                  }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs text-muted-foreground">Voce tem</p>
                <p className="text-sm font-bold text-card-foreground">{formatCurrency(data.current)}</p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs text-muted-foreground">Falta</p>
                <p className="text-sm font-bold text-destructive">{formatCurrency(item.missing)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
