# JARVIS Mobile v2

Assistente pessoal híbrido para Android feito com Capacitor.

## Como gerar o APK

### Opção 1 — No seu computador (recomendado)

1. Instale o [Node.js](https://nodejs.org/) (versão 18+)
2. Instale o [Android Studio](https://developer.android.com/studio)
3. Clone este repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/jarvis-mobile.git
   cd jarvis-mobile
   ```
4. Instale as dependências:
   ```bash
   npm install
   ```
5. Adicione a plataforma Android e sincronize:
   ```bash
   npx cap add android
   npx cap sync
   ```
6. Abra no Android Studio:
   ```bash
   npx cap open android
   ```
7. No Android Studio:
   - Espere o Gradle terminar de baixar
   - Vá em **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - O APK fica em: `android/app/build/outputs/apk/debug/app-debug.apk`

### Opção 2 — GitHub Actions (APK automático)

Depois de fazer o push deste projeto para o GitHub, o workflow em `.github/workflows/build-apk.yml` gera o APK automaticamente.

Vá em **Actions** no repositório → clique no workflow → baixe o artefato `app-debug.apk`.

## Estrutura

- `www/index.html` → o app Jarvis completo
- `capacitor.config.json` → configuração do Capacitor
- `package.json` → dependências

## Observações

- O app usa reconhecimento de voz e localStorage (funciona normalmente no Android)
- A chave da API Gemini fica salva apenas no aparelho
- Para release assinado (Play Store) é preciso configurar um keystore
