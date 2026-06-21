"use client"

import { useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { incomeCategories } from "@/lib/categories"
import { X } from "lucide-react"
import { toast } from "sonner"

const fieldClass =
  "flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"

export function IncomeForm({ onClose }: { onClose: () => void }) {
  const { addTransaction } = useFinance()
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<string>(incomeCategories[0])
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!description.trim() || !amount || value <= 0) {
      toast.error("Preencha descricao e valor corretamente")
      return
    }
    addTransaction({
      type: "income",
      description: description.trim(),
      amount: value,
      category,
      date: new Date(date).toISOString(),
      isRecurring: false,
    })
    toast.success("Receita adicionada!")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-card-foreground">Nova Receita</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-card-foreground">Descricao</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Projeto cliente X"
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className={`${fieldClass} font-mono`}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Data</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-card-foreground">Categoria</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass}>
              {incomeCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 flex-1 rounded-lg bg-success text-sm font-medium text-success-foreground transition-colors hover:bg-success/90"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
