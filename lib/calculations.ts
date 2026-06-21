import type { Transaction, Investment, FinancialGoal, EmergencyFund } from "./types"

export function getMonthlyTransactions(transactions: Transaction[], year: number, month: number) {
  return transactions.filter((t) => {
    const d = new Date(t.date)
    return d.getFullYear() === year && d.getMonth() === month
  })
}

export function sumByType(transactions: Transaction[], type: "income" | "expense"): number {
  return transactions.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0)
}

export function sumByCategory(transactions: Transaction[]): Record<string, number> {
  const result: Record<string, number> = {}
  transactions.forEach((t) => {
    result[t.category] = (result[t.category] || 0) + t.amount
  })
  return result
}

export function getBalance(transactions: Transaction[]): number {
  return transactions.reduce((acc, t) => {
    return t.type === "income" ? acc + t.amount : acc - t.amount
  }, 0)
}

export function getTotalInvested(investments: Investment[]): number {
  return investments.reduce((acc, i) => acc + i.currentValue, 0)
}

export function getAverageMonthlyExpense(transactions: Transaction[]): number {
  const expenses = transactions.filter((t) => t.type === "expense")
  if (expenses.length === 0) return 0

  const months = new Set(
    expenses.map((t) => {
      const d = new Date(t.date)
      return `${d.getFullYear()}-${d.getMonth()}`
    })
  )

  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0)
  return totalExpense / Math.max(months.size, 1)
}

export function getEmergencyFundTarget(avgMonthlyExpense: number, months: 6 | 12): number {
  return avgMonthlyExpense * months
}

export function getGoalMonthlyContribution(goal: FinancialGoal): number {
  const remaining = goal.targetAmount - goal.currentAmount
  if (remaining <= 0) return 0

  const deadline = new Date(goal.deadline)
  const now = new Date()
  const monthsDiff =
    (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth())

  if (monthsDiff <= 0) return remaining
  return remaining / monthsDiff
}

export function compoundInterest(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  years: number
): { month: number; total: number; invested: number; interest: number }[] {
  const monthlyRate = annualRate / 100 / 12
  const totalMonths = years * 12
  const result: { month: number; total: number; invested: number; interest: number }[] = []

  let total = principal
  let totalInvested = principal

  for (let m = 1; m <= totalMonths; m++) {
    total = total * (1 + monthlyRate) + monthlyContribution
    totalInvested += monthlyContribution
    if (m % 12 === 0 || m === totalMonths) {
      result.push({
        month: m,
        total: Math.round(total * 100) / 100,
        invested: Math.round(totalInvested * 100) / 100,
        interest: Math.round((total - totalInvested) * 100) / 100,
      })
    }
  }

  return result
}

export function calculateHealthScore(
  transactions: Transaction[],
  investments: Investment[],
  emergencyFund: EmergencyFund,
  _goals: FinancialGoal[]
): {
  total: number
  reserva: number
  investimento: number
  controle: number
  regularidade: number
  level: string
  color: string
} {
  const now = new Date()
  const currentMonth = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth())

  const monthlyIncome = sumByType(currentMonth, "income")
  const monthlyExpense = sumByType(currentMonth, "expense")
  const avgExpense = getAverageMonthlyExpense(transactions)
  const totalInvested = getTotalInvested(investments)

  // Reserva: how close to 6 months of expenses
  const reservaTarget = avgExpense * 6
  const reservaScore =
    reservaTarget > 0
      ? Math.min(250, Math.round((emergencyFund.currentAmount / reservaTarget) * 250))
      : 125

  // Investimento: % of income invested (ideal >= 20%)
  const investPercent = monthlyIncome > 0 ? (totalInvested / (monthlyIncome * 12)) * 100 : 0
  const investimentoScore = Math.min(250, Math.round((investPercent / 20) * 250))

  // Controle: gastos < 70% da renda
  const gastoPercent = monthlyIncome > 0 ? (monthlyExpense / monthlyIncome) * 100 : 100
  const controleScore =
    gastoPercent <= 70 ? 250 : gastoPercent <= 90 ? 150 : gastoPercent <= 100 ? 75 : 0

  // Regularidade: transactions in last 3 months
  const threeMonthsAgo = new Date()
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
  const recentTransactions = transactions.filter((t) => new Date(t.date) >= threeMonthsAgo)
  const regularidadeScore = Math.min(250, Math.round((recentTransactions.length / 30) * 250))

  const total = reservaScore + investimentoScore + controleScore + regularidadeScore

  let level: string
  let color: string
  if (total <= 300) {
    level = "Critico"
    color = "hsl(0, 75%, 55%)"
  } else if (total <= 500) {
    level = "Atencao"
    color = "hsl(25, 90%, 55%)"
  } else if (total <= 700) {
    level = "Bom"
    color = "hsl(45, 90%, 50%)"
  } else if (total <= 850) {
    level = "Muito Bom"
    color = "hsl(120, 60%, 45%)"
  } else {
    level = "Excelente"
    color = "hsl(150, 70%, 40%)"
  }

  return { total, reserva: reservaScore, investimento: investimentoScore, controle: controleScore, regularidade: regularidadeScore, level, color }
}
