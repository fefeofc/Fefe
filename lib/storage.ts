function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or unavailable
  }
}

function removeItem(key: string): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(key)
}

// User-scoped keys
function userKey(userId: string, entity: string): string {
  return `fincontrol_${userId}_${entity}`
}

export const storage = {
  // Users
  getUsers: () => getItem<import("./types").User[]>("fincontrol_users", []),
  setUsers: (users: import("./types").User[]) => setItem("fincontrol_users", users),

  // Current session
  getCurrentUserId: () => getItem<string | null>("fincontrol_current_user", null),
  setCurrentUserId: (id: string | null) => setItem("fincontrol_current_user", id),

  // Transactions
  getTransactions: (userId: string) =>
    getItem<import("./types").Transaction[]>(userKey(userId, "transactions"), []),
  setTransactions: (userId: string, data: import("./types").Transaction[]) =>
    setItem(userKey(userId, "transactions"), data),

  // Investments
  getInvestments: (userId: string) =>
    getItem<import("./types").Investment[]>(userKey(userId, "investments"), []),
  setInvestments: (userId: string, data: import("./types").Investment[]) =>
    setItem(userKey(userId, "investments"), data),

  // Goals
  getGoals: (userId: string) =>
    getItem<import("./types").FinancialGoal[]>(userKey(userId, "goals"), []),
  setGoals: (userId: string, data: import("./types").FinancialGoal[]) =>
    setItem(userKey(userId, "goals"), data),

  // Emergency Fund
  getEmergencyFund: (userId: string) =>
    getItem<import("./types").EmergencyFund>(userKey(userId, "emergency"), {
      userId,
      currentAmount: 0,
    }),
  setEmergencyFund: (userId: string, data: import("./types").EmergencyFund) =>
    setItem(userKey(userId, "emergency"), data),

  // Category Limits
  getCategoryLimits: (userId: string) =>
    getItem<import("./types").CategoryLimit[]>(userKey(userId, "limits"), []),
  setCategoryLimits: (userId: string, data: import("./types").CategoryLimit[]) =>
    setItem(userKey(userId, "limits"), data),

  // Clear all user data
  clearUserData: (userId: string) => {
    const entities = ["transactions", "investments", "goals", "emergency", "limits"]
    entities.forEach((e) => removeItem(userKey(userId, e)))
  },
}
