# LUMIA nativo — Capacitor (preparado, APK NÃO gerada)

**Gate do Bruno (2026-12-20 17:05):** nada de APK antes da primeira
versão inteira jogável aprovada no uso real. Esta pasta só deixa a
arquitetura pronta; nenhum build Android foi gerado nesta etapa.

## O que já está configurado

- `../capacitor.config.json` — appId `co.aether.lumia`, nome LUMIA,
  `webDir: "."` (o jogo web atual é a fonte única; Android = mesma
  experiência, sem fork de design), fundo `#0b0714`, splash/status bar.
- `package.json` aqui (não na raiz, para a Vercel seguir servindo o
  site estático sem build): Capacitor 7 + Filesystem, Haptics,
  SplashScreen, StatusBar. Sem conta, sem custo para desenvolver.
- Ícone: usar `../icons/icon-512.png` (e 192) como fonte do ícone
  adaptativo; splash a partir da arte da home (lua + campo violeta).

## Como cada recurso web vira nativo (sem refazer o jogo)

| Hoje (web) | Na APK (Capacitor) |
|---|---|
| `localStorage` progresso/personalização | mesmo código (WebView persiste) |
| Pacote pessoal de trilha (IndexedDB) | mesmo código; opção Filesystem p/ arquivos grandes |
| `navigator.vibrate` | Haptics (fallback já existe no código) |
| Service worker offline | assets embutidos no pacote = offline nativo |
| Fullscreen/orientação | tela cheia real + orientação travada no gameplay |
| PixiJS vendorizado local | idêntico, sem rede |

## Quando o gate abrir (jogo inteiro aprovado)

1. `cd native && npm install`
2. `npx cap add android` (gera `android/` a partir do config da raiz —
   rodar com `webDir` apontando para a raiz do jogo)
3. Ícone adaptativo + splash a partir de `icons/icon-512.png`
4. `npx cap sync android`, abrir no Android Studio, build assinado
5. Testar no aparelho do Bruno: entrada, música pessoal, 60/120 FPS,
   vibração, offline — só então considerar loja.

Permissões Android mínimas previstas: vibração; nenhuma de rede
obrigatória para jogar (online é fase separada, ver
`../docs/nakama-online.md`).
