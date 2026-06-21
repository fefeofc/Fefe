import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/formatters"
import type { LucideIcon } from "lucide-react"

type Tone = "neutral" | "positive" | "negative" | "amber"

const toneStyles: Record<Tone, { icon: string; value: string }> = {
  neutral: { icon: "bg-secondary text-foreground", value: "text-foreground" },
  positive: { icon: "bg-success/15 text-success", value: "text-success" },
  negative: { icon: "bg-destructive/15 text-destructive", value: "text-destructive" },
  amber: { icon: "bg-warning/15 text-warning", value: "text-warning" },
}

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  tone?: Tone
  hint?: string
  className?: string
}

export function StatCard({ label, value, icon: Icon, tone = "neutral", hint, className }: StatCardProps) {
  const styles = toneStyles[tone]
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border border-border bg-card p-4", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", styles.icon)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className={cn("font-mono text-2xl font-semibold tabular-nums tracking-tight", styles.value)}>
        {formatCurrency(value)}
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
