# LUMIA — Mundos (Parte 1: só os mundos)

Construção por partes. Esta parte é **só os mundos**: dois mundos vivos,
exploráveis em primeira pessoa, sem personagem de corrida, sem pista,
sem desafio e sem obstáculos. Nada acontece — só o mundo, o dia e a noite.

## Os dois mundos
- **Mundo I — Dunas da Última Luz**: dunas douradas, oásis com água viva,
  palmeiras, arbustos, pedras e arcos de ruína sob um sol gigante.
- **Mundo II — Vale Verde**: colinas e floresta, rio e lago entre
  montanhas, grama, flores e neblina ao amanhecer.

Ambos com ciclo completo **dia → entardecer → noite → manhã** (sol, lua,
estrelas, vaga-lumes à noite, pássaros de dia, nuvens à deriva) e relógio
na tela. Botão ⏩ acelera o tempo para ver o ciclo inteiro.

## Como explora
- **Celular**: joystick esquerdo anda, arrastar a tela olha. Ao entrar, a
  tela deita automático (fullscreen + trava landscape; fallback gira o palco).
- **Desktop**: WASD/setas anda, arrastar olha, Shift corre.
- Dá para **entrar na água** — anda mais devagar e a tela ganha o tom da água.
- Botão ⌂ volta para a escolha de mundos.

## Tecnologia
Three.js (WebGL), shaders próprios de céu (sol/lua/estrelas) e água
(ondas, fresnel, reflexo do sol), terreno procedural com cores por altura
e inclinação, vegetação instanciada, sombras suaves, ACES tone mapping,
pixel ratio até 2.5x. **PWA instalável** (manifest + ícones + service
worker): abre em tela cheia, sem barra de URL, orientação landscape.

## Roadmap (próximas partes)
- [ ] Login Google Play Games (botão já na entrada, estrutura pronta)
- [ ] Personagem / gameplay sobre os mundos
- [ ] Online com até 3 amigos (salas em tempo real — precisa servidor)
- [ ] Monetização: skins premium, passe de temporada, anúncios recompensados
- [ ] Trilha sonora ambiente por mundo e por hora do dia
- [ ] App Android
