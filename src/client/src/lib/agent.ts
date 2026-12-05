import axios from 'axios'
import { config } from './config'

// Instância única do axios para falar com a API.
// Em dev, "/api" passa pelo proxy do Vite (ver vite.config.ts e .env.development).
const agent = axios.create({
  baseURL: config.apiUrl,
  headers: { 'Content-Type': 'application/json' },
  // Manda o cookie de login junto. Pelo proxy (mesma origem) ele já iria sozinho;
  // isto garante o mesmo comportamento se a API ficar em outro domínio em produção.
  withCredentials: true,
})

export default agent
