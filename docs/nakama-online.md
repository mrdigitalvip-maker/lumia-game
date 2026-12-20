# Terras da Aurora online — arquitetura Nakama (fase online, nada plugado)

**Decisão do Bruno (2026-12-20):** online só depois — "o app não tá
pronto pra fazer isso". Este documento deixa a arquitetura pronta sem
plugar nada no jogo, sem servidor e sem custo. Hospedagem só na fase
online, com aprovação dele. Nada de simulação disfarçada de online:
quando ligar, é presença real ou não é.

## Por que Nakama

Open-source (Heroic Labs), self-host sem conta/cadastro para
desenvolver, um binário + Postgres. Cobre exatamente o que as Terras
da Aurora pedem: presença, jogadores se encontrando, grupos/clãs,
chat, eventos, contratos, mercado e multiplayer autoritativo.

## Mapeamento jogo → Nakama

| LUMIA (Terras da Aurora) | Nakama |
|---|---|
| Entrar no mundo / presença | sessão + `status`/presence, match por região |
| Jogadores se vendo e andando | match autoritativo (tick no servidor, posição validada) |
| Regiões (Vale, Distrito, Castelo, Claustro) | matches/partições por região + handoff |
| Grupos e clãs | Groups/Clans nativos (papéis, convites) |
| Chat de região/grupo | channels (room/group/DM) |
| Contratos/missões por lugar | storage + RPC do servidor (recompensa validada) |
| Construção persistente em lotes | storage objects por lote, dono + permissões |
| Mercado entre jogadores | RPC transacional no servidor (anti-duplicação) |
| Eventos (festa, chefe, noite) | leaderboards/torneios + matches de evento |
| Progressão (XP, feitos, inventário) | storage do jogador, servidor como fonte da verdade |
| Ciclo dia/tarde/noite | relógio do servidor (todos veem o mesmo céu) |

## Cliente (quando a fase abrir)

- SDK JS oficial do Nakama vendorizado local (como o PixiJS), sem CDN.
- O jogo atual continua jogável offline/single-player; online é uma
  camada: entrar nas Terras com presença real, nomes sobre os ronins,
  chat mínimo, sem quebrar missões locais.
- Personalização (nome/estilo/cores/acessório) e progressão locais
  migram para a conta do jogador no servidor.

## Servidor (só com aprovação e custo claro)

1. Desenvolvimento: Nakama + Postgres locais (Docker), custo zero.
2. Teste com amigos: hospedagem barata/gratuita avaliada na época,
   com número apresentado ao Bruno antes de qualquer cobrança.
3. Produção: servidor autoritativo (anti-trapaça), backups do
   Postgres, região perto do Brasil para latência baixa.

## Ordem de execução da fase online

1. Presença + encontro (ver o outro andando) — prova mínima real.
2. Chat de região + grupos/clãs.
3. Contratos e eventos com recompensa do servidor.
4. Construção persistente compartilhada.
5. Mercado entre jogadores.
