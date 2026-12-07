# JAIF 2026 · API (Central dos Jogos)

API REST da **Central dos Jogos Acadêmicos do IF Baiano — JAIF 2026** (2ª edição, Campus Itapetinga).
Serve a programação das partidas, resultados, campi e pódios para o front-end, além de um painel
administrativo com autenticação por sessão e trilha de auditoria.

**Stack:** Node.js 20+ · Express 4 · Prisma 6 · SQLite (arquivo local)

---

## Sumário

- [Visão geral](#visão-geral)
- [Requisitos](#requisitos)
- [Como rodar](#como-rodar)
- [Banco de dados](#banco-de-dados)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [API pública](#api-pública)
- [API autenticada](#api-autenticada)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Segurança](#segurança)

---

## Visão geral

| Recurso | Descrição |
| --- | --- |
| Partidas | Dia, horário, modalidade, fase, confronto, local, status e placar |
| Campi | 12 campi participantes com quadro de medalhas |
| Pódios | Classificação por modalidade e alunos premiados |
| Usuários | Perfis `admin` e `editor` com sessão em cookie |
| Auditoria | Registro de ações administrativas (quem, o quê, quando, IP) |

O banco é um único arquivo **SQLite** (`data/jaif.db`): não precisa de servidor de banco,
o que facilita rodar a API na máquina do campus ou em hospedagens pequenas.

---

## Requisitos

- **Node.js 20 ou superior** (`node -v`)
- npm 10+

---

## Como rodar

```bash
# 1. Instale as dependências (o postinstall já gera o Prisma Client)
npm install

# 2. Crie o .env a partir do exemplo (e a pasta data/)
node scripts/ensure-env.mjs

# 3. Crie o banco e aplique as migrações
npm run db:deploy

# 4. Popule com os campi, a programação e os pódios
npm run db:seed

# 5. Suba a API em http://localhost:3001
npm run dev     # com --watch, para desenvolvimento
npm start       # execução simples
```

O **administrador inicial** é criado automaticamente na primeira execução com o banco vazio,
usando `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`. Depois disso, a gestão de
contas é feita pelo painel (`/admin/users`).

---

## Banco de dados

O schema fica em `prisma/schema.prisma` e as migrações em `prisma/migrations/` (histórico SQLite).
O banco é gravado em `data/jaif.db` (o caminho `file:../data/jaif.db` é relativo a `prisma/`).

| Comando | Quando usar |
| --- | --- |
| `npm run db:deploy` | Aplica as migrações num banco novo (primeira execução) |
| `npm run db:migrate` | Cria uma nova migração após alterar o schema (desenvolvimento) |
| `npm run db:seed` | Popula o banco a partir de `data/db.json` (ou cria os 12 campi) |
| `npm run db:studio` | Abre o Prisma Studio para inspecionar os dados |

O seed é idempotente: se já houver campi, ele não faz nada. Os dados do evento estão em
`data/db.json` (12 campi, 97 partidas e 24 pódios) e são carregados na primeira execução.

> **Histórico legado:** `prisma/migrations-postgres/` guarda as migrações da versão anterior em
> PostgreSQL. Elas não são aplicadas — ficam apenas como referência histórica.

---

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste:

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3001` | Porta HTTP da API |
| `NODE_ENV` | `development` | Em `production` a API também serve o build do front em `../frontend/dist` |
| `DATABASE_URL` | `file:../data/jaif.db` | Caminho do banco SQLite (relativo a `prisma/`) |
| `ADMIN_NAME` | `Organização JAIF 2026` | Nome do admin criado no primeiro uso |
| `ADMIN_EMAIL` | `admin@jaifbaiano.edu.br` | E-mail do admin inicial |
| `ADMIN_PASSWORD` | `jaif2026` | Senha do admin inicial |
| `SESSION_SECRET` | *(vazio)* | Segredo das sessões; se vazio usa a senha do admin como fallback |
| `SESSION_TTL_HOURS` | `8` | Validade da sessão, em horas |
| `CORS_ORIGIN` | *(vazio)* | Origem liberada no CORS, útil com front em outro domínio |

---

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Sobe a API com `--watch` |
| `npm start` | Sobe a API |
| `npm run db:deploy` | `prisma migrate deploy` |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Popula o banco (`scripts/seed.mjs`) |
| `npm run db:studio` | Prisma Studio |
| `npm run smoke` | Teste rápido dos principais endpoints |
| `npm run loadtest` | Carga simples sobre a API pública |

---

## API pública

Base: `http://localhost:3001/api` — sem autenticação, apenas leitura.

| Método | Rota | Retorno |
| --- | --- | --- |
| `GET` | `/public/schedule` | `{ matches: [...] }` com todas as partidas |
| `GET` | `/public/results` | `{ standings, podiums }` com o quadro de medalhas e os pódios |
| `GET` | `/public/campuses` | `{ campuses: [...] }` com os campi e suas medalhas |

Exemplo de partida:

```json
{
  "id": 1,
  "day": "10/12",
  "time": "08:00",
  "sport": "Futsal Masculino",
  "phase": "Fase de grupos",
  "teamA": "Guanambi",
  "teamB": "Itapetinga",
  "venue": "Ginásio Poliesportivo",
  "status": "scheduled",
  "scoreA": null,
  "scoreB": null
}
```

`status` pode ser `scheduled`, `live`, `finished` ou `cancelled`.

---

## API autenticada

Sessão em cookie (`jaif_session`). Todas as rotas administrativas exigem login.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | público | Autentica com e-mail e senha |
| `GET` | `/auth/me` | sessão | Devolve o usuário autenticado |
| `POST` | `/auth/logout` | sessão | Encerra a sessão |
| `GET` | `/admin/dashboard` | sessão | Números gerais do evento |
| `GET/POST/PUT/DELETE` | `/admin/matches` | sessão | Programação e placares |
| `GET/POST/PUT/DELETE` | `/admin/results` | sessão | Pódios por modalidade |
| `GET/POST/PUT/DELETE` | `/admin/campuses` | admin | Campi e delegações |
| `GET/POST/PUT/DELETE` | `/admin/users` | admin | Contas do painel |
| `GET` | `/admin/logs` | admin | Trilha de auditoria |

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"sua-senha"}' -c cookies.txt
```

A senha é guardada com **scrypt** (salt aleatório por usuário) e nunca é devolvida pela API.

---

## Estrutura do projeto

```
.
├── prisma/
│   ├── schema.prisma          # modelos: User, Campus, Match, Podium, AuditLog
│   ├── migrations/            # histórico SQLite aplicado por db:deploy
│   └── migrations-postgres/   # histórico antigo (referência, não aplicado)
├── scripts/
│   ├── ensure-env.mjs         # cria o .env a partir do exemplo
│   ├── seed.mjs               # popula campi, partidas e pódios
│   ├── smoke.mjs              # testes rápidos de endpoints
│   └── loadtest.mjs           # carga simples
├── data/                      # banco SQLite (ignorado pelo git) + db.json
└── src/
    ├── auth/                  # hash de senha, sessões e bootstrap do admin
    ├── config.js              # leitura das variáveis de ambiente
    ├── controllers/           # regras de cada rota (público, auth, admin)
    ├── db/prisma.js           # conexão e PRAGMAs do SQLite
    ├── middlewares/           # autenticação, segurança e erros
    ├── models/                # acesso aos dados via Prisma
    ├── routes/                # definição das rotas
    ├── services/audit.js      # trilha de auditoria
    ├── utils/                 # validação de campos e HTTP
    └── views/                 # formato de saída (nunca expõe hash de senha)
```

---

## Segurança

- Senhas com `scrypt` + salt e comparação em tempo constante.
- Sessões assinadas em cookie `HttpOnly`, com limite de tentativas de login por IP.
- Painel de usuários exclusivo para `admin`; o sistema nunca permite ficar sem administrador ativo.
- Trilha de auditoria para login e alterações administrativas.
- **Nunca** publique o arquivo `.env` — use variáveis de ambiente na hospedagem.

---

Instituto Federal de Educação, Ciência e Tecnologia Baiano — JAIF 2026 · Campus Itapetinga.
