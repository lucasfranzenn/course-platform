import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Prefixo '' = carrega todas as variáveis, não só as VITE_.
  // API_PROXY_TARGET não tem VITE_ de propósito: fica só aqui no Node e nunca vai para o bundle do navegador.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    build: {
      outDir: '../Course.Api/wwwroot',
      chunkSizeWarningLimit: 1500,
      emptyOutDir: true
    },
    server: {
      port: 3000,
      // Em dev, o React chama "/api/..." e o Vite repassa para a API .NET.
      // Para o navegador é a mesma origem: sem CORS e sem aviso de certificado.
      proxy: env.API_PROXY_TARGET
        ? {
            '/api': {
              target: env.API_PROXY_TARGET,
              changeOrigin: true,
              secure: false, // aceita o certificado de desenvolvimento do .NET
            },
          }
        : undefined,
    },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
  }
})
