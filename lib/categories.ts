import {
  Home,
  Car,
  CreditCard,
  UtensilsCrossed,
  HeartPulse,
  GraduationCap,
  MonitorSmartphone,
  Gamepad2,
  Shirt,
  PiggyBank,
  Landmark,
  PawPrint,
  Wallet,
  Briefcase,
  Repeat,
  Megaphone,
  Laptop,
  Banknote,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react"

export const SAVINGS_CATEGORY = "Poupanca & Investimentos"

export const incomeCategories = [
  "Cliente / Projeto",
  "Mensalidade SaaS",
  "Conteudo / Patrocinio",
  "Freelance",
  "Salario",
  "Outros",
] as const

export const expenseCategories = [
  "Moradia",
  "Veiculo",
  "Cartao de Credito",
  "Alimentacao",
  "Saude",
  "Educacao",
  "Assinaturas & Servicos",
  "Lazer & Entretenimento",
  "Vestuario",
  SAVINGS_CATEGORY,
  "Impostos & Taxas",
  "Pets",
  "Outros",
] as const

export const investmentTypes = [
  { value: "renda-fixa", label: "Renda Fixa" },
  { value: "acoes", label: "Acoes" },
  { value: "cripto", label: "Criptomoedas" },
  { value: "fundos", label: "Fundos" },
  { value: "tesouro", label: "Tesouro Direto" },
  { value: "outro", label: "Outro" },
] as const

export const paymentMethods = [
  { value: "pix", label: "PIX" },
  { value: "credito", label: "Cartao de Credito" },
  { value: "debito", label: "Cartao de Debito" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "boleto", label: "Boleto" },
  { value: "transferencia", label: "Transferencia" },
] as const

/** Formas de pagamento usadas no formulario de despesas */
export const expensePaymentMethods = [
  { value: "pix", label: "Pix" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "debito", label: "Debito" },
  { value: "credito", label: "Credito" },
] as const

export const goalCategories = [
  "Viagem",
  "Veiculo",
  "Imovel",
  "Educacao",
  "Aposentadoria",
  "Tecnologia",
  "Outro",
] as const

export const categoryColors: Record<string, string> = {
  // Despesas
  Moradia: "hsl(210, 80%, 58%)",
  Veiculo: "hsl(190, 75%, 50%)",
  "Cartao de Credito": "hsl(340, 75%, 58%)",
  Alimentacao: "hsl(25, 90%, 58%)",
  Saude: "hsl(0, 75%, 60%)",
  Educacao: "hsl(265, 70%, 62%)",
  "Assinaturas & Servicos": "hsl(300, 60%, 58%)",
  "Lazer & Entretenimento": "hsl(45, 90%, 55%)",
  Vestuario: "hsl(170, 65%, 48%)",
  "Poupanca & Investimentos": "hsl(150, 70%, 45%)",
  "Impostos & Taxas": "hsl(15, 70%, 52%)",
  Pets: "hsl(85, 60%, 50%)",
  // Receitas
  "Cliente / Projeto": "hsl(160, 70%, 48%)",
  "Mensalidade SaaS": "hsl(200, 80%, 55%)",
  "Conteudo / Patrocinio": "hsl(280, 65%, 60%)",
  Freelance: "hsl(190, 80%, 50%)",
  Salario: "hsl(145, 70%, 45%)",
  // Comum
  Outros: "hsl(220, 10%, 60%)",
}

export const categoryIcons: Record<string, LucideIcon> = {
  // Despesas
  Moradia: Home,
  Veiculo: Car,
  "Cartao de Credito": CreditCard,
  Alimentacao: UtensilsCrossed,
  Saude: HeartPulse,
  Educacao: GraduationCap,
  "Assinaturas & Servicos": MonitorSmartphone,
  "Lazer & Entretenimento": Gamepad2,
  Vestuario: Shirt,
  "Poupanca & Investimentos": PiggyBank,
  "Impostos & Taxas": Landmark,
  Pets: PawPrint,
  // Receitas
  "Cliente / Projeto": Briefcase,
  "Mensalidade SaaS": Repeat,
  "Conteudo / Patrocinio": Megaphone,
  Freelance: Laptop,
  Salario: Wallet,
  // Comum
  Outros: MoreHorizontal,
}

export function getCategoryColor(category: string): string {
  return categoryColors[category] ?? "hsl(220, 10%, 60%)"
}

export function getCategoryIcon(category: string): LucideIcon {
  return categoryIcons[category] ?? Banknote
}
