import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from 'react-router'

import '@fontsource/wix-madefor-display/500.css'
import '@fontsource/wix-madefor-display/600.css'
import '@fontsource/wix-madefor-text/400.css'
import '@fontsource/wix-madefor-text/500.css'
import '@fontsource/wix-madefor-text/600.css'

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
