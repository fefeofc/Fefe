"use client"

import { useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { getGoalMonthlyContribution } from "@/lib/calculations"
import { goalCategories } from "@/lib/categories"
import { Plus, X, Trash2, Target } from "lucide-react"
import { toast } from "sonner"

export default function MetasPage() {
  const { goals, addGoal, updateGoal, deleteGoal } = useFinance()
  const [showForm, setShowForm] = useState(false)

  // Form state
  const [name, setName] = useState("")
  const [targetAmount, setTargetAmount] = useState("")
  const [currentAmount, setCurrentAmount] = useState("")
  const [deadline, setDeadline] = useState("")
  const [category, setCategory] = useState(goalCategories[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !targetAmount || !deadline) {
      toast.error("Preencha todos os campos obrigatorios")
      return
    }
    addGoal({
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      deadline: new Date(deadline).toISOString(),
      category,
    })
    toast.success("Meta criada!")
    setShowForm(false)
    setName("")
    setTargetAmount("")
    setCurrentAmount("")
    setDeadline("")
  }

  const handleUpdateAmount = (goalId: string, newAmount: string) => {
    const goal = goals.find((g) => g.id === goalId)
    if (!goal) return
    const val = parseFloat(newAmount)
    if (isNaN(val)) return
    updateGoal({ ...goal, currentAmount: val })
    toast.success("Progresso atualizado!")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Metas Financeiras</h2>
          <p className="text-sm text-muted-foreground">Acompanhe seus objetivos e quanto guardar por mes</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Meta
        </button>
      </div>

      {/* Goals grid */}
      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16">
          <Target className="h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 text-sm text-muted-foreground">Nenhuma meta cadastrada</p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Criar primeira meta
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
            const monthly = getGoalMonthlyContribution(goal)
            const deadline = new Date(goal.deadline)
            const now = new Date()
            const monthsLeft = (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth())
            const isComplete = goal.currentAmount >= goal.targetAmount

            return (
              <div key={goal.id} className="flex flex-col rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {goal.category}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-card-foreground">{goal.name}</h3>
                  </div>
                  <button
                    onClick={() => { deleteGoal(goal.id); toast.success("Meta removida") }}
                    className="rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    aria-label="Remover meta"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{progress.toFixed(0)}%</span>
                    <span className="font-medium text-card-foreground">{formatCurrency(goal.targetAmount)}</span>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, progress)}%`,
                        backgroundColor: isComplete ? "var(--success)" : "var(--primary)",
                      }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>Guardado: {formatCurrency(goal.currentAmount)}</span>
                    <span>Falta: {formatCurrency(Math.max(0, goal.targetAmount - goal.currentAmount))}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-secondary p-2.5">
                    <p className="text-xs text-muted-foreground">Prazo</p>
                    <p className="text-sm font-medium text-card-foreground">
                      {monthsLeft > 0 ? `${monthsLeft} meses` : "Vencido"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary p-2.5">
                    <p className="text-xs text-muted-foreground">Guardar/mes</p>
                    <p className="text-sm font-medium text-card-foreground">{formatCurrency(monthly)}</p>
                  </div>
                </div>

                {/* Quick update */}
                {!isComplete && (
                  <form
                    className="mt-4 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const form = e.currentTarget
                      const input = form.querySelector("input") as HTMLInputElement
                      handleUpdateAmount(goal.id, input.value)
                      input.value = ""
                    }}
                  >
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Novo valor guardado"
                      className="flex-1 h-8 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button type="submit" className="h-8 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                      Atualizar
                    </button>
                  </form>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Nova Meta</h3>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-card-foreground">Nome da meta</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Viagem para Europa" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-card-foreground">Categoria</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                  {goalCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Valor alvo (R$)</label>
                  <input type="number" step="0.01" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="25000" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-card-foreground">Ja guardado (R$)</label>
                  <input type="number" step="0.01" value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} placeholder="0" className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-card-foreground">Prazo</label>
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 h-10 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 h-10 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Criar Meta</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
