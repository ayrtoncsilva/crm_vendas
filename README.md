# Compras Internas — MVP

Sistema de requisição de compras internas: **Requisição → Aprovação → Pedido**, com login e papéis (solicitante, aprovador, comprador).

## Estrutura
```
backend/    Node.js + Express + SQLite (better-sqlite3)
frontend/   React + Vite
```

## Como rodar

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
Sobe em `http://localhost:3333`. Na primeira execução ele cria o arquivo `compras.db` (SQLite) e popula com usuários e requisições de exemplo.

### 2. Frontend
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
Sobe em `http://localhost:5173` (já com proxy configurado pra `/api` → backend).

## Usuários de teste
Senha para todos: `123456`

| Email | Papel |
|---|---|
| richard@ileva.com | solicitante |
| thiago@ileva.com | solicitante |
| alison@ileva.com | aprovador |
| gustavo@ileva.com | comprador |

## Como funciona o controle de papéis
- Cada usuário tem um `role` fixo na tabela `usuarios` (`solicitante`, `aprovador`, `comprador`).
- O login gera um JWT com `id`, `nome` e `role` embutidos.
- Toda ação sensível (aprovar, rejeitar, gerar pedido, receber) é validada **no backend** pelo middleware `somenteRole(...)` — mesmo que alguém manipule o frontend, a API recusa a ação se o papel não bater.
- Solicitante só vê as próprias requisições; aprovador e comprador veem o quadro completo (pra dar visibilidade do fluxo).

## Próximos passos sugeridos
- Adicionar regra de aprovação por valor (ex: acima de R$X precisa de segunda aprovação).
- Vincular `aprovador` ao gestor real do solicitante (`gestor_id`) em vez de papel fixo único.
- Notificação (WhatsApp/e-mail) quando uma requisição muda de status.

## Banco de dados (Turso)
O backend usa `@libsql/client`. Se `TURSO_DATABASE_URL` estiver definida no `.env`, ele conecta no Turso;
caso contrário, cai para um arquivo SQLite local (`backend/compras.db`). Variáveis usadas (veja `backend/.env.example`):

```
TURSO_DATABASE_URL=libsql://seu-banco.turso.io
TURSO_AUTH_TOKEN=...        # cole só o JWT, sem prefixo "libsql:"
JWT_SECRET=...              # valor aleatório, usado para assinar os tokens de login
PORT=3333                   # só usado localmente
```

## Deploy na Vercel
O repositório não tem um `package.json` na raiz — `frontend/` e `backend/` são publicados como **dois projetos Vercel separados**, ambos apontando para este mesmo repositório do GitHub.

### 1. Backend (API serverless)
- Novo projeto na Vercel → **Root Directory**: `backend`.
- O backend roda como função serverless (`backend/api/index.js`, com `backend/vercel.json` redirecionando todas as rotas pra ela) — não precisa configurar Build Command nem Output Directory.
- Em **Settings → Environment Variables**, adicione `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` e `JWT_SECRET` (os mesmos valores do seu `backend/.env`).
- Depois do deploy, anote a URL gerada (ex: `https://compras-api.vercel.app`).

### 2. Frontend
- Novo projeto na Vercel → **Root Directory**: `frontend`.
- Framework Preset: **Vite** (Build Command `npm run build`, Output Directory `dist`).
- Em **Settings → Environment Variables**, adicione `VITE_API_URL` apontando pra API do passo anterior, incluindo o `/api` no final: `https://compras-api.vercel.app/api`.

Se o projeto Vercel que já existe (`crm_vendas`) estiver com um *Build Command* travado em `react-scripts build` (erro comum quando o projeto foi criado antes para outro app), edite isso em **Settings → Build & Development Settings** antes de tentar de novo — do contrário ele ignora a configuração acima.
