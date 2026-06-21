export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

export type TransactionType = "income" | "expense"
export type RecurringFrequency = "monthly" | "weekly" | "yearly"
export type PaymentMethod = "pix" | "credito" | "debito" | "dinheiro" | "boleto" | "transferencia"

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  category: string
  description: string
  date: string
  paymentMethod?: PaymentMethod
  isRecurring: boolean
  recurringFrequency?: RecurringFrequency
  isPaid?: boolean
  /** Compra parcelada no cartao de credito */
  isInstallment?: boolean
  /** Quantidade total de parcelas */
  installments?: number
  /** Quantas parcelas ja foram pagas */
  installmentsPaid?: number
}

export type InvestmentType = "renda-fixa" | "acoes" | "cripto" | "fundos" | "tesouro" | "outro"

export interface Investment {
  id: string
  userId: string
  name: string
  type: InvestmentType
  amountInvested: number
  currentValue: number
  estimatedReturn: number
  date: string
}

export interface FinancialGoal {
  id: string
  userId: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
  createdAt: string
}

export interface EmergencyFund {
  userId: string
  currentAmount: number
}

export interface CategoryLimit {
  userId: string
  category: string
  limit: number
}

export interface Alert {
  id: string
  type: "warning" | "danger" | "info" | "success"
  title: string
  message: string
  date: string
}
