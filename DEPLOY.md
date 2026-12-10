# Deploy da tabela oficial (JAIF 2026)

Este guia atualiza a API e o site no servidor (`/var/www/jaif`) e repopula a
programação com a tabela oficial de 93 jogos, **sem apagar placares já lançados**.

O script de sincronização não apaga mais tudo: ele casa cada jogo oficial com o
que já existe (dia + horário + modalidade + equipes). Jogo que casa mantém o
placar; jogo oficial ausente é criado; jogo antigo sem placar é removido; jogo
antigo com placar é preservado e listado no final. Antes de mexer, grava backup
em `backend/data/backups/`.

## 1. Reconhecer o terreno

```bash
ls -la /var/www/jaif
git -C /var/www/jaif/api rev-parse --is-inside-work-tree && git -C /var/www/jaif/api log --oneline -1
systemctl list-units --type=service | grep -i jaif; pm2 ls 2>/dev/null
grep -rn "root\|proxy_pass" /etc/nginx/sites-enabled/ | grep -i jaif
```

O ideal é: `api` é clone git, existe um serviço (systemd ou pm2) rodando a API e
o nginx serve o `dist` do front. Anote os caminhos e o nome do serviço.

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

Se `api` **não** for clone git, copie estes arquivos do repositório
`jaif-2026-api` e pule o `git pull`:

- `backend/scripts/official-schedule.mjs`
- `backend/scripts/sync-official.mjs`
- `backend/src/models/match.model.js`
- `backend/src/controllers/admin/match.controller.js`

## 4. Conferir o plano (não grava nada)

```bash
npm run db:official -- --dry-run
```

Esperado, com o banco de produção atual (97 jogos, 2 com placar):

```
criadas: 91 · atualizadas: ~2 · removidas: 95
placares mantidos: 2
tabela reconciliada: 93 partida(s) no banco
```

Os dois placares que devem sobreviver:

- `10/12 07:30 Vôlei de Praia Masculino — Itapetinga 2 x 1 Guanambi`
- `10/12 08:00 Futsal Masculino — Guanambi 7 x 1 Itapetinga`

## 5. Aplicar

```bash
npm run db:official
```

No fim deve dizer `tabela reconciliada: 93 partida(s)` e listar os 2 placares
como mantidos. Se algum jogo com placar aparecer com `!` (fora da tabela),
**não apague**: copie a linha e avise.

## 6. Rebuild do front

O front (repositório `jaif-2026-web`) passou a ter o dia 09/12 e a tarde com os
placeholders oficiais, então precisa ser reconstruído:

```bash
cd /var/www/jaif/frontend
git pull
npm ci
VITE_API_BASE_URL=https://api.jaif2026.com.br/api npm run build
```

A variável é obrigatória: sem ela o site chama `/api` no domínio principal e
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

No site: três abas de dia (09/12 com “credenciamento e abertura”), 10/12 com 55
jogos, a tarde mostrando “Perdedor Jg 01 x Catu”, e os dois placares ainda em
Resultados.

## Rollback

```bash
cd /var/www/jaif/api
cp data/jaif.db.bak-<data> data/jaif.db
git checkout <commit-anterior>
systemctl restart jaif-api
```

## Referências

- Tabela oficial: https://jaif2026.netlify.app/
- API: https://api.jaif2026.com.br/api/public/schedule
