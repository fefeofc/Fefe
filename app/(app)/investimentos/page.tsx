"use client"

import { useState, useMemo } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { investmentTypes } from "@/lib/categories"
import { getTotalInvested, compoundInterest } from "@/lib/calculations"
import type { InvestmentType } from "@/lib/types"
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts"
import { Plus, Trash2, X, Calculator } from "lucide-react"
import { toast } from "sonner"

const typeColors: Record<string, string> = {
  "renda-fixa": "hsl(210, 80%, 55%)",
  acoes: "hsl(150, 70%, 45%)",
  cripto: "hsl(40, 90%, 55%)",
  fundos: "hsl(270, 70%, 55%)",
  tesouro: "hsl(190, 80%, 45%)",
  outro: "hsl(0, 0%, 55%)",
}

export default function InvestimentosPage() {
  const { investments, addInvestment, deleteInvestment } = useFinance()
  const [showForm, setShowForm] = useState(false)
  const [showSimulator, setShowSimulator] = useState(false)

  // Form state
  const [name, setName] = useState("")
  const [type, setType] = useState<InvestmentType>("renda-fixa")
  const [amountInvested, setAmountInvested] = useState("")
  const [currentValue, setCurrentValue] = useState("")
  const [estimatedReturn, setEstimatedReturn] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  // Simulator state
  const [simPrincipal, setSimPrincipal] = useState("10000")
  const [simMonthly, setSimMonthly] = useState("500")
  const [simRate, setSimRate] = useState("12")
  const [simYears, setSimYears] = useState("10")

  const totalInvested = useMemo(() => getTotalInvested(investments), [investments])
  const totalCost = useMemo(() => investments.reduce((a, i) => a + i.amountInvested, 0), [investments])
  const totalProfit = totalInvested - totalCost

  const byType = useMemo(() => {
    const groups: Record<string, number> = {}
    investments.forEach((i) => {
      groups[i.type] = (groups[i.type] || 0) + i.currentValue
    })
    return Object.entries(groups).map(([type, value]) => ({
      name: investmentTypes.find((t) => t.value === type)?.label || type,
      value,
      color: typeColors[type] || "hsl(0,0%,55%)",
    }))
  }, [investments])

  const simulationData = useMemo(() => {
    const p = parseFloat(simPrincipal) || 0
    const m = parseFloat(simMonthly) || 0
    const r = parseFloat(simRate) || 0
    const y = parseInt(simYears) || 1
    return compoundInterest(p, m, r, y)
  }, [simPrincipal, simMonthly, simRate, simYears])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !amountInvested) {
      toast.error("Preencha todos os campos")
      return
    }
    addInvestment({
      name,
      type,
      amountInvested: parseFloat(amountInvested),
      currentValue: parseFloat(currentValue) || parseFloat(amountInvested),
      estimatedReturn: parseFloat(estimatedReturn) || 0,
      date: new Date(date).toISOString(),
    })
    toast.success("Investimento adicionado!")
    setShowForm(false)
    setName("")
    setAmountInvested("")
    setCurrentValue("")
    setEstimatedReturn("")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Investimentos</h2>
          <p className="text-sm text-muted-foreground">
            Patrimonio: <span className="font-semibold text-info">{formatCurrency(totalInvested)}</span>
            {" | "}
            Lucro: <span className={`font-semibold ${totalProfit >= 0 ? "text-success" : "text-destructive"}`}>
              {formatCurrency(totalProfit)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSimulator(!showSimulator)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Simulador</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Novo
          </button>
        </div>
      </div>

      {/* Portfolio Chart */}
      {byType.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-sm font-semibold text-card-foreground">Distribuicao do Portfolio</h3>
            <div className="mt-4 flex items-center gap-6">
              <div className="h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byType} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value" stroke="none">
                      {byType.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--popover-foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {byType.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="font-medium text-card-foreground">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Total Investido", value: formatCurrency(totalCost), color: "text-info" },
              { label: "Valor Atual", value: formatCurrency(totalInvested), color: "text-foreground" },
              { label: "Lucro Total", value: formatCurrency(totalProfit), color: totalProfit >= 0 ? "text-success" : "text-destructive" },
              { label: "Rentabilidade", value: totalCost > 0 ? `${((totalProfit / totalCost) * 100).toFixed(1)}%` : "0%", color: totalProfit >= 0 ? "text-success" : "text-destructive" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col rounded-xl border border-border bg-card p-4">
                <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
                <span className={`mt-1 text-lg font-bold ${stat.color}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compound Interest Simulator */}
      {showSimulator && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-sm font-semibold text-card-foreground">Simulador de Juros Compostos</h3>
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-muted-foreground">Valor inicial (R$)</label>
                  <input type="number" value={simPrincipal} onChange={(e) => setSimPrincipal(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-muted-foreground">Aporte mensal (R$)</label>
                  <input type="number" value={simMonthly} onChange={(e) => setSimMonthly(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-muted-foreground">Taxa anual (%)</label>
                  <input type="number" step="0.1" value={simRate} onChange={(e) => setSimRate(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-muted-foreground">Prazo (anos)</label>
                  <input type="number" value={simYears} onChange={(e) => setSimYears(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              {simulationData.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-xs text-muted-foreground">Total Final</p>
                    <p className="text-sm font-bold text-foreground">{formatCurrency(simulationData[simulationData.length - 1].total)}</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-xs text-muted-foreground">Investido</p>
                    <p className="text-sm font-bold text-foreground">{formatCurrency(simulationData[simulationData.length - 1].invested)}</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-xs text-muted-foreground">Juros</p>
                    <p className="text-sm font-bold text-success">{formatCurrency(simulationData[simulationData.length - 1].interest)}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simulationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 12}a`} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--popover-foreground)" }} />
                  <Area type="monotone" dataKey="invested" stackId="1" stroke="var(--info)" fill="var(--info)" fillOpacity={0.3} name="Investido" />
                  <Area type="monotone" dataKey="interest" stackId="1" stroke="var(--success)" fill="var(--success)" fillOpacity={0.3} name="Juros" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Investment list */}
      <div className="rounded-xl border border-border bg-card">
        {investments.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Nenhum investimento cadastrado
          </div>
        ) : (
          <div className="divide-y divide-border">
            {investments.map((inv) => {
              const profit = inv.currentValue - inv.amountInvested
              const profitPercent = inv.amountInvested > 0 ? (profit / inv.amountInvested) * 100 : 0
              return (
                <div key={inv.id} className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${typeColors[inv.type] || "hsl(0,0%,60%)"}20` }}>
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: typeColors[inv.type] }} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-medium text-card-foreground">{inv.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {investmentTypes.find((t) => t.value === inv.type)?.label} | {formatDate(inv.date)} | Rend. est. {inv.estimatedReturn}% a.a.
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-card-foreground">{formatCurrency(inv.currentValue)}</span>
                    <span className={`text-xs font-medium ${profit >= 0 ? "text-success" : "text-destructive"}`}>
                      {profit >= 0 ? "+" : ""}{formatCurrency(profit)} ({profitPercent.toFixed(1)}%)
                    </span>
                  </div>
                  <button onClick={() => { deleteInvestment(inv.id); toast.success("Investimento removido") }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" aria-label="Remover">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Novo Investimento</h3>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-card-foreground">Nome</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Tesouro Selic 2029" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Tipo</label>
                  <select value={type} onChange={(e) => setType(e.target.value as InvestmentType)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                    {investmentTypes.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Data</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Valor Investido</label>
                  <input type="number" step="0.01" value={amountInvested} onChange={(e) => setAmountInvested(e.target.value)} placeholder="0,00" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Valor Atual</label>
                  <input type="number" step="0.01" value={currentValue} onChange={(e) => setCurrentValue(e.target.value)} placeholder="0,00" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-card-foreground">Rentabilidade estimada (% a.a.)</label>
                <input type="number" step="0.1" value={estimatedReturn} onChange={(e) => setEstimatedReturn(e.target.value)} placeholder="12" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 h-10 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 h-10 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
