# Legacy Academy GG

![Status](https://img.shields.io/badge/status-online-success)
![C#](https://img.shields.io/badge/C%23-.NET%2011-512BD4)
![React](https://img.shields.io/badge/React-19%20%2B%20TypeScript-61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1)
![Stripe](https://img.shields.io/badge/pagamentos-Stripe-635BFF)
[![CI](https://github.com/lucasfranzenn/course-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/lucasfranzenn/course-platform/actions/workflows/ci.yml)

> Plataforma de cursos de Valorant por assinatura: o jogador assina um plano único pelo Stripe, sem sair do site, e passa a assistir todos os cursos num player próprio com vídeos protegidos.

[![Demo](https://img.shields.io/badge/ver%20demo-online-success)](https://cursos.marfranimports.com.br)
[![Repositório](https://img.shields.io/badge/código-GitHub-black)](https://github.com/lucasfranzenn/course-platform)

---

<a id="sumario"></a>
## 📑 Sumário

1. [📸 Demonstração](#demonstracao)
2. [🎯 O que construí](#o-que-construi)
3. [💡 Problema que resolve](#problema)
4. [🛠️ Tecnologias utilizadas](#tecnologias)
5. [🏗️ Arquitetura](#arquitetura)
6. [🚀 Como executar](#como-executar)
7. [🔐 Variáveis de ambiente](#variaveis)
8. [🧪 Como rodar os testes](#testes)
9. [⚠️ Limitações conhecidas do projeto](#limitacoes)

---

<a id="demonstracao"></a>
## 📸 Demonstração

![Tela principal da Legacy Academy GG](./docs/screenshot.png)

**Fluxo principal** (home → checkout → curso liberado → player):

![Demo do fluxo principal](./docs/demo.gif)

**Link da demo ao vivo:** [https://cursos.marfranimports.com.br](https://cursos.marfranimports.com.br)

Para testar a assinatura, crie uma conta e pague com um [cartão de teste do Stripe](https://docs.stripe.com/testing) (qualquer validade futura, qualquer CVC):

| Cenário | Cartão |
|---|---|
| Pagamento aprovado | `4242 4242 4242 4242` |
| Pagamento recusado | `4000 0000 0000 0002` |

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="o-que-construi"></a>
## 🎯 O que construí

Uma aplicação web completa, do banco ao deploy: API em C#/.NET com Clean Architecture, front-end em React + TypeScript e hospedagem própria numa VM do Google Cloud com HTTPS. O sistema vende acesso a cursos de Valorant por assinatura recorrente: um plano único libera todos os cursos.

O foco técnico foi a **integração de pagamentos feita do jeito certo**. Os webhooks do Stripe são a fonte da verdade, cada evento é processado uma única vez (idempotência) e, a cada evento, a API consulta no Stripe o estado *atual* da assinatura em vez de confiar no conteúdo da notificação. Assim, webhooks duplicados, atrasados ou fora de ordem não deixam o acesso do aluno num estado errado. Esses cenários estão cobertos por testes automatizados.

O segundo desafio foi **hospedar os vídeos sem nenhum serviço pago e sem deixar o link vazar**. O admin envia o `.mp4` pelo próprio site, um worker em segundo plano converte para HLS com ffmpeg, e a API só entrega os segmentos para quem está logado e tem assinatura ativa.

**Principais funcionalidades:**
- Checkout embutido (Stripe Elements), sem redirecionar para o Stripe; quem não tem conta cria ou faz login no próprio checkout
- Papel **Aluno** concedido quando o pagamento é confirmado e removido quando a assinatura termina ou as cobranças falham de vez
- Gestão da assinatura pelo site: **pausar** (mantém o acesso até o fim do período pago) ou **cancelar** (perde o acesso na hora)
- CRUD de cursos, módulos e aulas, com capa do curso no Cloudinary e uma página dedicada para o admin montar o conteúdo
- Conversão de vídeo para HLS em até 3 qualidades (1080p, 720p, 480p), com o progresso exibido na tela
- Player próprio com hls.js: velocidade, volume, troca de qualidade e ±5 s com as setas do teclado
- Quem não assina vê o catálogo, mas recebe **"Assine para assistir"** no lugar do player
- Autenticação por cookie com ASP.NET Core Identity, bloqueio após 5 tentativas erradas e vários admins (só o admin original promove ou rebaixa outros)
- Home com hero em "escada de elos", navbar em *liquid glass* e busca de cursos tolerante a erros de digitação
- Ambiente completo com um `docker compose up` e CI no GitHub Actions

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="problema"></a>
## 💡 Problema que resolve

Quem quer vender cursos em vídeo por assinatura costuma cair em uma de duas opções: plataformas prontas, que cobram mensalidade e/ou porcentagem de cada venda, ou vídeos "não listados" no YouTube, que qualquer aluno pode copiar e repassar para quem não pagou.

> Este projeto entrega a venda por assinatura com custo zero além do servidor: o vídeo só é exibido para quem tem assinatura ativa no banco de dados, o link não funciona fora da sessão logada, e o estado da assinatura acompanha o que de fato aconteceu no Stripe, mesmo com as falhas de entrega de webhook que são comuns em produção. O dono do conteúdo cadastra cursos e sobe vídeos pelo próprio site, sem mexer em código nem em servidor.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="tecnologias"></a>
## 🛠️ Tecnologias utilizadas

| Categoria | Tecnologias |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Material UI, TanStack Query, React Router, React Hook Form + Zod, Axios, Motion, hls.js |
| **Backend** | C#, .NET 11, ASP.NET Core Minimal APIs, FluentValidation, mediator próprio (CQRS), mapeamento manual |
| **Banco de Dados** | PostgreSQL 18, Entity Framework Core 11 + Npgsql |
| **Autenticação** | ASP.NET Core Identity (cookie), papéis e policies |
| **Pagamentos** | Stripe (Stripe.net, Stripe Elements, webhooks, Stripe CLI) |
| **Mídia** | Cloudinary (imagens), ffmpeg/ffprobe (conversão para HLS) |
| **Testes** | xUnit, SQLite em memória, gateway de pagamento fake |
| **Infra / DevOps** | Docker, Docker Compose, GitHub Actions, GitHub Container Registry |
| **Produção** | Google Cloud Compute Engine (Ubuntu 24.04), Caddy, systemd, Cloudflare (DNS) |

**Por que essas tecnologias?**
- **Minimal APIs + mediator próprio, sem MediatR e sem AutoMapper:** menos "mágica" e dependências; cada endpoint, handler e mapeamento fica explícito e fácil de seguir.
- **Cookie em vez de JWT:** o app é só web e front e API ficam na mesma origem, então o cookie `HttpOnly` é mais simples e mais seguro que guardar token no navegador.
- **Stripe com webhooks:** pagamento recorrente exige reagir a eventos que acontecem fora do site (renovação, falha de cobrança, cancelamento); os webhooks são a forma confiável de acompanhar isso.
- **HLS servido pela própria API:** permite várias qualidades, troca automática conforme a conexão e controle de acesso por segmento, sem pagar serviço de vídeo.
- **PostgreSQL:** banco relacional robusto, gratuito e bem suportado pelo EF Core.
- **Caddy:** proxy reverso que emite e renova o certificado HTTPS sozinho, com uma configuração de três linhas.
- **Testes com SQLite em memória e Stripe fake:** rodam em segundos, em qualquer máquina e no CI, sem banco nem chaves reais.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="arquitetura"></a>
## 🏗️ Arquitetura

O back-end segue **Clean Architecture**, com as dependências sempre apontando para dentro:

```
src/
├── Course.Domain          Entidades (Course, Module, Lesson, Subscription, User...), enums, papéis e policies
├── Course.Application     Commands/queries (CQRS), validadores, DTOs e interfaces
│                          (IPaymentGateway, IVideoStorage, IPhotoService...)
├── Course.Infrastructure  EF Core/PostgreSQL, Stripe, Cloudinary, ffmpeg, fila de vídeos, seed do admin
├── Course.Api             Endpoints (fora do Program.cs), middleware de erros (ProblemDetails), worker de vídeo
└── client                 React + Vite
tests/
└── Course.Tests           Testes de pagamento e assinatura
deploy/                    Caddyfile, unit do systemd, compose do PostgreSQL e modelos de .env da VPS
scripts/                   convert-video.ps1 (conversão manual de vídeo para HLS)
```

Em produção é **uma única aplicação**: o `npm run build` gera o front em `Course.Api/wwwroot`, e a API serve os arquivos estáticos com *fallback* de SPA. Front e API ficam na mesma origem, então o cookie de login funciona sem CORS.

```
Navegador ──HTTPS──▶ Caddy (:443) ──▶ Course.Api (127.0.0.1:5000) ──▶ PostgreSQL (Docker, 127.0.0.1:5432)
                                        ├── wwwroot (React)
                                        └── /var/lib/sistema-cursos/videos (HLS)
Stripe ──webhook──▶ /api/payments/webhook
```

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="como-executar"></a>
## 🚀 Como executar

### Pré-requisitos

- Conta no [Stripe](https://dashboard.stripe.com/register) em **modo de teste**, com um produto e um **preço recorrente** criados (você vai precisar do `price_...`)
- Conta no [Cloudinary](https://cloudinary.com/) (opcional: sem ela, só o envio de capas dos cursos deixa de funcionar)
- **Opção Docker:** Docker e Docker Compose
- **Opção local:** .NET 11 SDK, Node 24, PostgreSQL, ffmpeg (com ffprobe) e o [Stripe CLI](https://docs.stripe.com/stripe-cli)

### Passo a passo com Docker (recomendado)

Sobe banco, API, front e o Stripe CLI repassando os webhooks, sem instalar .NET, Node, PostgreSQL nem ffmpeg.

```bash
# 1. Clone o repositório
git clone https://github.com/lucasfranzenn/course-platform.git
cd course-platform

# 2. Configure as variáveis de ambiente
cp .env.example .env        # preencha as chaves (veja "Variáveis de ambiente")

# 3. Suba tudo (as migrations e o admin original rodam sozinhos ao iniciar a API)
docker compose up --build
```

Acesse: `http://localhost:3000` e entre com o `ADMIN_EMAIL` / `ADMIN_PASSWORD` do `.env`.

> **Segredo do webhook:** o container `stripe` gera um `whsec_...` próprio. Na primeira vez, rode `docker compose logs stripe`, copie esse valor para `STRIPE_WEBHOOK_SECRET` no `.env` e suba a API de novo com `docker compose up -d api`.

| Serviço | Endereço |
|---|---|
| Front-end | http://localhost:3000 |
| API | http://localhost:5080 (OpenAPI em `/openapi/v1.json`) |
| PostgreSQL | `localhost:5433` (usuário `postgres`) |

### Passo a passo local (sem Docker)

```bash
# 1. Clone o repositório
git clone https://github.com/lucasfranzenn/course-platform.git
cd course-platform

# 2. Configure a API (segredos no user-secrets, fora do repositório)
cp src/Course.Api/appsettings.example.json src/Course.Api/appsettings.json
cd src/Course.Api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=course-system;Username=postgres;Password=postgres"
dotnet user-secrets set "AdminUser:Email" "admin@admin.com"
dotnet user-secrets set "AdminUser:Password" "Passw0rd"
dotnet user-secrets set "StripeSettings:SecretKey" "sk_test_..."
dotnet user-secrets set "StripeSettings:PriceId" "price_..."
dotnet user-secrets set "StripeSettings:WebhookSecret" "whsec_..."   # o que o stripe listen mostrar (passo 4)
dotnet user-secrets set "CloudinarySettings:CloudName" "..."
dotnet user-secrets set "CloudinarySettings:ApiKey" "..."
dotnet user-secrets set "CloudinarySettings:ApiSecret" "..."
cd ../..

# 3. Inicie a API (migrations e admin original são aplicados ao subir)
dotnet run --project src/Course.Api          # https://localhost:5001

# 4. Em outro terminal, repasse os webhooks do Stripe
stripe login
stripe listen --forward-to https://localhost:5001/api/payments/webhook --skip-verify

# 5. Em outro terminal, instale as dependências do front
cd src/client
npm ci
```

Crie `src/client/.env.development.local`:

```env
API_PROXY_TARGET=https://localhost:5001
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

```bash
# 6. Inicie o front
npm run dev
```

Acesse: `http://localhost:3000`. O Vite repassa as chamadas `/api` para a API, então front e API ficam na mesma origem também em desenvolvimento.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="variaveis"></a>
## 🔐 Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto baseado no [`.env.example`](.env.example):

```env
# Banco (PostgreSQL do compose)
DB_PASSWORD=postgres
DB_PORT=5433

# Admin original (criado pela API ao subir)
ADMIN_EMAIL=admin@admin.com
ADMIN_PASSWORD=Passw0rd

# Stripe (modo teste)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_PRICE_ID=price_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Cloudinary (capas dos cursos)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Client
VITE_APP_NAME=Legacy Academy GG

# Portas no seu PC
API_PORT=5080
CLIENT_PORT=3000
```

| Variável | Descrição | Obrigatória |
|---|---|---|
| `DB_PASSWORD` | Senha do PostgreSQL do compose | Não (padrão `postgres`) |
| `DB_PORT` | Porta do banco no seu PC (5433 para não conflitar com um Postgres local) | Não |
| `ADMIN_EMAIL` | E-mail do admin original, criado na primeira subida | Sim |
| `ADMIN_PASSWORD` | Senha do admin original | Sim |
| `STRIPE_SECRET_KEY` | Chave secreta do Stripe (`sk_test_...`) | Sim |
| `STRIPE_PUBLISHABLE_KEY` | Chave publicável, vai para o bundle do front (`pk_test_...`) | Sim |
| `STRIPE_PRICE_ID` | ID do **preço** recorrente, não do produto (`price_...`) | Sim |
| `STRIPE_WEBHOOK_SECRET` | Segredo de assinatura dos webhooks (`whsec_...`) | Sim |
| `CLOUDINARY_CLOUD_NAME` | Cloud name do Cloudinary | Não |
| `CLOUDINARY_API_KEY` | API key do Cloudinary | Não |
| `CLOUDINARY_API_SECRET` | API secret do Cloudinary | Não |
| `VITE_APP_NAME` | Nome do site exibido no front | Não |
| `API_PORT` | Porta da API no seu PC | Não (padrão `5080`) |
| `CLIENT_PORT` | Porta do front no seu PC | Não (padrão `3000`) |

### Configuração da API fora do Docker

As mesmas configurações no formato do .NET (`appsettings`/user-secrets). Como variável de ambiente, `:` vira `__` (ex.: `StripeSettings__SecretKey`).

| Chave | Descrição | Obrigatória |
|---|---|---|
| `ConnectionStrings:DefaultConnection` | Connection string do PostgreSQL | Sim |
| `AdminUser:Email` / `AdminUser:Password` | Admin original | Sim |
| `StripeSettings:SecretKey` / `PriceId` / `WebhookSecret` | Stripe; validadas na subida (prefixo errado derruba a API ao iniciar) | Sim |
| `CloudinarySettings:CloudName` / `ApiKey` / `ApiSecret` | Cloudinary | Não |
| `VideoStorage:RootPath` | Pasta dos vídeos HLS (padrão `videos`; em produção, caminho absoluto fora da pasta do publish) | Não |
| `VideoStorage:FfmpegPath` / `FfprobePath` | Caminho dos executáveis (padrão: os do `PATH`) | Não |
| `VideoStorage:Preset` | Preset do ffmpeg (`veryfast` ... `slower`; mais lento = arquivo menor) | Não |
| `DataProtection:KeysPath` | Pasta das chaves que assinam o cookie de login (sem ela, num servidor sem home, todo restart desloga os usuários) | Não |

### Front-end (Vite)

| Variável | Arquivo | Descrição | Obrigatória |
|---|---|---|---|
| `VITE_APP_NAME` | `.env.development` / `.env.production` | Nome do site | Não |
| `VITE_API_URL` | `.env.development` / `.env.production` | Base da API (`/api/`, relativa) | Sim |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `.env.*.local` | Chave publicável do Stripe | Sim |
| `API_PROXY_TARGET` | `.env.development.local` | Endereço da API para o proxy do Vite em dev | Sim (em dev) |

> Tudo que começa com `VITE_` vai parar no JavaScript público. Nunca coloque segredos nessas variáveis.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="testes"></a>
## 🧪 Como rodar os testes

```bash
# Rodar todos os testes do back-end
dotnet test Course.slnx

# Rodar só uma classe de testes
dotnet test Course.slnx --filter "FullyQualifiedName~PaymentWebhookTests"

# Cobertura de testes (coverlet)
dotnet test Course.slnx --collect:"XPlat Code Coverage"

# Front-end: lint e checagem de tipos + build
cd src/client
npm i
npm run lint
npm run build
```

Os testes não precisam de banco nem de chaves do Stripe: usam **SQLite em memória** e um **gateway de pagamento fake**. São 44 testes cobrindo:

- **Webhooks:** pagamento aprovado vira Aluno; primeiro pagamento recusado não dá acesso; renovação recusada mantém o acesso enquanto o Stripe tenta de novo e remove quando as tentativas acabam; assinatura cancelada remove o papel (mas não se houver outra assinatura ativa)
- **Idempotência e ordem:** webhook duplicado processado uma única vez; evento antigo duplicado não desfaz o estado novo; eventos fora de ordem; falha no processamento não marca o evento como processado, e a nova tentativa funciona
- **Assinatura do webhook:** assinatura de outro segredo, payload alterado, assinatura ausente e versão de API diferente são rejeitados
- **Checkout:** novo cliente no Stripe para quem nunca assinou, reaproveitamento do cliente para ex-assinantes, e aluno ativo não consegue iniciar outro checkout
- **Gestão da assinatura:** pausar, retomar e cancelar, incluindo webhooks que chegam depois da ação

O CI (`.github/workflows/ci.yml`) roda os testes, o lint e o build a cada push.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>

---

<a id="limitacoes"></a>
## ⚠️ Limitações conhecidas do projeto

- **Tudo em uma única VM:** API, PostgreSQL e vídeos rodam na mesma máquina, um ponto único de falha que não escala horizontalmente. Não há rotina de backup do banco nem dos vídeos no repositório.
- **Vídeos no disco local, sem CDN:** o espaço da VM limita a quantidade de aulas, e todo o tráfego de vídeo passa pela API.
- **Fila de conversão em memória:** os vídeos são convertidos um de cada vez; se a API reiniciar durante uma conversão, a aula fica como *Failed* e o admin precisa reenviar o vídeo.
- **Proteção do vídeo é controle de acesso, não DRM:** o link não funciona para quem não está logado, mas um aluno logado ainda pode gravar a tela ou baixar os segmentos.
- **Deploy manual:** o CI publica as imagens Docker no GHCR, mas a VM roda um *publish* self-contained via systemd, atualizado à mão. Não há CD.
- **Testes concentrados em pagamentos:** cursos, módulos, aulas, autenticação e o front-end não têm testes automatizados (o front passa só por lint e checagem de tipos).
- **Funcionalidades ainda não implementadas:** recuperação de senha e confirmação de e-mail, reordenação de módulos e aulas, e progresso do aluno (aulas concluídas).
- **Um único plano:** não há planos diferentes, cupons nem compra avulsa de curso.
- **Autenticação só por cookie:** funciona para a web, mas um app mobile exigiria autenticação por token.
- **Cloudflare só como DNS:** o proxy do Cloudflare está desligado, então o site não usa o cache nem a proteção dele.

> Estas limitações são conhecidas e fazem parte do escopo atual do projeto.

<p align="right"><a href="#sumario">⬆️ Voltar ao sumário</a></p>
