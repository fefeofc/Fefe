import type { Transaction, Investment, FinancialGoal } from "./types"

function id() {
  return crypto.randomUUID()
}

function dateStr(year: number, month: number, day: number) {
  return new Date(year, month, day).toISOString()
}

export function generateDemoData(userId: string) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const pm = m === 0 ? 11 : m - 1
  const py = m === 0 ? y - 1 : y

  const transactions: Transaction[] = [
    // Current month income
    { id: id(), userId, type: "income", amount: 8500, category: "Salario", description: "Salario mensal", date: dateStr(y, m, 5), isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "income", amount: 2000, category: "Freelance", description: "Projeto web", date: dateStr(y, m, 12), isRecurring: false },
    { id: id(), userId, type: "income", amount: 350, category: "Investimentos", description: "Dividendos", date: dateStr(y, m, 15), isRecurring: true, recurringFrequency: "monthly" },
    // Current month expenses
    { id: id(), userId, type: "expense", amount: 2200, category: "Moradia", description: "Aluguel", date: dateStr(y, m, 1), paymentMethod: "transferencia", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 180, category: "Moradia", description: "Conta de luz", date: dateStr(y, m, 10), paymentMethod: "pix", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 1200, category: "Alimentacao", description: "Supermercado", date: dateStr(y, m, 8), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 450, category: "Alimentacao", description: "Restaurantes", date: dateStr(y, m, 14), paymentMethod: "credito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 350, category: "Transporte", description: "Combustivel", date: dateStr(y, m, 7), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 200, category: "Transporte", description: "Uber", date: dateStr(y, m, 18), paymentMethod: "pix", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 280, category: "Saude", description: "Plano de saude", date: dateStr(y, m, 5), paymentMethod: "boleto", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 150, category: "Educacao", description: "Curso online", date: dateStr(y, m, 3), paymentMethod: "credito", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 250, category: "Lazer", description: "Cinema e shows", date: dateStr(y, m, 20), paymentMethod: "credito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 120, category: "Assinaturas", description: "Netflix, Spotify, etc", date: dateStr(y, m, 1), paymentMethod: "credito", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 300, category: "Vestuario", description: "Roupas novas", date: dateStr(y, m, 16), paymentMethod: "credito", isRecurring: false },
    // Previous month income
    { id: id(), userId, type: "income", amount: 8500, category: "Salario", description: "Salario mensal", date: dateStr(py, pm, 5), isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "income", amount: 800, category: "Freelance", description: "Consultoria", date: dateStr(py, pm, 20), isRecurring: false },
    { id: id(), userId, type: "income", amount: 350, category: "Investimentos", description: "Dividendos", date: dateStr(py, pm, 15), isRecurring: true, recurringFrequency: "monthly" },
    // Previous month expenses
    { id: id(), userId, type: "expense", amount: 2200, category: "Moradia", description: "Aluguel", date: dateStr(py, pm, 1), paymentMethod: "transferencia", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 160, category: "Moradia", description: "Conta de luz", date: dateStr(py, pm, 10), paymentMethod: "pix", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 1350, category: "Alimentacao", description: "Supermercado", date: dateStr(py, pm, 8), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 500, category: "Alimentacao", description: "Restaurantes", date: dateStr(py, pm, 14), paymentMethod: "credito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 400, category: "Transporte", description: "Combustivel e Uber", date: dateStr(py, pm, 12), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 280, category: "Saude", description: "Plano de saude", date: dateStr(py, pm, 5), paymentMethod: "boleto", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 150, category: "Educacao", description: "Curso online", date: dateStr(py, pm, 3), paymentMethod: "credito", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 180, category: "Lazer", description: "Entretenimento", date: dateStr(py, pm, 22), paymentMethod: "credito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 120, category: "Assinaturas", description: "Netflix, Spotify, etc", date: dateStr(py, pm, 1), paymentMethod: "credito", isRecurring: true, recurringFrequency: "monthly" },
  ]

  const investments: Investment[] = [
    { id: id(), userId, name: "Tesouro Selic 2029", type: "tesouro", amountInvested: 15000, currentValue: 16200, estimatedReturn: 13.25, date: dateStr(y - 1, 3, 15) },
    { id: id(), userId, name: "CDB Banco Inter", type: "renda-fixa", amountInvested: 10000, currentValue: 10800, estimatedReturn: 12.5, date: dateStr(y - 1, 6, 10) },
    { id: id(), userId, name: "IVVB11 - ETF S&P 500", type: "acoes", amountInvested: 8000, currentValue: 9200, estimatedReturn: 15, date: dateStr(y - 1, 1, 20) },
    { id: id(), userId, name: "Bitcoin", type: "cripto", amountInvested: 3000, currentValue: 4500, estimatedReturn: 50, date: dateStr(y, 0, 5) },
    { id: id(), userId, name: "Fundo Multimercado XP", type: "fundos", amountInvested: 5000, currentValue: 5350, estimatedReturn: 11, date: dateStr(y - 1, 9, 1) },
  ]

  const goals: FinancialGoal[] = [
    { id: id(), userId, name: "Viagem para Europa", targetAmount: 25000, currentAmount: 8500, deadline: dateStr(y + 1, 5, 1), category: "Viagem", createdAt: dateStr(y, 0, 1) },
    { id: id(), userId, name: "Entrada do apartamento", targetAmount: 80000, currentAmount: 32000, deadline: dateStr(y + 2, 0, 1), category: "Imovel", createdAt: dateStr(y - 1, 6, 1) },
    { id: id(), userId, name: "MacBook Pro", targetAmount: 15000, currentAmount: 6000, deadline: dateStr(y, 11, 1), category: "Tecnologia", createdAt: dateStr(y, 2, 1) },
  ]

  const emergencyFund = {
    userId,
    currentAmount: 18000,
  }

  const categoryLimits = [
    { userId, category: "Alimentacao", limit: 1800 },
    { userId, category: "Lazer", limit: 400 },
    { userId, category: "Transporte", limit: 600 },
    { userId, category: "Vestuario", limit: 350 },
  ]

  return { transactions, investments, goals, emergencyFund, categoryLimits }
}
