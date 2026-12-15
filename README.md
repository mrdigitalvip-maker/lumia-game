# LUMIA — Mundos Vivos (Parte 1: só os mundos)

Construção por partes. Esta parte é **só os mundos**: dois mundos vivos,
exploráveis em primeira pessoa, sem personagem de corrida, sem pista,
sem desafio e sem obstáculos. Nada acontece — só o mundo, o dia e a noite.

## Os dois mundos
- **Mundo I — Dunas da Última Luz**: dunas esculpidas pelo vento com
  ondulações e brilho de areia, oásis de água cristalina com espuma na
  margem, ~190 palmeiras com folhas balançando, juncos, ruínas de pedra
  e montanhas ao redor.
- **Mundo II — Vale Verde**: floresta densa (árvores de copa e pinheiros),
  grama alta balançando com o vento, flores, rio e lago com vitórias-régias,
  montanhas nevadas e vaga-lumes ao cair da noite.

Ambos com ciclo completo **dia → entardecer → noite → manhã**: sol gigante
com halo, lua com mares, céu com nuvens volumétricas, estrelas densas e
Via Láctea, pássaros e borboletas de dia, poeira/pólen no ar, som ambiente
gerado (vento, água, pássaros — botão de som) e relógio + bússola na tela.
Botão de tempo alterna 1× / 14× / 60× para ver o ciclo inteiro.

## Como explora
- **Celular**: joystick esquerdo anda, arrastar a tela olha. Ao entrar, a
  tela deita automático (fullscreen + trava landscape; fallback gira o palco).
- **Desktop**: WASD/setas anda, arrastar olha, Shift corre.
- Dá para **entrar na água** — anda mais devagar e a tela ganha o tom da água.
- Botão ⌂ volta para a escolha de mundos.

## Tecnologia
Three.js (WebGL) em um único `index.html`, sem build e sem assets externos:
texturas procedurais geradas em canvas (areia, grama, rocha, casca, pedra,
folha de palmeira, nuvens), shaders próprios de céu (atmosfera, nuvens,
sol/lua/estrelas/Via Láctea), água (profundidade real via heightmap,
espuma na margem, cáusticas, reflexo do céu e glitter do sol/lua), grama
instanciada com vento (15–22 mil lâminas no vale), vegetação instanciada
com balanço, sombras suaves de alta resolução, pós-processamento
cinematográfico (bloom, vinheta, aberração cromática sutil, grão de filme,
correção de cor) e **qualidade adaptativa** (resolução dinâmica conforme o
FPS do aparelho, selo AUTO na tela). **PWA instalável** (manifest + ícones +
service worker): abre em tela cheia, sem barra de URL, orientação landscape.

Limite honesto: é o máximo prático de WebGL no navegador — geometria e
texturas procedurais estilizadas-realistas, não assets fotogramétricos de
Unreal Engine. A qualidade escala com a GPU do aparelho.

## Roadmap (próximas partes)
- [ ] Login Google Play Games (botão já na entrada, estrutura pronta)
- [ ] Personagem / gameplay sobre os mundos
- [ ] Online com até 3 amigos (salas em tempo real — precisa servidor)
- [ ] Monetização: skins premium, passe de temporada, anúncios recompensados
- [ ] App Android
