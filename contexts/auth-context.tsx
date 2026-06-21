"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import { storage } from "@/lib/storage"
import { generateDemoData } from "@/lib/demo-data"
import type { User } from "@/lib/types"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => { success: boolean; error?: string }
  register: (name: string, email: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  deleteAccount: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const userId = storage.getCurrentUserId()
    if (userId) {
      const users = storage.getUsers()
      const found = users.find((u) => u.id === userId)
      if (found) {
        setUser(found)
      } else {
        storage.setCurrentUserId(null)
      }
    }
    setIsLoading(false)
  }, [])

  const login = useCallback((email: string, password: string) => {
    const users = storage.getUsers()
    const found = users.find((u) => u.email === email.toLowerCase().trim())
    if (!found) {
      return { success: false, error: "Email nao encontrado" }
    }
    if (found.password !== password) {
      return { success: false, error: "Senha incorreta" }
    }
    storage.setCurrentUserId(found.id)
    setUser(found)
    return { success: true }
  }, [])

  const register = useCallback((name: string, email: string, password: string) => {
    const users = storage.getUsers()
    const exists = users.find((u) => u.email === email.toLowerCase().trim())
    if (exists) {
      return { success: false, error: "Este email ja esta cadastrado" }
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      createdAt: new Date().toISOString(),
    }

    storage.setUsers([...users, newUser])

    // Generate demo data for new user
    const demo = generateDemoData(newUser.id)
    storage.setTransactions(newUser.id, demo.transactions)
    storage.setInvestments(newUser.id, demo.investments)
    storage.setGoals(newUser.id, demo.goals)
    storage.setEmergencyFund(newUser.id, demo.emergencyFund)
    storage.setCategoryLimits(newUser.id, demo.categoryLimits)

    storage.setCurrentUserId(newUser.id)
    setUser(newUser)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    storage.setCurrentUserId(null)
    setUser(null)
  }, [])

  const deleteAccount = useCallback(() => {
    if (!user) return
    // Remove all user data
    storage.clearUserData(user.id)
    // Remove user from users list
    const users = storage.getUsers()
    storage.setUsers(users.filter((u) => u.id !== user.id))
    // Logout
    storage.setCurrentUserId(null)
    setUser(null)
  }, [user])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider")
  return ctx
}
