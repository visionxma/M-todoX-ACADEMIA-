# 🚀 Guia de Automação e Builds — Método X

Como o **Método X** é um app robusto, com módulos nativos conectados ao Firebase e outras bibliotecas pesadas, não utilizamos mais apenas o aplicativo básico "Expo Go". Usamos a ferramenta oficial em nuvem: o **EAS Build** (Expo Application Services).

Isso garante que nosso App seja empacotado exatamente como um aplicativo real desde a fase de desenvolvimento até a produção final. Abaixo estão os passos e os comandos exatos que geram o Dev-Client e os arquivos finais em `.aab` e `.apk`.

---

## 🔒 1. Passo Zero: Login Inicial

Sempre antes de compilar o app as primeiras vezes, você precisa estar autenticado no serviço de nuvem do Expo:

```bash
# Instala o programa do EAS (Linha de comando global, apenas 1 vez na vida)
npm install -g eas-cli

# Faça login com sua conta (após ter criado uma em expo.dev)
eas login

# Para configurar seu App (O comando inicializará o eas.json no projeto)
eas build:configure
```
*(No momento inicial, marque "Android" se o foco for ele, e "iOS" se tiver conta de Desenvolvedor da Apple).*

---

## 🛠️ 2. Criar o "Dev Client" (APP para Testes Diários)

**O que é?** 
Em vez de depender do "Expo Go", você gera **o seu próprio app customizado de testes**, contendo a Logo do Método X e tudo o mais. Ele permite atualizar as mudanças de código quase instantaneamente pelo Wi-Fi (ou USB).

**Comando:**
```bash
eas build --profile development --platform android
```
Após uns 10 a 15 min, ele aparecerá um link e um **QR Code** no terminal para você baixar seu `.apk` de *Dev Client*.

> **Depois de você instalar esse APK no seu emulador ou celular:**
> Na hora que quiser ver o código, você entra na pasta do método X e não usa mais `start` comum, e sim o terminal informando que vai usar seu aplicativo do celular:
> ```bash
> npx expo start --dev-client
> ```

---

## 📦 3. Criar o App Oficial `.AAB` (Play Store)

**O que é?** 
O formato oficializado pelo Google e a única forma de enviar para as Lojas (Play Store Console).

**Comando:**
```bash
eas build --profile production --platform android
```
Após o build terminar, você poderá fazer o download do arquivo `bundle.aab`. Cuidado: confira se todos os seus dados no `.env` (credenciais do Firebase de Produção) estão corretas antes de comandar este build.

---

## 📱 4. Criar o App Fechado `.APK` (Instalável via WhatsApp / Cobaia Real)

**O que é?** 
Às vezes você só quer enviar o app no Google Drive, e-mail ou WhatsApp para os *Personal Trainers* servirem de "beta testers" (Cobaias) antes de homologar na Play Store.

**Como configurar e gerar:**
Primeiro abra o arquivo chamado `eas.json` (que o EAS criou no seu Passo 1) e modifique adicionando a propriedade (`"preview"`):

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  }
}
```

Após isso, tudo resolvido. Rode o comando de *preview*:
```bash
eas build --profile preview --platform android
```
O robô na nuvem fará o trabalho duro (Sem travar o seu computador) e lhe fornecerá o Link do APK autônomo. 
*(Ao abrir pela primeira vez nos dispositivos dos alunos, será solicitado a "Permitir Fontes Desconhecidas").*
