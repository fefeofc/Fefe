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
    // ===== Receitas (mes atual) =====
    { id: id(), userId, type: "income", amount: 6500, category: "Cliente / Projeto", description: "Projeto site institucional", date: dateStr(y, m, 5), isRecurring: false },
    { id: id(), userId, type: "income", amount: 2400, category: "Mensalidade SaaS", description: "Assinaturas recorrentes", date: dateStr(y, m, 1), isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "income", amount: 1800, category: "Conteudo / Patrocinio", description: "Patrocinio do canal", date: dateStr(y, m, 12), isRecurring: false },
    { id: id(), userId, type: "income", amount: 1200, category: "Freelance", description: "Landing page", date: dateStr(y, m, 18), isRecurring: false },
    // ===== Receitas (mes anterior) =====
    { id: id(), userId, type: "income", amount: 5000, category: "Cliente / Projeto", description: "Manutencao mensal", date: dateStr(py, pm, 5), isRecurring: false },
    { id: id(), userId, type: "income", amount: 2400, category: "Mensalidade SaaS", description: "Assinaturas recorrentes", date: dateStr(py, pm, 1), isRecurring: true, recurringFrequency: "monthly" },

    // ===== Despesas a vista (mes atual) =====
    { id: id(), userId, type: "expense", amount: 2200, category: "Moradia", description: "Aluguel", date: dateStr(y, m, 1), paymentMethod: "transferencia", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 180, category: "Moradia", description: "Conta de luz", date: dateStr(y, m, 10), paymentMethod: "pix", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 950, category: "Alimentacao", description: "Supermercado", date: dateStr(y, m, 8), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 380, category: "Alimentacao", description: "Delivery e restaurantes", date: dateStr(y, m, 14), paymentMethod: "pix", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 320, category: "Veiculo", description: "Combustivel", date: dateStr(y, m, 7), paymentMethod: "debito", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 280, category: "Saude", description: "Plano de saude", date: dateStr(y, m, 5), paymentMethod: "debito", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 149, category: "Assinaturas & Servicos", description: "Streaming e softwares", date: dateStr(y, m, 1), paymentMethod: "credito", isRecurring: true, recurringFrequency: "monthly" },
    { id: id(), userId, type: "expense", amount: 220, category: "Lazer & Entretenimento", description: "Cinema e bar", date: dateStr(y, m, 20), paymentMethod: "pix", isRecurring: false },
    { id: id(), userId, type: "expense", amount: 120, category: "Pets", description: "Racao e petshop", date: dateStr(y, m, 11), paymentMethod: "debito", isRecurring: false },
    // Guardei (aparece no card "Guardei")
    { id: id(), userId, type: "expense", amount: 2000, category: "Poupanca & Investimentos", description: "Aporte mensal", date: dateStr(y, m, 6), paymentMethod: "transferencia", isRecurring: true, recurringFrequency: "monthly" },

    // ===== Compras parceladas (cartao de credito) =====
    {
      id: id(), userId, type: "expense", amount: 550, category: "Lazer & Entretenimento",
      description: "Console de videogame", date: dateStr(y, m - 2 < 0 ? 11 : m - 2, 10),
      paymentMethod: "credito", isRecurring: false,
      isInstallment: true, installments: 12, installmentsPaid: 2,
    },
    {
      id: id(), userId, type: "expense", amount: 4800, category: "Veiculo",
      description: "Revisao + pneus do carro", date: dateStr(y, m - 1 < 0 ? 11 : m - 1, 15),
      paymentMethod: "credito", isRecurring: false,
      isInstallment: true, installments: 10, installmentsPaid: 1,
    },
    {
      id: id(), userId, type: "expense", amount: 7200, category: "Assinaturas & Servicos",
      description: "Notebook novo", date: dateStr(y, m, 3),
      paymentMethod: "credito", isRecurring: false,
      isInstallment: true, installments: 12, installmentsPaid: 0,
    },
    {
      id: id(), userId, type: "expense", amount: 1800, category: "Vestuario",
      description: "Roupas e tenis", date: dateStr(y, m - 3 < 0 ? 12 + (m - 3) : m - 3, 22),
      paymentMethod: "credito", isRecurring: false,
      isInstallment: true, installments: 6, installmentsPaid: 3,
    },
  ]

  const investments: Investment[] = [
    { id: id(), userId, name: "Tesouro Selic 2029", type: "tesouro", amountInvested: 15000, currentValue: 16200, estimatedReturn: 13.25, date: dateStr(y - 1, 3, 15) },
    { id: id(), userId, name: "CDB Banco Inter", type: "renda-fixa", amountInvested: 10000, currentValue: 10800, estimatedReturn: 12.5, date: dateStr(y - 1, 6, 10) },
    { id: id(), userId, name: "IVVB11 - ETF S&P 500", type: "acoes", amountInvested: 8000, currentValue: 9200, estimatedReturn: 15, date: dateStr(y - 1, 1, 20) },
    { id: id(), userId, name: "Bitcoin", type: "cripto", amountInvested: 3000, currentValue: 4500, estimatedReturn: 50, date: dateStr(y, 0, 5) },
  ]

  const goals: FinancialGoal[] = [
    { id: id(), userId, name: "Viagem para Europa", targetAmount: 25000, currentAmount: 8500, deadline: dateStr(y + 1, 5, 1), category: "Viagem", createdAt: dateStr(y, 0, 1) },
    { id: id(), userId, name: "Reserva de emergencia", targetAmount: 80000, currentAmount: 32000, deadline: dateStr(y + 2, 0, 1), category: "Outro", createdAt: dateStr(y - 1, 6, 1) },
  ]

  const emergencyFund = {
    userId,
    currentAmount: 18000,
  }

  const categoryLimits = [
    { userId, category: "Alimentacao", limit: 1800 },
    { userId, category: "Lazer & Entretenimento", limit: 400 },
    { userId, category: "Veiculo", limit: 600 },
  ]

  return { transactions, investments, goals, emergencyFund, categoryLimits }
}
