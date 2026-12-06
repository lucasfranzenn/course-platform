// Único lugar que lê o import.meta.env. O resto do app importa daqui.
export const config = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Sistema Cursos',
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '',
}
