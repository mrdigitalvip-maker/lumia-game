# LUMIA — A descida da última luz

Jogo 3D de descida infinita: você é o último mensageiro de um reino de areia,
descendo dunas numa prancha de luz antes que a noite apague tudo.

## Como joga
- **Desliza / setas**: troca de faixa
- **Toca / espaço**: salta
- Passa raspando nos obstáculos para encher o combo
- Coleta fragmentos de luz para não apagar e acende os faróis pelo caminho
- Arcos: passa por baixo. Monólitos: desvia. Pedras e espinhos: salta.

## Tecnologia
Three.js (WebGL) em um único `index.html`, sem build. Qualidade adaptativa
(resolução dinâmica mirando 60fps+, até 2.5x pixel ratio), modo jogo
landscape com fullscreen + trava de orientação no celular, recorde e
fragmentos salvos no aparelho (localStorage).

## Roadmap
- [ ] Online com até 3 amigos (salas em tempo real — precisa servidor)
- [ ] Recorde global / ranking
- [ ] Monetização: pranchas/skins premium, passe de temporada, anúncios recompensados
- [ ] Trilha sonora que cresce com a velocidade
- [ ] App Android (empacotar a web ou portar o motor)
