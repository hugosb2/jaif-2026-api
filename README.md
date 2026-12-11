# JAIF 2026 — API

API da Central dos Jogos do JAIF 2026 (Express + Prisma). Serve a programação das partidas,
os resultados e o painel administrativo consumido pelo site.

O pódio e o quadro de medalhas **não são digitados**: eles são calculados a partir do placar
das partidas (`backend/src/services/scoring.js`). O painel serve apenas para registrar os
placares e os nomes das equipes que subiram ao pódio.

## Como o pódio é calculado

- Prova com final registrada: campeão = vencedor da final; vice = perdedor da final; 3º lugar =
  vencedor da disputa de 3º lugar (ou o perdedor da semifinal, quando não houver essa disputa).
- Prova sem final (fase de grupos/chaves): 1º, 2º e 3º pela classificação — vitória 2 pontos,
  empate 1, desempate por saldo, tentos marcados e nome do campus.
- Cada colocação vale ouro (1º), prata (2º) e bronze (3º) no quadro de medalhas.
- Modalidades que o placar não decide (xadrez) e provas com empate registrado continuam
  usando o pódio informado pela organização.
- WO: a equipe que não se apresentou perde a partida. Com WO nas duas equipes (WO duplo)
  ninguém vence — as duas contam derrota — e a prova não distribui medalha naquele momento.

## Pódio manual ou automático

Em **Resultados → Pódio** o painel escolhe a origem do pódio (chave `podium.mode`):

- **Automático** (padrão): 1º, 2º e 3º saem do placar. Se o placar não decide a prova
  (final com WO duplo, empate sem desempate, xadrez), dá para informar à mão **só aquela
  prova** — o pódio manual da prova substitui o calculado;
- **Manual**: só vale o pódio digitado; a coluna mostra o que ainda falta informar.

O pódio de cada prova vai ao site em `GET /api/public/results` (`podiums`, `podiumMode`)
e só aparece lá quando existe resultado (calculado ou informado).

## Rotas principais

- `GET /api/public/results` — quadro de medalhas, pódios (com nomes das equipes) e partidas encerradas.
- `GET /api/public/schedule` — programação completa.
- `GET /api/public/campuses` — delegações.
- `POST /api/admin/podiums` — salva a equipe de um campus que já está no pódio do placar.

## Desenvolvimento

```bash
cd backend
npm install
npm run dev
```

O banco local é SQLite (`backend/data/jaif.db`). Teste rápido de fumaça:

```bash
cd backend
node scripts/smoke.mjs http://localhost:3999
```

## Site

O front-end fica em [hugosb2/jaif-2026-web](https://github.com/hugosb2/jaif-2026-web).