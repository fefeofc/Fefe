"use client"

import { useState } from "react"
import { useFinance } from "@/contexts/finance-context"
import { expenseCategories, expensePaymentMethods } from "@/lib/categories"
import { formatCurrency } from "@/lib/formatters"
import type { PaymentMethod } from "@/lib/types"
import { X } from "lucide-react"
import { toast } from "sonner"

const fieldClass =
  "flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"

export function ExpenseForm({ onClose }: { onClose: () => void }) {
  const { addTransaction } = useFinance()
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<string>(expenseCategories[0])
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix")
  const [isInstallment, setIsInstallment] = useState(false)
  const [installments, setInstallments] = useState("12")
  const [installmentsPaid, setInstallmentsPaid] = useState("0")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  const total = Number.parseFloat(amount) || 0
  const count = Math.max(1, Number.parseInt(installments) || 1)
  const parcela = isInstallment && paymentMethod === "credito" ? total / count : 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !amount || total <= 0) {
      toast.error("Preencha descricao e valor corretamente")
      return
    }

    const useInstallment = isInstallment && paymentMethod === "credito" && count > 1
    const paid = Math.min(count, Math.max(0, Number.parseInt(installmentsPaid) || 0))

    addTransaction({
      type: "expense",
      description: description.trim(),
      amount: total,
      category,
      date: new Date(date).toISOString(),
      paymentMethod,
      isRecurring: false,
      isInstallment: useInstallment,
      installments: useInstallment ? count : undefined,
      installmentsPaid: useInstallment ? paid : undefined,
    })

    toast.success(useInstallment ? "Compra parcelada adicionada!" : "Despesa adicionada!")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-card-foreground">Nova Despesa</h3>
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
              placeholder="Ex: Notebook novo"
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Valor total (R$)</label>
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
              <label className="text-sm font-medium text-card-foreground">Data da compra</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-card-foreground">Categoria</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass}>
              {expenseCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-card-foreground">Forma de pagamento</label>
            <div className="grid grid-cols-4 gap-2">
              {expensePaymentMethods.map((pm) => {
                const active = paymentMethod === pm.value
                return (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(pm.value as PaymentMethod)
                      if (pm.value !== "credito") setIsInstallment(false)
                    }}
                    className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {pm.label}
                  </button>
                )
              })}
            </div>
          </div>

          {paymentMethod === "credito" && (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-secondary/40 p-3">
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-card-foreground">E parcelado?</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsInstallment(false)}
                    className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                      !isInstallment
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    Nao, a vista
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsInstallment(true)}
                    className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                      isInstallment
                        ? "border-warning bg-warning/15 text-warning"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    Sim, parcelado
                  </button>
                </div>
              </div>

              {isInstallment && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-card-foreground">Parcelas</label>
                      <input
                        type="number"
                        min="2"
                        max="60"
                        value={installments}
                        onChange={(e) => setInstallments(e.target.value)}
                        className={`${fieldClass} font-mono`}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-card-foreground">Ja pagas</label>
                      <input
                        type="number"
                        min="0"
                        max={count}
                        value={installmentsPaid}
                        onChange={(e) => setInstallmentsPaid(e.target.value)}
                        className={`${fieldClass} font-mono`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-warning/10 px-3 py-2">
                    <span className="text-xs font-medium text-muted-foreground">Valor da parcela</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-warning">
                      {formatCurrency(parcela)}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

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
              className="h-10 flex-1 rounded-lg bg-destructive text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
