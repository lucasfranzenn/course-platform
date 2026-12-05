import type { UseFormRegisterReturn } from 'react-hook-form'

// Para TextField. O register() devolve um ref que precisa chegar no <input>.
// No TextField do MUI o "ref" aponta para a div de fora; o do input é o "inputRef".
// Sem isso, o foco automático no primeiro campo com erro não funciona.
// Checkbox/Switch do MUI não têm inputRef: use o <Controller> do react-hook-form neles.
export function muiField(registration: UseFormRegisterReturn) {
  const { ref, ...rest } = registration
  return { ...rest, inputRef: ref }
}
