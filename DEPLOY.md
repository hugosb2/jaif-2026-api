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

## Pódio manual (opcional)

Em **Resultados → Pódio** o painel escolhe a origem do pódio das provas:

- **Automático** (padrão): 1º, 2º e 3º vêm do placar. Se o placar não decide a
  prova (final com WO duplo, empate sem desempate, xadrez), informe à mão **só
  aquela prova** — o pódio manual da prova substitui o calculado, sem virar o
  modo do resto do evento;
- **Manual**: só vale o pódio digitado; a lista mostra o que falta informar.

A escolha fica na tabela `Setting` (chave `podium.mode`) e o pódio digitado na
tabela `PodiumEntry` — criada pela migração `add_podium_entry`. É o `npx prisma
migrate deploy` do passo 3 que cria a tabela; sem ele a API sobe falhando em
toda consulta de pódio.

O pódio vai ao site em `GET /api/public/results` (`podiums`, `podiumMode`), com
`source: "auto" | "manual"` em cada prova. Só aparecem as provas que já têm
pódio — sem pódio, a seção não é exibida.

## Placar WO

O placar de cada equipe aceita número **ou** `WO` (no painel é o checkbox de WO
de cada lado). O WO só vale depois que a partida está **Encerrada** — marcar WO
e salvar sem encerrar só deixa o placar em branco.

- **Uma equipe ausente:** marque `WO` só nesse lado e deixe o placar da outra em
  branco. A vitória vai para a equipe presente e o site mostra `WO` no lugar do
  placar.
- **Duas equipes ausentes (WO duplo):** marque `WO` nos dois lados e encerre a
  partida. Ninguém vence — as duas equipes contam derrota na classificação,
  sem tentos — e **a prova não distribui ouro, prata nem bronze** naquele momento.
  Como não há campeão, o site mostra `WO` no centro do placar e, se for uma final,
  fica sem medalha — para decidir à mão, informe o pódio manual daquela prova em
  **Resultados → Pódio**.

⚠️ O site ainda não desenha o `WO` duplo como "WO / WO": ele testa `woA || woB`
e mostra um `WO` só. Funcionalmente o resultado está certo (está nos dados), mas
a apresentação do placar precisa de ajuste no front (`hugosb2/jaif-2026-web`).

Os campos novos `woA`/`woB` vêm da migração `add_match_wo`, então o
`npx prisma migrate deploy` do passo 3 precisa rodar de novo.

## Backup e restauração das partidas

O estado real das partidas foi fotografado em
`backend/scripts/backups/matches-2026-12-10.json` (93 partidas, com placares e
status). Ele é versionado, então chega junto no `git pull`.

- `npm run db:snapshot -- --from-api https://api.jaif2026.com.br/api/public/schedule`
  regrava o snapshot com o estado atual (sem `--from-api`, lê o banco local);
- `npm run db:backup -- --dir /var/www/jaif/backups` grava o **banco inteiro** em
  JSON (delegações, usuários sem senha, partidas, galeria, configurações, pódios
  manuais e últimos 300 registros de auditoria). Só lê — use antes de migração;
- `npm run db:official` **usa esse snapshot como rede de segurança**: se o banco
  estiver vazio (ou uma migração recriar tudo), os placares voltam do snapshot.
- Para voltar exatamente ao estado do snapshot:

```bash
npm run db:restore -- --dry-run   # confere
npm run db:restore                # aplica (substitui as partidas pelo snapshot)
```

  Para um snapshot específico: `npm run db:restore -- scripts/backups/<arquivo>.json`.

