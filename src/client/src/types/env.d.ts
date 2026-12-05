// Tipagem das variáveis do .env: sem isso, import.meta.env.VITE_APP_NAME é "any".
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
