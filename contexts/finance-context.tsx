"use client"

import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from "react"
import { storage } from "@/lib/storage"
import { useAuth } from "@/contexts/auth-context"
import type {
  Transaction,
  Investment,
  FinancialGoal,
  EmergencyFund,
  CategoryLimit,
} from "@/lib/types"

interface FinanceContextType {
  transactions: Transaction[]
  investments: Investment[]
  goals: FinancialGoal[]
  emergencyFund: EmergencyFund
  categoryLimits: CategoryLimit[]
  addTransaction: (t: Omit<Transaction, "id" | "userId">) => void
  updateTransaction: (t: Transaction) => void
  deleteTransaction: (id: string) => void
  toggleTransactionPaid: (id: string) => void
  payInstallment: (id: string) => void
  undoInstallment: (id: string) => void
  addInvestment: (i: Omit<Investment, "id" | "userId">) => void
  updateInvestment: (i: Investment) => void
  deleteInvestment: (id: string) => void
  addGoal: (g: Omit<FinancialGoal, "id" | "userId" | "createdAt">) => void
  updateGoal: (g: FinancialGoal) => void
  deleteGoal: (id: string) => void
  updateEmergencyFund: (amount: number) => void
  setCategoryLimit: (category: string, limit: number) => void
  removeCategoryLimit: (category: string) => void
}

const FinanceContext = createContext<FinanceContextType | null>(null)

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? ""

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [investments, setInvestments] = useState<Investment[]>([])
  const [goals, setGoals] = useState<FinancialGoal[]>([])
  const [emergencyFund, setEmergencyFund] = useState<EmergencyFund>({ userId: "", currentAmount: 0 })
  const [categoryLimits, setCategoryLimits] = useState<CategoryLimit[]>([])

  useEffect(() => {
    if (!userId) return
    setTransactions(storage.getTransactions(userId))
    setInvestments(storage.getInvestments(userId))
    setGoals(storage.getGoals(userId))
    setEmergencyFund(storage.getEmergencyFund(userId))
    setCategoryLimits(storage.getCategoryLimits(userId))
  }, [userId])

  // Transactions
  const addTransaction = useCallback(
    (t: Omit<Transaction, "id" | "userId">) => {
      const newT: Transaction = { ...t, id: crypto.randomUUID(), userId }
      setTransactions((prev) => {
        const next = [newT, ...prev]
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  const updateTransaction = useCallback(
    (t: Transaction) => {
      setTransactions((prev) => {
        const next = prev.map((x) => (x.id === t.id ? t : x))
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  const deleteTransaction = useCallback(
    (id: string) => {
      setTransactions((prev) => {
        const next = prev.filter((x) => x.id !== id)
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  const toggleTransactionPaid = useCallback(
    (id: string) => {
      setTransactions((prev) => {
        const next = prev.map((t) =>
          t.id === id ? { ...t, isPaid: !t.isPaid } : t
        )
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  const payInstallment = useCallback(
    (id: string) => {
      setTransactions((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t
          const total = t.installments ?? 0
          const paid = Math.min(total, (t.installmentsPaid ?? 0) + 1)
          return { ...t, installmentsPaid: paid }
        })
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  const undoInstallment = useCallback(
    (id: string) => {
      setTransactions((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t
          const paid = Math.max(0, (t.installmentsPaid ?? 0) - 1)
          return { ...t, installmentsPaid: paid }
        })
        storage.setTransactions(userId, next)
        return next
      })
    },
    [userId]
  )

  // Investments
  const addInvestment = useCallback(
    (i: Omit<Investment, "id" | "userId">) => {
      const newI: Investment = { ...i, id: crypto.randomUUID(), userId }
      setInvestments((prev) => {
        const next = [newI, ...prev]
        storage.setInvestments(userId, next)
        return next
      })
    },
    [userId]
  )

  const updateInvestment = useCallback(
    (i: Investment) => {
      setInvestments((prev) => {
        const next = prev.map((x) => (x.id === i.id ? i : x))
        storage.setInvestments(userId, next)
        return next
      })
    },
    [userId]
  )

  const deleteInvestment = useCallback(
    (id: string) => {
      setInvestments((prev) => {
        const next = prev.filter((x) => x.id !== id)
        storage.setInvestments(userId, next)
        return next
      })
    },
    [userId]
  )

  // Goals
  const addGoal = useCallback(
    (g: Omit<FinancialGoal, "id" | "userId" | "createdAt">) => {
      const newG: FinancialGoal = {
        ...g,
        id: crypto.randomUUID(),
        userId,
        createdAt: new Date().toISOString(),
      }
      setGoals((prev) => {
        const next = [newG, ...prev]
        storage.setGoals(userId, next)
        return next
      })
    },
    [userId]
  )

  const updateGoal = useCallback(
    (g: FinancialGoal) => {
      setGoals((prev) => {
        const next = prev.map((x) => (x.id === g.id ? g : x))
        storage.setGoals(userId, next)
        return next
      })
    },
    [userId]
  )

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => {
        const next = prev.filter((x) => x.id !== id)
        storage.setGoals(userId, next)
        return next
      })
    },
    [userId]
  )

  // Emergency Fund
  const updateEmergencyFund = useCallback(
    (amount: number) => {
      const fund = { userId, currentAmount: amount }
      setEmergencyFund(fund)
      storage.setEmergencyFund(userId, fund)
    },
    [userId]
  )

  // Category Limits
  const setCategoryLimitFn = useCallback(
    (category: string, limit: number) => {
      setCategoryLimits((prev) => {
        const exists = prev.findIndex((c) => c.category === category)
        let next: CategoryLimit[]
        if (exists >= 0) {
          next = prev.map((c, i) => (i === exists ? { ...c, limit } : c))
        } else {
          next = [...prev, { userId, category, limit }]
        }
        storage.setCategoryLimits(userId, next)
        return next
      })
    },
    [userId]
  )

  const removeCategoryLimit = useCallback(
    (category: string) => {
      setCategoryLimits((prev) => {
        const next = prev.filter((c) => c.category !== category)
        storage.setCategoryLimits(userId, next)
        return next
      })
    },
    [userId]
  )

  const value = useMemo(
    () => ({
      transactions,
      investments,
      goals,
      emergencyFund,
      categoryLimits,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      toggleTransactionPaid,
      payInstallment,
      undoInstallment,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      addGoal,
      updateGoal,
      deleteGoal,
      updateEmergencyFund,
      setCategoryLimit: setCategoryLimitFn,
      removeCategoryLimit,
    }),
    [
      transactions,
      investments,
      goals,
      emergencyFund,
      categoryLimits,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      toggleTransactionPaid,
      payInstallment,
      undoInstallment,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      addGoal,
      updateGoal,
      deleteGoal,
      updateEmergencyFund,
      setCategoryLimitFn,
      removeCategoryLimit,
    ]
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance deve ser usado dentro de FinanceProvider")
  return ctx
}
