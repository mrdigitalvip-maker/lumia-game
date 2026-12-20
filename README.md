## Correção urgente: modo jogo deitado + Vale 3D refeito (2026-12-20, 17:33)

Bruno reprovou o print do Vale 3D (baixo nível, tela em pé). Correção na
raiz: **gameplay sempre deitado** (trilogia, Terras e Vale 3D) — aparelho
em pé gira o palco 90° sem cortar HUD/controles (joystick remapeado),
fullscreen + trava de orientação quando o navegador permite; home/menus
seguem elegantes. **Vale das Flores refeito** na direção das referências:
terreno com relevo, caminho de lajes, mar de flores com pétalas e vento
no shader, grama balançando, árvores com tronco curvo/galhos/copa em
cartões de folhas, lago reflexivo com brilho, torii detalhado, lanternas
de pedra, montanhas em camadas, pagode, sol gigante e névoa quente,
pétalas e pássaros. Personagem detalhado e personalizado (rosto, chapéu
de palha do ronin, roupa em camadas, capa com tecido, katana, lanterna
com luz real, animação com cotovelos/joelhos) e Mira no mesmo nível
acenando. Câmeras primeira/terceira/livre suaves, missão das 3 lanternas
com XP/prêmio, qualidade adaptativa (pixelRatio, contagem de
flores/grama, sombras). Teste jogando em mobile em pé 390×844, mobile
deitado 844×390, janela 644×583 e desktop:
`frentes/testes/deitado.js`, screenshots `lumia-*-deitado-*.png`.
FPS headless (GPU de software) é piso pessimista — 60 FPS só se prova no
aparelho do Bruno. Sem APK, online não plugado.

## Stack gratuita + nível máximo (2026-12-20)

Stack aprovada sem contas/custo (detalhe em `docs/stack.md`):
**Three.js** (mundo 3D) + **PixiJS** (2D/2.5D) + **Capacitor**
(configurado, sem APK) + **Blender** (pipeline pronto, ausente no
ambiente) + **Poly Haven** CC0 (7 texturas) + **Nakama** (documentado,
nada plugado). Prova 3D jogável: botão **🌸 Vale 3D** na home — Vale
das Flores em Three.js (vendor local, lazy-load), câmeras primeira ↔
terceira ↔ livre/foto, personagem personalizado, missão de 3
lanternas com XP/prêmio/inventário, FPS medido no HUD e qualidade
adaptativa (pixelRatio/sombras). Expandir só após 60 FPS no aparelho
do Bruno e ele aprovar a sensação; Terras da Aurora nasce 3D,
trilogia ganha camada 3D por mundo preservando arte/história/progresso.
PixiJS 7.4.2 vendorizado (`assets/vendor/`, MIT): camada GPU de
atmosfera (partículas, névoa, pétalas, brilho herói/objetivo) sobre
home/mundos, fallback `?pixi=0`, pausa com o Vale 3D aberto.
Nível máximo nesta etapa: câmeras 2.5D (cinematográfica/perto-zoom/
descoberta/foto livre, botão 📷 ou tecla C), personalização profunda
(nome/estilo/luz/cabelo/capa/roupa/acessório, vale no 2.5D e no 3D),
progressão (XP/nível/títulos/fragmentos/feitos/inventário/missão
diária, recompensa imediata; Pausa → ✦ Progresso). Poly Haven: +3
texturas CC0 (brick_moss_001, bark_brown_01, cracked_red_ground),
manifesto atualizado, ~211 KB total. Capacitor: `capacitor.config.json`
+ `native/` prontos, **nenhuma APK gerada** (gate: jogo inteiro
aprovado). Blender: `tools/blender/export_lumia.py` pronto; Blender
não instalado no ambiente e sem instalação leve — alternativa em uso
é arte em camadas + PixiJS/Three.js + Poly Haven. Nakama: arquitetura
em `docs/nakama-online.md`, servidor/custo só na fase online.
Testes jogando (headless, GPU de software = piso pessimista, não é o
aparelho): stack 39/40 (mobile 54 FPS, janela 41, desktop 24 com
Pixi; 60 sem Pixi) e Vale 3D 21/24 — missão/câmeras/XP passam nos 3
tamanhos, FPS 3D headless 5–10 (61 draw calls/23 mil triângulos:
leve para GPU real; 60 FPS só se prova no aparelho do Bruno).

## Motor de trilha + entrada viva (2026-12-20)

Trilha por estados conforme o mapa da playlist do Bruno
(~/workspace/goals/jogo-lumia/files/lumia-trilha-playlist-bruno.md,
com revisão LUMIA 2: Swing Lynn na tarde social do Distrito, THE VOID
só na crise da Catedral, Kate Bush como momento da escolha/volta).
Motor em assets/music.js: 36 slots (entrada, menu, transição, mundos,
cada região/missão dos 3 mundos, Terras por região+horário, crise,
chefe, descoberta com sting+ducking, final, créditos), crossfade
2–4 s, loop, retomada de posição/step por slot, pausa sem reiniciar,
volumes música/efeitos separados e persistidos, primeiro toque
desbloqueia e o tema da entrada entra com fade. Público: temas
originais sintetizados (pad/arp/baixo/percussão + eco/reverb) na
função/vibe de cada slot — nenhum áudio comercial no deploy.
Pacote pessoal: botão "♪ Minha trilha" na home lista os 36 momentos;
Bruno carrega uma vez o arquivo dele por slot, guardado no aparelho
(IndexedDB), tocando automático nas próximas sessões no lugar do
original; trocar/remover/ouvir por slot. Entrada viva: primeiro JOGAR
abre personalização integrada (nome, estilo, cor) e já entra jogando;
cutscene curta letterbox com título por mundo, mundo vivo atrás.
Sem APK nesta etapa (decisão do Bruno 17:05: jogo completo primeiro).
Testes jogando: trilha 27/27 (mobile/644×583/desktop, arquivo pessoal
após recarregar, volume/mudo persistidos) + entrada/cutscene/crise/
final 7/7, zero erro de console.

## Personagem jogável + navegação/controle + mundo vivo v4 (2026-12-20)

Bruno pediu melhorar, personagem jogável, navegação e controle, mundo
vivo de verdade e cara de jogo premium ("5M"). Personagens articulados
e detalhados em canvas (rosto de perfil, cabelo/chapéu/capuz, roupa em
camadas, capa com tecido, braços/pernas animados, lanterna/katana/pena,
rim light, sombra/reflexo, poeira nos passos, squash ao pular/pousar).
Física com aceleração/freada, virada rápida, correr (Shift ou joystick
no limite), pulo variável com coyote time + buffer, plataformas
exploráveis e 9 luzes escondidas por mundo (coleta salva). Navegação:
transições com fade, voltar do navegador, pausa completa
(continuar/mundos/som/home), teclado nas telas, seta de borda com
distância ao objetivo, zonas descobertas. Mundo vivo: ciclo de luz,
nuvens à deriva, raios de luz, vento coerente, corvos que voam/pousam/
fogem, NPCs com rotina (anda/para/olha), eventos aleatórios (chuva de
pétalas, sino ao longe, canto de pássaro, revoada), vento ambiente +
pad por mundo. Teste jogando (controles reais) mobile/644×583/desktop:
36/36, zero erro/overflow, FPS headless ~59-60, mundo muda parado
(diff de pixels). Online NÃO plugado. Ressalva: personagem é arte
canvas estilizada — sprite pintado via fal.ai segue como próximo salto
(lote especificado no relatório).

# LUMIA — a descida da última luz

## Reconstrução v3 (2026-12-20, após reprovação física do Bruno)

Bruno reprovou a versão anterior jogando: baixa qualidade, sem fluxo de
jogo, texto demais, controles quebrados. Reconstruído do zero:
fundos pintados cinematográficos por mundo (assets/bg/*.js, data URI
WebP, lazy-load), motor único side-scroller: JOGAR entra direto andando,
seguir o pilar de luz, botão Interagir acende ao aproximar, escolha
final, mundo livre. Personagem animado + companheiro vivo (corvo,
parceiro Elias/Vera, vaga-lume), NPCs andando no Mundo Aberto, névoa,
pássaros, partículas, primeiro plano balançando. HUD mínimo: objetivo
curto + pontos de progresso. Sem palco girado, sem parágrafos.
Controles: joystick + Interagir + pular (mobile), WASD/setas, E, Espaço,
Shift correr, Esc pausa. Progresso em localStorage `lumia-v3`.
Online NÃO plugado (decisão do Bruno: app ainda não pronto).


Jogo refeito do zero em 2026-12-20, por partes, a pedido do Bruno.

## Estado atual: trilogia da Última Luz — três mundos vivos

1. **Tela inicial** — LUMIA, "a descida da última luz", botão **Jogar**.
2. **Mundos disponíveis** — Mundo I "Catedral da Última Luz", Mundo II
   "Lua de Sangue — O Diamante Perdido" (no lugar do Vale Verde) e
   Mundo III "Campo da Lua Violeta", todos selecionáveis.
   Botão **Entrar** só habilita depois de selecionar.
3. **Mundo III — Campo da Lua Violeta (vivo, v2 qualidade em 2026-12-20)** —
   Bruno reprovou a v1 por baixa qualidade; a v2 reconstruiu o mundo com
   camadas pré-renderizadas detalhadas em canvas no próprio `index.html`
   (a foto de referência não é usada como fundo): céu grafite com nuvens
   anime em camadas e faixas diagonais, lua cheia luminosa com maria e
   halo atrás da copa, árvore solitária com galhos recursivos contidos na
   copa e milhares de folhas pequenas em silhueta irregular, colinas com
   névoa de horizonte e tapete denso de flores roxas em perspectiva
   (longe textura cinza-violeta, perto blooms vivos e primeiro plano
   desfocado). Por cima anima só o vivo: vento em ondas no campo, nuvens
   cruzando o céu, névoa baixa, pétalas, vaga-lumes, parallax por
   toque/mouse com respiração de câmera, onda de pétalas ao tocar, grão
   de filme e vinheta cinematográfica. UI mínima: voltar discreto e nome
   do mundo que some. Sem HUD de gameplay, recorde ou obstáculos.
4. **Mundo I — Catedral da Última Luz (vivo, v2 qualidade + Poly Haven, 2026-12-20)** — das duas
   referências do Bruno: catedral gótica monumental em ruína + postes/
   torres e emaranhado de fios na névoa, tudo em preto e branco com grão
   de filme, cinzas flutuando e escala opressora de baixo para cima
   (rosácea detalhada, janelas ogivais em grade, pináculos e cruzes,
   arcobotantes, corvos nos fios). Substitui o placeholder "Dunas".
   **Ideia/lógica:** a última luz do LUMIA vive nas janelas e na rosácea
   (o coração) e corre como energia pelos fios; o mundo está morrendo e
   a carga oscila, falha e apaga. Zonas ligadas — campo de postes →
   catedral → torres da névoa — com câmera explorável por arrasto e
   parallax profundo. Sistemas vivos: carga/energia, eventos (apagão,
   surto de faíscas, rajada de vento, bando de pássaros, sino que ondula
   na névoa), ciclo de névoa/luz e vento coerente (fios, cinzas, névoa).
   Tocar manda um pulso de energia até a rosácea e reacende as janelas;
   segurar carrega a luz. Estado organizado (`CatedralWorld.state`) para
   personagem/descida/desafio entrarem depois sem refazer o mundo.
   Sem HUD de gameplay; nome do mundo some, voltar continua.
   **Passada de qualidade v2:** Bruno achou a v1 chapada; a renderização
   foi refeita — pedra real Poly Haven mascarada na fachada/torres,
   madeira real nos postes, chão rochoso real, arquitetura detalhada
   (rosácea com traceria completa, janelas com vitral quebrado,
   arcobotantes duplos, gárgulas, nichos com estátuas, galerias),
   céu com nuvens volumosas, névoa em camadas, emaranhado denso de
   fios, grão forte e vinheta. Camadas estáticas pré-renderizadas
   (catedral/postes/torres em cache) + qualidade adaptativa de DPR.
   No Mundo III, grama real Poly Haven sob o campo violeta.
   Assets CC0 otimizados (~97 KB no total), lazy-load por mundo com
   fallback procedural — ver `assets/README.md` e
   `tools/fetch-polyhaven.py`. O jogo não depende da API ao vivo.
5. **Mundo II — Lua de Sangue: O Diamante Perdido (jogável, 2026-12-20)** —
   da referência oficial do Bruno: céu verde-petróleo enevoado, lua
   vermelha pulsante, árvore monumental retorcida com raízes em espiral,
   corvos, cemitério/cruzes, capelinha distante, grama escura com pontos
   vermelhos. **Escolha de personagem na entrada:** o usuário joga com
   Elias (capa longa e chapéu, lê rastros) ou Vera (vestido longo e
   cabelo solto, ouve ecos); o outro acompanha com IA, segue, reage e
   ajuda com a habilidade dele/dela. História inteira em 8 capítulos
   jogáveis: corvo com brilho → 3 penas negras → marcas na pulsação da
   lua → névoa sem perder o parceiro → sinos enterrados na ordem dos
   ecos → diamantes falsos ("o verdadeiro não se reflete") → sombra dos
   dois → Coração da Árvore e escolha final (devolver a luz à lua ou
   guardar o diamante / Noite Eterna). Fragmentos de memória, HUD
   mínimo, progresso salvo no aparelho (`localStorage`), controles
   mobile (botões, toque, arrasto) e desktop (setas/AD, E/espaço).
   Bíblia completa dos três mundos em
   `~/workspace/goals/jogo-lumia/files/lumia-biblia-completa-tres-mundos.md`;
   música entra por último.

Nada do jogo antigo foi reaproveitado (sem mundos 3D, gameplay, HUD,
loja ou recorde). Backup local do antigo fora do publicado:
`backup-2026-12-20/` (não vai para o repositório).

## Tecnologia

HTML/CSS/JS puro em um único `index.html`, sem dependências externas.
Os Mundos I e III são desenhados em canvas (as imagens de referência
não são usadas como fundo), com `requestAnimationFrame`, pausa ao sair
do mundo e
respeito a `prefers-reduced-motion`. PWA instalável (manifest + ícones
+ service worker). Tela cheia ao tocar em Jogar quando o navegador
permite, sem travar se não permitir. Funciona no celular (retrato e
paisagem) e no desktop.

## Próxima etapa

Criar o Mundo II e/ou o gameplay — por partes, como o Bruno pedir,
depois do veredito dele nos Mundos I e III vivos.

## Bíblia LUMIA — camada de jogo (2026-12-20)

- Entrada: **JOGAR** grande, **Continuar** (quando há progresso),
  **Mundos** e **Configurações** (apagar progresso). Ícone real novo
  (árvore retorcida + arco de catedral + lua violeta/vermelha +
  diamante nas raízes) em `icons/icon-192.png`/`icon-512.png`,
  manifest e favicon embutido.
- Ao entrar num mundo: pede tela cheia e tela deitada (landscape)
  quando o navegador permite; sem trava, o mundo se adapta sem cortar.
- Controles extras Lua de Sangue: Shift corre, Espaço impulso,
  Q chama a ajuda do companheiro.
- **Catedral jogável (camada de missões):** Noa, o Acendedor + Cinza;
  pulso no primeiro poste → seguir até a rosácea → carregar a luz →
  resistir ao apagão → escolha da Centelha (manter o farol ou
  libertar), progresso salvo.
- **Campo Violeta jogável (camada de missões):** Lila + Brilho;
  abrir as 7 Flores da Lua/memórias tocando o campo → plantar a
  sétima flor, progresso salvo.
- **Aurora dos Três Mundos:** ao completar os três finais, a tela
  inicial mostra a Aurora e os mundos ficam em modo livre.
- Música por último — ainda não implementada, por ordem da bíblia.

## Ordem mestra — jogo completo (2026-12-20, noite)

- **Catedral completa:** Noa andando na tela + Cinza companheiro
  (pousa/aponta/foge do surto/ombro), 9 capítulos — primeiro poste,
  rua dos fios na ordem das faíscas, torre/antenas segurando a
  habilidade, janelas que lembram, bifurcação Galeria/Cripta em ordem
  livre, apagão-crise voltando pela lanterna, outro ramo, rosácea com
  escolha da Centelha, volta transformada e modo livre. Arte v2
  preservada (personagem sob névoa/grão). Joystick + botões mobile,
  AD/setas/Shift/E/F/Q/Espaço desktop.
- **Campo completo:** Lila andando + Brilho, 8 capítulos — primeira
  flor, mar roxo, bifurcação Colina (estrelas) / Lago (ponte de luz)
  em ordem livre, eclipse violeta, raízes ordenando memórias, copa
  plantando a sétima flor, volta florescendo e modo livre.
- **Entrada:** JOGAR/Continuar/Mundos/**Mundo Aberto**/Configurações
  completas (qualidade, FPS alvo 60/120, tela deitada, vibração,
  reduzir movimento, mostrar FPS, tamanho dos controles, música/
  efeitos, apagar progresso). Gameplay em tela deitada: fullscreen +
  trava paisagem quando permite; em retrato o palco gira 90° sem
  corte e sem controle invertido. Menu continua em pé.
- **Mundo Aberto — Terras da Aurora (local jogável):** ronin
  personalizável (nome/capa/chapéu/katana/estilo, teclas 1/2/3/N),
  quatro regiões fiéis às referências (Vale das Flores Vermelhas,
  Ponte/Distrito Carmesim, Castelo da Névoa, Claustro do Outono),
  ciclo dia/tarde/noite/madrugada + clima, 8 contratos, coleta,
  Temporada 1 "O Sol que Não Desce" em 5 passos, construção
  persistente em 12 lotes (casa/jardim/farol/loja — sai e volta e
  continua lá), mapa (M), exploração livre. **Online real ainda não:**
  camada de rede pronta (NetAdapter + WebSocket/Supabase) com NPCs
  viajantes rotulados `[NPC]` — jogadores reais exigem conta gratuita
  Cloudflare (recomendado) ou projeto Supabase do Bruno; nada é
  fingido como online.
- **Performance:** medidor FPS + qualidade adaptativa (tiers
  Alto/Médio/Baixo cortam DPR/partículas/grão/névoa antes da
  fluidez), alvo 60/120 sem travar rAF, caches de gradiente/sprite,
  pooling e culling no mundo aberto. Números medidos em Chromium
  headless (renderização por software — pessimista; não é o aparelho).
- **Música por último:** identidade sintetizada local via WebAudio
  (Catedral piano+sino+estalos, Sangue violoncelo+tambor-coração,
  Campo piano+harpa+sininhos, Aurora cordas quentes, menu motivo dos
  três mundos), só após toque do usuário, volumes separados.

### Medição final (2026-12-20, Chromium headless, software)

| tela | home | Catedral | Sangue | Campo | Aberto |
|---|---|---|---|---|---|
| mobile 390×844 (palco 844×390) | 59,8 | 25,4 | 58,8 | 57,6 | 59,5 |
| desktop 1366×768 | 60 | 11,5 | 26,6 | 24,5 | 42,6 |

Antes da ordem mestra (mobile): Catedral 18,3 · Sangue 48 · Campo
59,5. Headless rasteriza em CPU com 1,5 núcleo compartilhado — é o
piso, não o aparelho: em GPU real (celular/notebook) os mesmos tiers
sobem e a qualidade adaptativa segura 60 cortando DPR/grão/partículas
antes da fluidez; alvo 120 disponível em Configurações para telas
120 Hz. Auditoria: fluxo completo mobile+desktop 41/41, Catedral e
Campo jogados ponta a ponta até o final + modo livre, zero erro de
console, sem overflow. Testes em `frentes/testes/`.
