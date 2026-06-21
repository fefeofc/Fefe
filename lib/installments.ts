import type { Transaction } from "./types"

/** Indice absoluto de mes (ano * 12 + mes) para facilitar comparacoes */
export function monthIndex(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth()
}

export function isInstallment(t: Transaction): boolean {
  return Boolean(t.isInstallment && (t.installments ?? 0) > 1)
}

/** Valor de cada parcela mensal (valor total / numero de parcelas) */
export function installmentValue(t: Transaction): number {
  const count = t.installments ?? 1
  if (count <= 0) return t.amount
  return t.amount / count
}

/** Um parcelamento esta "ativo" enquanto ainda houver parcelas a pagar */
export function isInstallmentActive(t: Transaction): boolean {
  if (!isInstallment(t)) return false
  return (t.installmentsPaid ?? 0) < (t.installments ?? 0)
}

export function isInstallmentSettled(t: Transaction): boolean {
  if (!isInstallment(t)) return false
  return (t.installmentsPaid ?? 0) >= (t.installments ?? 0)
}

/**
 * Verifica se a parcela de uma compra cai em determinado mes.
 * A compra comeca no mes da data e se estende por `installments` meses.
 */
export function isActiveInMonth(t: Transaction, target: Date): boolean {
  if (!isInstallment(t)) return false
  const start = monthIndex(new Date(t.date))
  const end = start + (t.installments ?? 1) - 1
  const idx = monthIndex(target)
  return idx >= start && idx <= end
}

/** Total comprometido em parcelas em um mes especifico */
export function committedInstallmentsForMonth(transactions: Transaction[], target: Date): number {
  return transactions
    .filter((t) => t.type === "expense" && isActiveInMonth(t, target))
    .reduce((acc, t) => acc + installmentValue(t), 0)
}

/** Total de despesas a vista (nao parceladas) lancadas em um mes */
export function avistaExpensesForMonth(transactions: Transaction[], target: Date): number {
  const idx = monthIndex(target)
  return transactions
    .filter((t) => t.type === "expense" && !isInstallment(t) && monthIndex(new Date(t.date)) === idx)
    .reduce((acc, t) => acc + t.amount, 0)
}

export interface MonthCommitment {
  date: Date
  label: string
  total: number
  isCurrent: boolean
}

/**
 * Constroi a faixa de meses para a visao geral de parcelamentos.
 * Vai de `back` meses atras ate `forward` meses a frente.
 */
export function buildMonthStrip(
  transactions: Transaction[],
  back = 2,
  forward = 11,
): MonthCommitment[] {
  const now = new Date()
  const currentIdx = monthIndex(now)
  const result: MonthCommitment[] = []

  for (let offset = -back; offset <= forward; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    result.push({
      date: d,
      label: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
      total: committedInstallmentsForMonth(transactions, d),
      isCurrent: monthIndex(d) === currentIdx,
    })
  }

  return result
}
