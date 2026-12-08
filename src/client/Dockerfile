# Imagem do client: o Vite gera os arquivos estáticos e o nginx serve.
# O nginx também repassa /api para a API (mesma origem para o navegador: sem CORS e o cookie funciona).

# ---------- Etapa 1: build do React ----------
FROM node:24-alpine AS build
WORKDIR /app

# Dependências primeiro: ficam no cache enquanto o package-lock.json não mudar.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# Variáveis VITE_ são lidas no BUILD (entram no bundle), não quando o container sobe.
# Por isso chegam como build args, vindos do docker-compose.yml.
ARG VITE_APP_NAME
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_APP_NAME=$VITE_APP_NAME \
    VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY \
    VITE_API_URL=/api

# Mesmo que o "npm run build", mas saindo em dist/ em vez de ../Course.Api/wwwroot.
RUN npx tsc -b && npx vite build --outDir dist --emptyOutDir

# ---------- Etapa 2: servir ----------
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
