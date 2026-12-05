const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// 29.9 -> "R$ 29,90"
export function formatCurrency(value: number) {
  return brl.format(value)
}
