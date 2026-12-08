# JAIF 2026 · Central dos Jogos

Site e painel administrativo dos Jogos Acadêmicos do IF Baiano — edição 2026, no Campus Itapetinga (9, 10 e 11 de dezembro).
O projeto tem duas partes: um SPA em React/Vite com a área pública e o painel, e uma API em Express com **Prisma ORM + SQLite**.
O conteúdo segue o Regulamento do JAIF 2026: jogos em **9, 10 e 11 de dezembro**, **8 modalidades e 10 provas**, com **12 campi participantes**.

> **Nota sobre a recuperação deste projeto**
>
> O código-fonte original foi apagado do computador sem estar versionado no Git. Esta versão foi **reconstruída a partir dos arquivos do site publicado**: o JavaScript já compilado, o CSS compilado e os assets. O JSX foi recuperado por engenharia reversa do bundle (componentes, textos e classes preservados), e nomes internos minificados (variáveis locais, parâmetros) continuam como estavam no bundle.
>
> O backend não existia no build publicado e foi **reescrito do zero** para atender às chamadas que o frontend já fazia. O CSS publicado foi mantido como está e complementado com as regras do painel que não vinham no build atual do site.
>
> Ou seja: o visual e o comportamento foram preservados, mas este não é o repositório original — é uma reconstrução funcional. Veja [Limitações](#limitações) no fim do arquivo.

## Stack

- **Frontend:** React 18, Vite 5, lucide-react e CSS compilado (Tailwind) do site publicado.
- **Backend:** Node.js 20+, Express 4, Prisma ORM 6 e SQLite; sessões por cookie assinado.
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
│   └── vite.config.js
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # modelos Campus, Match, Podium e User
│   │   └── migrations/       # migrações versionadas do SQLite
│   ├── data/                 # jaif.db e db.json legado (ignorados no Git)
│   ├── scripts/
│   │   ├── ensure-env.mjs     # cria backend/.env na primeira instalação
│   │   ├── seed.mjs           # migra o JSON legado ou cria os 12 campi
│   │   ├── smoke.mjs          # teste de fumaça da API
│   │   └── loadtest.mjs       # teste de carga
│   ├── src/
│   │   ├── auth/              # sessão/cookie, hash scrypt e admin inicial
│   │   ├── controllers/       # controllers públicos, de auth e do painel
│   │   ├── db/prisma.js       # cliente Prisma e inicialização do SQLite
│   │   ├── middlewares/       # autenticação, segurança e erros
│   │   ├── models/            # acesso a dados (Prisma)
│   │   ├── routes/            # rotas públicas, de autenticação e do painel
│   │   ├── utils/             # validação, erros e helpers
│   │   ├── views/             # serialização JSON das respostas
│   │   ├── app.js             # app Express
│   │   ├── config.js          # variáveis de ambiente
│   │   └── server.js          # inicialização HTTP
│   └── package.json
├── package.json              # scripts de conveniência
└── README.md
```

O backend segue **MVC**: os **models** concentram o acesso ao Prisma, os **controllers** tratam HTTP e validação, e as **views** transformam os registros nos JSONs consumidos pelo frontend. As rotas apenas ligam cada endpoint ao controller correspondente.

## Como rodar

Pré-requisitos: **Node.js 20+** (recomendado 22 ou 24) e npm.

```bash
# 1. instalar dependências, criar o .env, aplicar migrações e popular o banco
npm run setup

# 2. em um terminal, subir a API (http://localhost:3001)
npm run dev:backend

# 3. em outro terminal, subir o site (http://localhost:5173)
npm run dev:frontend
```

Abra **http://localhost:5173**. O Vite encaminha `/api` para o backend local (proxy configurado em `frontend/vite.config.js`).

O `setup` é idempotente: se `backend/.env` já existir, ele não é sobrescrito; se o banco já tiver campi, o seed não duplica os dados. Na primeira execução, o seed importa `backend/data/db.json` quando esse arquivo legado existe; caso contrário, cria os 12 campi do regulamento.

### Executando as etapas manualmente

```bash
npm install
node backend/scripts/ensure-env.mjs
npm --prefix backend install
npm run db:deploy
npm run db:seed
npm --prefix frontend install
```

### Painel e usuários

Na primeira execução com a tabela de usuários vazia, o servidor cria o administrador inicial com `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Depois disso, as contas são gerenciadas pelo próprio painel, na aba **Usuários** (visível apenas para administradores).

Credenciais padrão do primeiro acesso:

- e-mail: `admin@jaifbaiano.edu.br`
- senha: `jaif2026`

**Troque a senha em qualquer ambiente publicado**, preferencialmente pelo painel. Alterar `ADMIN_PASSWORD` depois que o usuário já foi criado não muda a senha no banco; o valor do arquivo `.env` serve apenas para o primeiro administrador. Se `ADMIN_PASSWORD` não for definido, o servidor avisa no console ao criar essa conta.

Perfis:

- **Administrador:** atualiza os dados e também cadastra, edita, desativa e exclui usuários.
- **Editor de dados:** atualiza programação, resultados e delegações; não vê a aba **Usuários** e recebe `403` nas rotas de gestão de contas.

O sistema impede que um administrador desative ou exclua a própria conta e exige pelo menos um administrador ativo. Contas desativadas ou excluídas perdem o acesso na requisição seguinte.

## Variáveis de ambiente

### Backend (`backend/.env`, veja `backend/.env.example`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3001` | Porta da API |
| `NODE_ENV` | `development` | Em `production`, liga cookie `Secure` e serve o build do frontend |
| `DATABASE_URL` | `file:../data/jaif.db` | Caminho do SQLite, relativo a `backend/prisma/schema.prisma` |
| `ADMIN_NAME` | `Organização JAIF 2026` | Nome do administrador inicial |
| `ADMIN_EMAIL` | `admin@jaifbaiano.edu.br` | E-mail do administrador inicial |
| `ADMIN_PASSWORD` | `jaif2026` | Senha do administrador inicial (defina uma forte) |
| `SESSION_SECRET` | vazio | Segredo dos cookies; se vazio, usa `ADMIN_PASSWORD` como fallback |
| `SESSION_TTL_HOURS` | `8` | Duração da sessão em horas |
| `CORS_ORIGIN` | vazio | Origem permitida quando o frontend fica em outro domínio |

### Frontend (`frontend/.env.local`, veja `frontend/.env.example`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | URL da API em produção (ex.: `https://api.exemplo.com/api`) |
| `API_PROXY_TARGET` | `http://localhost:3001` | Destino do proxy `/api` em desenvolvimento |

## Banco de dados e migrações

O banco fica em `backend/data/jaif.db` e é ignorado pelo Git. O Prisma usa o caminho de `DATABASE_URL`, relativo à pasta `backend/prisma/`.

```bash
# aplicar migrações já versionadas (produção e primeiro setup)
npm run db:deploy

# criar uma nova migração durante o desenvolvimento
npm run db:migrate -- --name nome_da_migracao

# popular o banco (só age se ainda não houver campi)
npm run db:seed

# abrir o Prisma Studio
npm run db:studio
```

Os modelos atuais são `User`, `Campus`, `Match` e `Podium`. O usuário guarda nome, e-mail normalizado, hash scrypt da senha, perfil (`admin` ou `editor`), situação e último acesso; a senha nunca é gravada em texto puro. O campus guarda as medalhas em colunas (`gold`, `silver`, `bronze`); o pódio tem unicidade por modalidade (sem diferenciar maiúsculas/minúsculas) e posição, e guarda o campus e os nomes da equipe daquela colocação. Excluir um campus remove os pódios vinculados em cascata.

### Dados legados

O antigo `backend/data/db.json` é lido **apenas** pelo seed, quando o banco SQLite ainda está vazio. Ele é mantido como snapshot para a migração e pode ser removido depois que os dados forem conferidos. O seed nunca sobrescreve um banco que já tenha campi.

### Backup

Com o servidor parado, copie `backend/data/jaif.db` (e, se existirem, os arquivos `-wal` e `-shm`) ou use `sqlite3 backend/data/jaif.db ".backup backup.db"`. Não copie apenas o `.db` com o servidor em execução e WAL ativo: parte das transações pode estar no `-wal`.

## API

Todas as rotas respondem JSON e ficam sob `/api`.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/health` | público | Status do servidor |
| GET | `/api/public/schedule` | público | Partidas (`{ matches }`) |
| GET | `/api/public/results` | público | Classificação e pódios (`{ standings, podiums }`) |
| GET | `/api/public/campuses` | público | Campi e situação (`{ campuses }`) |
| POST | `/api/auth/login` | público | Login (`{ email, password }`), grava cookie de sessão |
| GET | `/api/auth/me` | sessão | Usuário logado (inclui `role`) |
| POST | `/api/auth/logout` | público | Encerra a sessão (limpa o cookie) |
| GET | `/api/admin/summary` | sessão | Indicadores e partidas recentes |
| GET/POST | `/api/admin/matches` | sessão | Listar/criar partidas |
| PATCH/DELETE | `/api/admin/matches/:id` | sessão | Editar/excluir partida |
| GET/POST | `/api/admin/campuses` | sessão | Listar/criar campi |
| PATCH/DELETE | `/api/admin/campuses/:id` | sessão | Editar/excluir campus (remove pódios vinculados) |
| GET/PUT | `/api/admin/standings/:campusId` | sessão | Consultar/definir medalhas por campus |
| GET | `/api/admin/results` | sessão | Campi e pódios para o painel |
| GET | `/api/admin/podiums` | sessão | Listar pódios |
| POST | `/api/admin/podiums` | sessão | Criar/atualizar pódio (modalidade + posição, campus e equipe) |
| DELETE | `/api/admin/podiums/:id` | sessão | Remover pódio |
| GET/POST | `/api/admin/users` | admin | Listar/criar usuários |
| PATCH/DELETE | `/api/admin/users/:id` | admin | Editar/excluir usuário; `password` redefine a senha |

Em `/api/public/results`, os pódios vêm agrupados por modalidade: `{ modality, places: [{ position, campusId, campus, members }] }`, com `members` como lista de nomes da equipe.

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

## Testes

Com o backend rodando em `http://localhost:3001`:

```bash
npm run smoke
```

O script faz login, cria/edita/exclui partida e campus, define pódio, confere as rotas públicas e valida a listagem de usuários (sem expor hash de senha). Use `API_URL` (ou passe a URL como argumento) para apontar para outro servidor.

### Teste de carga

O script `backend/scripts/loadtest.mjs` usa apenas a biblioteca padrão do Node:

```bash
# leitura pública, níveis de concorrência e 8 s por nível
npm run loadtest -- --url http://localhost:3001 --levels 200,400,800 --duration 8

# cenários: public (padrão), admin ou write
npm run loadtest -- --scenario admin --levels 50,100
```

Use `--json` para saída legível por máquina e `--connect-warmup` para pré-abrir conexões antes de medir. O cenário `write` cria uma partida dedicada e a remove no fim. **Não rode o teste de carga contra produção sem autorização.**

## Build e deploy

```bash
npm run build
# Linux/macOS:
NODE_ENV=production npm start
# PowerShell:
$env:NODE_ENV="production"; npm start
```

Com `NODE_ENV=production`, o Express serve `frontend/dist` na mesma porta da API. O projeto não depende de plataformas serverless nem de armazenamento externo: basta um host Node.js com **disco persistente** para o arquivo SQLite.

### Requisitos para produção

- Node.js 20+ e as dependências instaladas com `npm run setup` (ou `npm ci` em cada pasta).
- Volume/disco persistente para `backend/data/jaif.db`; não use filesystem efêmero de função serverless.
- Uma instância da API (SQLite tem um único escritor) ou um volume compartilhado com cuidado. Para várias instâncias, o caminho natural é trocar o provider do Prisma para PostgreSQL.
- O client do Prisma é gerado no `postinstall`, que precisa das devDependencies. No build, instale com devDependencies (ou rode `npx prisma generate`) antes de podar o `node_modules`; em runtime, mantenha `@prisma/client`.
- `ADMIN_PASSWORD` forte para o primeiro administrador, `SESSION_SECRET` aleatório e HTTPS. Com frontend em outro domínio, defina `CORS_ORIGIN` e use HTTPS nos dois lados para o cookie `SameSite=None`.

**Frontend separado:** publique `frontend` (build `npm run build`, saída `dist`) em qualquer host estático, configure o fallback de SPA para `index.html` e defina `VITE_API_BASE_URL` apontando para a API. Nesse caso, defina `CORS_ORIGIN` no backend para o domínio do site.

## Dados e persistência

- Na primeira execução, o seed cria os 12 campi participantes do IF Baiano (todos como “Confirmada”, sem medalhas) ou importa o JSON legado. Ao iniciar a API com a tabela de usuários vazia, o administrador inicial é criado a partir do `.env`.
- Não há partidas nem pódios no seed inicial: eles são cadastrados pelo painel.
- O SQLite roda em modo WAL, com `busy_timeout` e chaves estrangeiras ativas. Ainda assim, é um banco de um escritor: adequado a uma edição pequena, não a escrita concorrente em escala.
- As sessões são cookies assinados e stateless; o servidor não guarda sessão em tabela, mas confere o usuário no banco a cada requisição para que desativação e mudança de perfil valham imediatamente.

## Limitações

- **Não é o código original.** O JSX foi recuperado do bundle minificado; nomes internos de variáveis e funções continuam abreviados (os componentes e arquivos têm nomes legíveis). Comentários originais e eventuais trechos não usados em produção não voltaram.
- O CSS é o arquivo compilado do site publicado (mais as regras do painel que faltavam no build atual). Alterações de estilo devem ser feitas por CSS adicional, não por classes Tailwind novas, a menos que você reintroduza o Tailwind no build.
- O backend foi reescrito a partir do contrato observado no frontend; detalhes internos do servidor original (por exemplo, banco usado por ele) são desconhecidos.
- O teste de fumaça cobre a API. O frontend não tem testes automatizados; a validação foi visual e funcional (login, painel, cadastro de partidas, delegações, gestão de usuários/perfis e páginas públicas).
- SQLite não é indicado para várias instâncias da API escrevendo no mesmo arquivo. Para escala horizontal, migre o datasource do Prisma para PostgreSQL.
- A foto usada no card de Basquete 3x3 é de [Unsplash](https://unsplash.com/photos/1546519638-68e109498ffc) (licença livre para uso). As demais imagens vieram do build publicado.
