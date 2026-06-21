export const incomeCategories = [
  "Salario",
  "Freelance",
  "Investimentos",
  "Aluguel",
  "Bonus",
  "Outros",
] as const

export const expenseCategories = [
  "Moradia",
  "Alimentacao",
  "Transporte",
  "Saude",
  "Educacao",
  "Lazer",
  "Vestuario",
  "Assinaturas",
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
  Moradia: "hsl(210, 80%, 55%)",
  Alimentacao: "hsl(25, 90%, 55%)",
  Transporte: "hsl(150, 70%, 45%)",
  Saude: "hsl(340, 75%, 55%)",
  Educacao: "hsl(270, 70%, 55%)",
  Lazer: "hsl(45, 90%, 50%)",
  Vestuario: "hsl(190, 80%, 45%)",
  Assinaturas: "hsl(300, 60%, 50%)",
  Outros: "hsl(0, 0%, 55%)",
  Salario: "hsl(145, 70%, 45%)",
  Freelance: "hsl(200, 80%, 50%)",
  Investimentos: "hsl(260, 70%, 55%)",
  Aluguel: "hsl(30, 80%, 50%)",
  Bonus: "hsl(60, 80%, 50%)",
}
