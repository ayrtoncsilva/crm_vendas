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
- Trocar SQLite por MySQL (padrão ileva) — só mexe em `backend/db.js`.
- Adicionar regra de aprovação por valor (ex: acima de R$X precisa de segunda aprovação).
- Vincular `aprovador` ao gestor real do solicitante (`gestor_id`) em vez de papel fixo único.
- Notificação (WhatsApp/e-mail) quando uma requisição muda de status.
