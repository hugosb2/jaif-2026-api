# JAIF 2026 · Central dos Jogos

Site e painel administrativo dos Jogos Acadêmicos do IF Baiano — edição 2026, no Campus Itapetinga (9, 10 e 11 de dezembro).
O projeto tem duas partes: um SPA em React/Vite com a área pública e o painel, e uma API em Express que guarda os dados em um arquivo JSON.
O conteúdo segue o Regulamento do JAIF 2026: jogos em **9, 10 e 11 de dezembro**, **8 modalidades e 10 provas**, com **12 campi participantes**.

> **Nota sobre a recuperação deste projeto**
>
> O código-fonte original foi apagado do computador sem estar versionado no Git. Esta versão foi **reconstruída a partir dos arquivos publicados na Vercel**: o JavaScript já compilado do site, o CSS compilado e os assets. O JSX foi recuperado por engenharia reversa do bundle (componentes, textos e classes preservados), e nomes internos minificados (variáveis locais, parâmetros) continuam como estavam no bundle.
>
> O backend não existia no build publicado (a Vercel só tinha o frontend estático) e foi **reescrito do zero** para atender às chamadas que o frontend já fazia. O CSS publicado foi mantido como está e complementado com as regras do painel que não vinham no build atual do site.
>
> Ou seja: o visual e o comportamento foram preservados, mas este não é o repositório original — é uma reconstrução funcional. Veja [Limitações](#limitações) no fim do arquivo.

## Stack

- **Frontend:** React 18, Vite 5, lucide-react e CSS compilado (Tailwind) do site publicado.
- **Backend:** Node.js 20+, Express 4, armazenamento em JSON (arquivo local ou Vercel Blob) e sessões por cookie assinado.
- **Conteúdo:** em português (pt-BR), dados de 12 campi participantes do IF Baiano.

## Estrutura

```
jaif-2026/
├── frontend/
│   ├── public/               # imagens, logo e ícones
│   ├── src/
│   │   ├── components/       # componentes públicos e do painel
│   │   ├── data/             # constantes (modalidades, dias, navegação)
│   │   ├── lib/api.js        # cliente HTTP da API
│   │   ├── pages/            # Home, Login, Admin
│   │   ├── styles/index.css  # CSS compilado do site (não editar à mão)
│   │   ├── main.jsx
│   │   └── root.jsx          # roteamento por history API
│   ├── index.html
│   ├── vercel.json           # fallback de SPA para deploy estático separado
│   └── vite.config.js
├── backend/
│   ├── data/                 # db.json gerado no primeiro start (ignorado no Git)
│   ├── scripts/smoke.mjs     # teste de fumaça da API
│   ├── src/
│   │   ├── auth.js           # login, hash scrypt, sessões e cookie
│   │   ├── config.js         # variáveis de ambiente
│   │   ├── db.js             # seed, leitura/gravação e consultas
│   │   ├── http.js           # erros, validação e helpers
│   │   ├── server.js         # app Express
│   │   └── routes/           # rotas públicas, de autenticação e do painel
│   └── package.json
├── api/
│ └── index.js # Vercel Function que expõe a API
├── package.json              # scripts de conveniência
├── vercel.json # build e rewrites do SPA + API na Vercel
└── README.md
```

## Como rodar

Pré-requisitos: **Node.js 20+** (recomendado 22 ou 24) e npm.

```bash
# 1. instalar as dependências dos dois projetos
npm run setup

# 2. copiar as variáveis do backend (opcional para desenvolvimento)
cp backend/.env.example backend/.env   # no PowerShell: Copy-Item backend/.env.example backend/.env

# 3. em um terminal, subir a API (http://localhost:3001)
npm run dev:backend

# 4. em outro terminal, subir o site (http://localhost:5173)
npm run dev:frontend
```

Abra **http://localhost:5173**. O Vite encaminha `/api` para o backend local (proxy configurado em `frontend/vite.config.js`).

### Painel administrativo

Acesse **http://localhost:5173/login** com as credenciais padrão:

- e-mail: `admin@jaifbaiano.edu.br`
- senha: `jaif2026`

Esses valores vêm de `ADMIN_EMAIL` e `ADMIN_PASSWORD`. **Troque a senha em qualquer ambiente publicado.** Se `ADMIN_PASSWORD` não for definido, o servidor avisa no console ao iniciar.

## Variáveis de ambiente

### Backend (`backend/.env`, veja `backend/.env.example`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3001` | Porta da API |
| `NODE_ENV` | `development` | Em `production`, liga cookie `Secure` e serve o build do frontend |
| `ADMIN_NAME` | `Organização JAIF 2026` | Nome exibido no painel |
| `ADMIN_EMAIL` | `admin@jaifbaiano.edu.br` | E-mail de login |
| `ADMIN_PASSWORD` | `jaif2026` | Senha de login (defina uma forte) |
| `SESSION_TTL_HOURS` | `8` | Duração da sessão em horas |
| `DATA_DIR` | `backend/data` | Pasta do `db.json` |
| `CORS_ORIGIN` | vazio | Origem permitida quando o frontend fica em outro domínio |

### Frontend (`frontend/.env.local`, veja `frontend/.env.example`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | URL da API em produção (ex.: `https://api.exemplo.com/api`) |
| `API_PROXY_TARGET` | `http://localhost:3001` | Destino do proxy `/api` em desenvolvimento |

## API

Todas as rotas respondem JSON e ficam sob `/api`.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/health` | público | Status do servidor |
| GET | `/api/public/schedule` | público | Partidas (`{ matches }`) |
| GET | `/api/public/results` | público | Classificação e pódios (`{ standings, podiums }`) |
| GET | `/api/public/campuses` | público | Campi e situação (`{ campuses }`) |
| POST | `/api/auth/login` | público | Login (`{ email, password }`), grava cookie de sessão |
| GET | `/api/auth/me` | sessão | Admin logado |
| POST | `/api/auth/logout` | sessão | Encerra a sessão |
| GET | `/api/admin/summary` | sessão | Indicadores e partidas recentes |
| GET/POST | `/api/admin/matches` | sessão | Listar/criar partidas |
| PATCH/DELETE | `/api/admin/matches/:id` | sessão | Editar/excluir partida |
| GET/POST | `/api/admin/campuses` | sessão | Listar/criar campi |
| PATCH/DELETE | `/api/admin/campuses/:id` | sessão | Editar/excluir campus (remove pódios vinculados) |
| GET/PUT | `/api/admin/standings/:campusId` | sessão | Consultar/definir medalhas por campus |
| GET | `/api/admin/results` | sessão | Campi e pódios para o painel |
| GET | `/api/admin/podiums` | sessão | Listar pódios |
| POST | `/api/admin/podiums` | sessão | Criar/atualizar pódio (modalidade + posição) |
| DELETE | `/api/admin/podiums/:id` | sessão | Remover pódio |

Em /api/public/results, os pódios vêm agrupados por modalidade: `{ modality, places: [{ position, campusId, campus }] }`.

Formato de partida:

```json
{
  "id": 1,
  "day": "09/12",
  "time": "08:00",
  "sport": "Futsal",
  "phase": "Grupo A",
  "teamA": "Itapetinga",
  "teamB": "Catu",
  "venue": "Campus Itapetinga",
  "status": "scheduled",
  "scoreA": null,
  "scoreB": null
}
```

`status` é um de `scheduled`, `live`, `finished` ou `cancelled`.

### Teste de fumaça

Com o backend rodando em `http://localhost:3001`:

```bash
npm run smoke
```

O script faz login, cria/edita/exclui partida e campus, define pódio e confere as rotas públicas. Use `API_URL` (ou passe a URL como argumento) para apontar para outro servidor.

## Build e deploy

```bash
npm run build # gera frontend/dist
npm start # localmente, com NODE_ENV=production a API também serve o SPA
```

### Produção na Vercel (API + padrão SPA)

O projeto raiz está pronto para a Vercel, com frontend estático e API no mesmo domínio:

- `api/index.js` expõe o Express como Vercel Function; `vercel.json` manda todo `/api/*` para ela e o restante para o SPA.
- O banco JSON é gravado no **Vercel Blob** (variável `BLOB_READ_WRITE_TOKEN`). Sem esse token, a API grava em `backend/data/db.json`.
- As sessões são cookies assinados com `SESSION_SECRET` (ou com `ADMIN_PASSWORD` como fallback), então continuam válidas entre instâncias serverless.

Deploy:

```bash
vercel link # uma vez, vinculando a pasta raiz ao projeto
vercel --prod
```

Antes de publicar, defina nas Environment Variables da Vercel: `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `SESSION_SECRET`. O Blob store conectado ao projeto injeta `BLOB_READ_WRITE_TOKEN` automaticamente. O login padrão, sem variáveis, é `admin@jaifbaiano.edu.br` / `jaif2026`.

O Blob é *last-write-wins*: com vários administradores editando ao mesmo tempo, a última gravação vence.

**Frontend separado (Vercel/estático):** publique `frontend` (build `npm run build`, saída `dist`) e configure `VITE_API_BASE_URL` apontando para a API. Nesse caso, defina `CORS_ORIGIN` no backend para o domínio do site. Use HTTPS nos dois lados para o cookie `SameSite=None` funcionar em domínios diferentes.

## Dados e persistência

- Na primeira execução, `backend/data/db.json` é criado com os 12 campi participantes do IF Baiano (todos como “A confirmar”, sem medalhas).
- Não há partidas nem pódios no seed: eles são cadastrados pelo painel.
- A gravação é atômica (arquivo temporário + rename), mas o armazenamento em arquivo é adequado a uma edição pequena — não é um banco concorrente.
- Em produção na Vercel, os dados ficam no Vercel Blob e as sessões são cookies assinados; no modo local, os dados ficam em arquivo e a sessão em memória.

## Limitações

- **Não é o código original.** O JSX foi recuperado do bundle minificado; nomes internos de variáveis e funções continuam abreviados (os componentes e arquivos têm nomes legíveis). Comentários originais e eventuais trechos não usados em produção não voltaram.
- O CSS é o arquivo compilado do site publicado (mais as regras do painel que faltavam no build atual). Alterações de estilo devem ser feitas por CSS adicional, não por classes Tailwind novas, a menos que você reintroduza o Tailwind no build.
- O backend foi reescrito a partir do contrato observado no frontend; detalhes internos do servidor original (por exemplo, banco usado por ele) são desconhecidos.
- O teste de fumaça cobre a API. O frontend não tem testes automatizados; a validação foi visual e funcional (login, painel, cadastro de partidas, delegações e páginas públicas).
- A foto usada no card de Basquete 3x3 é de [Unsplash](https://unsplash.com/photos/1546519638-68e109498ffc) (licença livre para uso). As demais imagens vieram do build publicado.