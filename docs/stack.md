# LUMIA — stack gratuita aprovada (2026-12-20)

Sem Bruno criar contas, sem custo. APK só depois do jogo inteiro
jogável aprovado; online só na fase online.

| Sistema | Papel | Estado |
|---|---|---|
| **Three.js** 0.158 (MIT, vendor local) | Mundo 3D: câmeras primeira/terceira/livre-foto, glTF do Blender, PBR Poly Haven, luz/névoa/água/sombras, pós adaptativo | **Integrado (prova)**: Vale das Flores 3D jogável pelo botão 🌸 Vale 3D na home — personagem personalizado, missão 3 lanternas, XP/prêmio, FPS medido, qualidade adaptativa. Expandir só após 60 FPS no aparelho + Bruno aprovar a sensação |
| **PixiJS** 7.4.2 (MIT, vendor local) | Interface/efeitos 2D e mundos 2.5D atuais | **Integrado**: camada GPU de atmosfera (partículas aditivas, névoa, pétalas/cinzas, brilho do herói/objetivo) sobre home e mundos, reagindo ao estado real; fallback `?pixi=0`; pausa quando o Vale 3D abre |
| **Capacitor** 7 | Futura APK: ícone, tela cheia, arquivos/músicas locais, vibração, offline | **Configurado, sem APK**: `capacitor.config.json` + `native/` (ver `native/README.md`) |
| **Blender** | Personagens/cenários/props/animações/cutscenes → glTF/sprites | **Pipeline pronto, Blender ausente** no ambiente (sem instalação leve): `tools/blender/export_lumia.py` + README; alternativa em uso = arte pintada em camadas + PixiJS + Poly Haven |
| **Poly Haven** CC0 (API sem chave) | Texturas/materiais/modelos reais | **Integrado e expandido**: 7 texturas otimizadas (~211 KB), manifesto em `assets/manifest.json`, pipeline `tools/fetch-polyhaven.py`; gameplay sem depender da API ao vivo |
| **Nakama** (self-host) | Online Terras da Aurora: presença, encontro, grupos/clãs, chat, eventos, construção, mercado, contratos | **Documentado, nada plugado**: `docs/nakama-online.md`; servidor/custo só na fase online com aprovação |

## Nível máximo — o que entrou nesta etapa

- **Câmeras 2.5D** (botão 📷 / tecla C): cinematográfica, perto/zoom
  (roda do mouse), descoberta ampla, foto livre (arrastar + zoom,
  HUD recolhe) — troca suave sem perder controle. **Câmeras 3D reais**
  no Vale: primeira ↔ terceira ↔ livre/foto (arrastar gira, roda
  aproxima).
- **Personalização profunda**: nome, estilo, luz/detalhe, cabelo,
  capa, roupa e acessório (brilho/flor/lenço/mochila) — aplicada no
  personagem 2.5D e no 3D.
- **Progressão**: XP, nível, títulos, fragmentos, feitos, inventário,
  missão diária, recompensa imediata (estação, segredo, descoberta,
  final, missão 3D). Painel em Pausa → ✦ Progresso.
- **Hiper-realismo prático**: arte pintada em camadas + PixiJS GPU +
  Three.js (luz, névoa, lago, sombras, ACES, flores instanciadas,
  pétalas, capa com tecido) + materiais reais Poly Haven, qualidade
  adaptativa mirando 60 FPS estáveis e até 120 onde a tela suportar.

## Ordem de execução (sem retrabalho)

1. Trilogia 2.5D jogável mantida e melhorada (nunca jogar fora).
2. Prova 3D Vale das Flores → Bruno joga e aprova a sensação + FPS
   no aparelho dele.
3. Terras da Aurora nasce 3D (Three.js) sobre a prova aprovada.
4. Trilogia ganha camada 3D por mundo, preservando arte/história/
   progresso; sprites/modelos Blender/fal.ai entram como assets
   versionados.
5. Online real Nakama (presença → chat/clãs → contratos/eventos →
   construção → mercado), sem simulação disfarçada.
6. Música pessoal por momento (motor pronto) e, por último, APK
   Capacitor após a primeira versão inteira aprovada.
