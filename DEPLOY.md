# Deploy da tabela oficial (JAIF 2026)

Este guia atualiza a API e o site no servidor (`/var/www/jaif`) e repopula a
programaÃ§Ã£o com a tabela oficial de 93 jogos, **sem apagar placares jÃ¡ lanÃ§ados**.

O script de sincronizaÃ§Ã£o nÃ£o apaga mais tudo: ele casa cada jogo oficial com o
que jÃ¡ existe (dia + horÃ¡rio + modalidade + equipes). Jogo que casa mantÃ©m o
placar; jogo oficial ausente Ã© criado; jogo antigo sem placar Ã© removido; jogo
antigo com placar Ã© preservado e listado no final. Antes de mexer, grava backup
em `backend/data/backups/`.

## 1. Reconhecer o terreno

```bash
ls -la /var/www/jaif
git -C /var/www/jaif/api rev-parse --is-inside-work-tree && git -C /var/www/jaif/api log --oneline -1
systemctl list-units --type=service | grep -i jaif; pm2 ls 2>/dev/null
grep -rn "root\|proxy_pass" /etc/nginx/sites-enabled/ | grep -i jaif
```

O ideal Ã©: `api` Ã© clone git, existe um serviÃ§o (systemd ou pm2) rodando a API e
o nginx serve o `dist` do front. Anote os caminhos e o nome do serviÃ§o.

## 2. Backup do banco

```bash
cd /var/www/jaif/api
cp data/jaif.db "data/jaif.db.bak-$(date +%F-%H%M)"
```

## 3. Atualizar a API

```bash
cd /var/www/jaif/api
git pull
npm ci --include=dev
npx prisma migrate deploy
```

Se `api` **nÃ£o** for clone git, copie estes arquivos do repositÃ³rio
`jaif-2026-api` e pule o `git pull`:

- `backend/scripts/official-schedule.mjs`
- `backend/scripts/sync-official.mjs`
- `backend/src/models/match.model.js`
- `backend/src/controllers/admin/match.controller.js`

## 4. Conferir o plano (nÃ£o grava nada)

```bash
npm run db:official -- --dry-run
```

Esperado, com o banco de produÃ§Ã£o atual (97 jogos, 2 com placar):

```
criadas: 91 Â· atualizadas: ~2 Â· removidas: 95
placares mantidos: 2
tabela reconciliada: 93 partida(s) no banco
```

Os dois placares que devem sobreviver:

- `10/12 07:30 VÃ´lei de Praia Masculino â€” Itapetinga 2 x 1 Guanambi`
- `10/12 08:00 Futsal Masculino â€” Guanambi 7 x 1 Itapetinga`

## 5. Aplicar

```bash
npm run db:official
```

No fim deve dizer `tabela reconciliada: 93 partida(s)` e listar os 2 placares
como mantidos. Se algum jogo com placar aparecer com `!` (fora da tabela),
**nÃ£o apague**: copie a linha e avise.

## 6. Rebuild do front

O front (repositÃ³rio `jaif-2026-web`) passou a ter o dia 09/12 e a tarde com os
placeholders oficiais, entÃ£o precisa ser reconstruÃ­do:

```bash
cd /var/www/jaif/frontend
git pull
npm ci
VITE_API_BASE_URL=https://api.jaif2026.com.br/api npm run build
```

A variÃ¡vel Ã© obrigatÃ³ria: sem ela o site chama `/api` no domÃ­nio principal e
fica sem dados.

Antes de rebuildar, confirme de onde o nginx serve o site (o `dist` precisa ser
este mesmo):

```bash
grep -rn "root " /etc/nginx/sites-enabled/ | grep -i jaif
```

## 7. Reiniciar e verificar

```bash
systemctl restart jaif-api        # ou: pm2 restart <nome>
curl -s https://api.jaif2026.com.br/api/health
curl -s https://api.jaif2026.com.br/api/public/schedule | grep -o '"id":' | wc -l
curl -s https://api.jaif2026.com.br/api/public/schedule | grep -o 'Perdedor Jg\|Vencedor Jg' | wc -l
```

Esperado: `93` no primeiro contador e `39` no segundo.

No site: trÃªs abas de dia (09/12 com â€œcredenciamento e aberturaâ€), 10/12 com 55
jogos, a tarde mostrando â€œPerdedor Jg 01 x Catuâ€, e os dois placares ainda em
Resultados.

## Rollback

```bash
cd /var/www/jaif/api
cp data/jaif.db.bak-<data> data/jaif.db
git checkout <commit-anterior>
systemctl restart jaif-api
```

## ReferÃªncias

- Tabela oficial: https://jaif2026.netlify.app/
- API: https://api.jaif2026.com.br/api/public/schedule

## Quadro de medalhas manual (opcional)

Em **Resultados → Medalhas** existe agora um seletor `Automático / Manual`:

- **Automático** (padrão): ouro, prata e bronze saem do placar das partidas;
- **Manual**: os números são digitados um a um por delegação e o site passa a
  exibir exatamente esses valores, independente do placar.

A escolha fica gravada na tabela `Setting` (chave `medals.mode`), criada pela
migração `add_setting` — por isso o `npx prisma migrate deploy` do passo 3 é
obrigatório antes de usar o painel.

## Placar WO

Em **Resultados → Placares** o campo de placar aceita número **ou** `WO`:

- digite `WO` no placar da equipe que **não se apresentou** e deixe o outro em
  branco; a vitória vai para a equipe presente, a partida entra como **Encerrada**
  e o site mostra `WO` no lugar do placar;
- no quadro de medalhas o WO conta como vitória para quem se apresentou;
- a API recusa WO nas duas equipes (400).

Os campos novos `woA`/`woB` vêm da migração `add_match_wo`, então o
`npx prisma migrate deploy` do passo 3 precisa rodar de novo.

## Backup e restauração das partidas

O estado real das partidas foi fotografado em
`backend/scripts/backups/matches-2026-12-10.json` (93 partidas, com placares e
status). Ele é versionado, então chega junto no `git pull`.

- `npm run db:snapshot -- --from-api https://api.jaif2026.com.br/api/public/schedule`
  regrava o snapshot com o estado atual (sem `--from-api`, lê o banco local);
- `npm run db:official` **usa esse snapshot como rede de segurança**: se o banco
  estiver vazio (ou uma migração recriar tudo), os placares voltam do snapshot.
- Para voltar exatamente ao estado do snapshot:

```bash
npm run db:restore -- --dry-run   # confere
npm run db:restore                # aplica (substitui as partidas pelo snapshot)
```

  Para um snapshot específico: `npm run db:restore -- scripts/backups/<arquivo>.json`.

