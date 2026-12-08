import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from 'react-router'

// Títulos: Tungsten. Corpo: DIN Next W1G. As duas são arquivos locais (ver styles/fonts.css).
import './styles/fonts.css'
// Home (DESIGN.md): Archivo variável e DM Mono, do npm.
import '@fontsource-variable/archivo/wght.css'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'

import { router } from './app/routes'
import { queryClient } from './lib/queryClient'
import { theme } from './styles/theme'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
