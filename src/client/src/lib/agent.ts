import axios from 'axios'
import { config } from './config'

// Instância única do axios para falar com a API.
// Em dev, "/api" passa pelo proxy do Vite (ver vite.config.ts e .env.development).
const agent = axios.create({
  baseURL: config.apiUrl,
  headers: { 'Content-Type': 'application/json' },
})

export default agent
