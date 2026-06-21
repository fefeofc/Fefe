"use client"

import { useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { calculateHealthScore } from "@/lib/calculations"

export function HealthScore() {
  const { transactions, investments, emergencyFund, goals } = useFinance()

  const score = useMemo(
    () => calculateHealthScore(transactions, investments, emergencyFund, goals),
    [transactions, investments, emergencyFund, goals]
  )

  const radius = 70
  const circumference = 2 * Math.PI * radius
  const progress = (score.total / 1000) * circumference

  const tips = useMemo(() => {
    const t: string[] = []
    if (score.reserva < 150) t.push("Aumente sua reserva de emergencia para pelo menos 6 meses de gastos")
    if (score.investimento < 150) t.push("Tente investir pelo menos 20% da sua renda")
    if (score.controle < 150) t.push("Reduza seus gastos para no maximo 70% da renda")
    if (score.regularidade < 150) t.push("Registre suas transacoes com mais frequencia")
    if (t.length === 0) t.push("Parabens! Sua saude financeira esta excelente!")
    return t
  }, [score])

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-card-foreground">Saude Financeira</h3>
      <div className="mt-4 flex flex-col items-center gap-4">
        {/* Circular gauge */}
        <div className="relative">
          <svg width="160" height="160" className="-rotate-90">
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="10"
            />
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={score.color}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - progress}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-card-foreground">{score.total}</span>
            <span className="text-xs font-medium" style={{ color: score.color }}>
              {score.level}
            </span>
          </div>
        </div>

        {/* Score breakdown */}
        <div className="w-full flex flex-col gap-2">
          {[
            { label: "Reserva", value: score.reserva, max: 250 },
            { label: "Investimentos", value: score.investimento, max: 250 },
            { label: "Controle", value: score.controle, max: 250 },
            { label: "Regularidade", value: score.regularidade, max: 250 },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="w-24 text-xs text-muted-foreground">{item.label}</span>
              <div className="flex-1 h-2 rounded-full bg-secondary">
                <div
                  className="h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.value / item.max) * 100}%`,
                    backgroundColor: score.color,
                  }}
                />
              </div>
              <span className="w-12 text-right text-xs font-medium text-card-foreground">
                {item.value}/{item.max}
              </span>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="w-full rounded-lg bg-secondary/50 p-3">
          <p className="text-xs font-medium text-muted-foreground">Dica:</p>
          <p className="mt-1 text-xs text-card-foreground">{tips[0]}</p>
        </div>
      </div>
    </div>
  )
}
