"use client"

import { cn } from "@/lib/utils"
import { useFinance } from "@/contexts/finance-context"
import { formatCurrency, formatDate } from "@/lib/formatters"
import { getCategoryColor, getCategoryIcon } from "@/lib/categories"
import { installmentValue, isInstallmentSettled } from "@/lib/installments"
import type { Transaction } from "@/lib/types"
import { Check, Undo2, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

export function InstallmentCard({ t }: { t: Transaction }) {
  const { payInstallment, undoInstallment } = useFinance()
  const Icon = getCategoryIcon(t.category)
  const color = getCategoryColor(t.category)
  const total = t.installments ?? 0
  const paid = t.installmentsPaid ?? 0
  const parcela = installmentValue(t)
  const settled = isInstallmentSettled(t)

  const handlePay = () => {
    payInstallment(t.id)
    toast.success("Parcela paga")
  }

  const handleUndo = () => {
    undoInstallment(t.id)
    toast.success("Pagamento desfeito")
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-5",
        settled ? "border-success/40" : "border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}22`, color }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-card-foreground">{t.description}</span>
            {settled && <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />}
          </div>
          <span className="text-xs text-muted-foreground">
            {t.category} &middot; desde {formatDate(t.date)}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className="font-mono text-sm font-semibold tabular-nums text-warning">{formatCurrency(parcela)}</span>
          <span className="text-[11px] text-muted-foreground">por mes</span>
        </div>
      </div>

      {/* Barra segmentada */}
      <div className="flex flex-wrap gap-1" aria-label={`${paid} de ${total} parcelas pagas`}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full transition-colors",
              i < paid ? "bg-success" : "bg-secondary",
            )}
            style={{ minWidth: 6 }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {paid} de {total}
          </span>{" "}
          parcelas pagas &middot; total {formatCurrency(t.amount)}
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handlePay}
          disabled={settled}
          className={cn(
            "inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors",
            settled
              ? "cursor-not-allowed bg-secondary text-muted-foreground"
              : "bg-success text-success-foreground hover:bg-success/90",
          )}
        >
          <Check className="h-4 w-4" />
          {settled ? "Quitado" : "Pagar parcela"}
        </button>
        <button
          onClick={handleUndo}
          disabled={paid === 0}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Desfazer pagamento"
        >
          <Undo2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
