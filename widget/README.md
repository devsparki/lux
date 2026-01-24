```md
# Widget de Chat Onyx

Um widget de chat leve e incorporável que traz conversas com IA para qualquer site. Construído com componentes web [Lit](https://lit.dev/) para máxima compatibilidade e tamanho mínimo de bundle.

## Nota de Segurança

⚠️ **Sempre use uma chave de API com escopo limitado para o widget.** A chave de API fica visível no código do lado do cliente, então ela deve ter permissões restritas e limites de taxa. Nunca use chaves de admin ou de acesso total.

## Recursos

- 🚀 **Leve** - bundle gzipado de ~100-150kb
- 🎨 **Totalmente personalizável** - cores, identidade da marca e estilo
- 📱 **Responsivo** - popup no desktop, tela cheia no mobile
- 🔒 **Isolamento via Shadow DOM** - sem conflitos de estilo com o seu site
- 💬 **Streaming em tempo real** - eventos enviados pelo servidor (SSE) para respostas rápidas
- 🌐 **Dois modos de implantação** - CDN na nuvem ou auto-hospedado
- ♿ **Suporte a Markdown** - formatação rica nas respostas
- 💾 **Persistência de sessão** - conversas sobrevivem a recarregamentos de página
- 🎯 **Dois modos de exibição** - lançador flutuante ou incorporação inline

## Início Rápido

### Implantação na Nuvem (Recomendado)

Adicione estas duas linhas ao seu site:

```html
<!-- Carregar o widget -->
<script type="module" src="https://cdn.onyx.app/widget/1.0/dist/onyx-widget.js"></script>

<!-- Configurar e exibir -->
<onyx-chat-widget
  backend-url="https://cloud.onyx.app/api"
  api-key="your_api_key_here"
  mode="launcher"
>
</onyx-chat-widget>
```

Isso é tudo! O widget vai aparecer como um botão flutuante no canto inferior direito.

## Como Funciona

### Visão Geral da Arquitetura

```
┌─────────────────────────────────────────┐
│         Site do Cliente                 │
│  ┌───────────────────────────────────┐  │
│  │  <onyx-chat-widget>               │  │
│  │  (Componente Web)                 │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │    Shadow DOM               │  │  │
│  │  │  • Estilos isolados         │  │  │
│  │  │  • Componentes de UI        │  │  │
│  │  │  • Histórico de mensagens   │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└──────────────┬──────────────────────────┘
               │ Chamadas de API (SSE)
               ▼
┌──────────────────────────────────────────┐
│         Backend Onyx                     │
│  • POST /api/chat/create-chat-session    │
│  • POST /api/chat/send-chat-message      │
│  • Faz streaming de respostas via SSE    │
└──────────────────────────────────────────┘
```

### Stack de Tecnologia

- **Framework de Frontend**: [Lit](https://lit.dev/) - componentes web leves
- **Renderização de Markdown**: [marked.js](https://marked.js.org/)
- **Ferramenta de Build**: [Vite](https://vitejs.dev/)
- **Estilização**: CSS-in-JS com isolamento via Shadow DOM
- **Comunicação com API**: Fetch API com SSE (Server-Sent Events)

### Estrutura do Componente

```
<onyx-chat-widget>
  └─ Shadow DOM
      ├─ Botão Lançador (apenas mode="launcher")
      └─ Contêiner do Chat
          ├─ Cabeçalho
          │   ├─ Logo/Avatar
          │   ├─ Nome do Agente
          │   └─ Ações (Resetar, Fechar)
          ├─ Aviso Legal
          ├─ Mensagens
          │   ├─ Mensagens do Usuário
          │   ├─ Mensagens do Assistente (com markdown)
          │   └─ Indicador de Digitação
          └─ Área de Entrada
              ├─ Campo de Texto
              ├─ Botão Enviar
              └─ Rodapé "Powered by Onyx"
```

## Opções de Configuração

### Atributos Obrigatórios

| Atributo      | Tipo   | Descrição                                                                  |
| ------------- | ------ | -------------------------------------------------------------------------- |
| `backend-url` | string | URL da API do seu backend Onyx (ou defina `VITE_WIDGET_BACKEND_URL` no .env) |
| `api-key`     | string | Chave de API para autenticação (ou defina `VITE_WIDGET_API_KEY` no .env)     |

**Nota**: Para implantação na nuvem, estes devem ser fornecidos como atributos HTML. Para implantação auto-hospedada, eles podem ser definidos no arquivo `.env` durante o build e serão incorporados no bundle.

### Atributos Opcionais

| Atributo           | Tipo    | Padrão        | Descrição                                 |
| ------------------ | ------- | ------------- | ----------------------------------------- |
| `agent-id`         | number  | ``            | Agente/persona específico a usar          |
| `agent-name`       | string  | `"Assistant"` | Nome exibido no cabeçalho                 |
| `logo`             | string  | Logo do Onyx  | URL de uma imagem de logo personalizada   |
| `primary-color`    | string  | `#1c1c1c`     | Cor primária da marca (botões, destaques) |
| `background-color` | string  | `#e9e9e9`     | Cor de fundo do widget                    |
| `text-color`       | string  | `#000000bf`   | Cor do texto (preto com 75% de opacidade) |
| `mode`             | string  | `"launcher"`  | Modo de exibição: `"launcher"` ou `"inline"` |
| `include-citations`| boolean | `false`       | Incluir marcadores de citação nas respostas |

**Nota**: Esses atributos devem ser fornecidos como atributos HTML. Apenas `backend-url` e `api-key` podem opcionalmente ser definidos via variáveis de ambiente para builds auto-hospedados.

### Exemplos de Configuração

**Configuração Básica:**

```html
<onyx-chat-widget backend-url="https://cloud.onyx.app/api" api-key="on_abc123">
</onyx-chat-widget>
```

**Personalização Completa:**

```html
<onyx-chat-widget
  backend-url="https://cloud.onyx.app/api"
  api-key="on_abc123"
  agent-id="42"
  agent-name="Bot de Suporte"
  logo="https://yoursite.com/logo.png"
  primary-color="#FF6B35"
  background-color="#FFFFFF"
  text-color="#1A1A1A"
  mode="launcher"
>
</onyx-chat-widget>
```

**Modo Inline (Incorporado):**

```html
<div style="width: 400px; height: 600px;">
  <onyx-chat-widget
    backend-url="https://cloud.onyx.app/api"
    api-key="on_abc123"
    mode="inline"
  >
  </onyx-chat-widget>
</div>
```

## Modos de Exibição

### Modo Lançador (Padrão)

Um botão flutuante aparece no canto inferior direito. Ao clicar, abre um popup de chat.

- **Desktop**: popup de 400x600px acima do botão
- **Mobile (<768px)**: overlay em tela cheia

```html
<onyx-chat-widget mode="launcher"></onyx-chat-widget>
```

### Modo Inline

O widget é incorporado diretamente no layout da sua página. Perfeito para páginas dedicadas de suporte.

```html
<div class="chat-container">
  <onyx-chat-widget mode="inline"></onyx-chat-widget>
</div>
```

**Dica de CSS**: O widget vai preencher as dimensões do contêiner no modo inline.

## Desenvolvimento

### Pré-requisitos

- Node.js 18+ e npm
- Acesso à API do backend Onyx

### Configuração

```bash
# Navegue para o diretório do widget
cd widget/

# Instale as dependências
npm install

# Copie o arquivo env de exemplo (para builds auto-hospedados)
cp .env.example .env
```

### Servidor de Desenvolvimento

```bash
npm run dev
```

Abre em `http://localhost:5173` com hot module replacement.

### Comandos de Build

```bash
# Implantação na nuvem (sem config incorporada)
npm run build:cloud

# Implantação auto-hospedada (config do .env)
npm run build:self-hosted

# Build padrão (igual ao da nuvem)
npm run build
```

### Estrutura do Projeto

```
widget/
├── src/
│   ├── index.ts                 # Ponto de entrada
│   ├── widget.ts                # Componente principal
│   ├── config/
│   │   ├── config.ts            # Resolvedor de configuração
│   │   └── build-config.ts      # Injeção de config em tempo de build
│   ├── services/
│   │   ├── api-service.ts       # Cliente de API (streaming SSE)
│   │   └── stream-parser.ts     # Processador de pacotes SSE
│   ├── types/
│   │   ├── api-types.ts         # Tipos de pacotes do backend
│   │   └── widget-types.ts      # Tipos de configuração do widget
│   ├── styles/
│   │   ├── theme.ts             # Tokens de design
│   │   ├── colors.ts            # Sistema de cores
│   │   └── widget-styles.ts     # Estilos do componente
│   ├── utils/
│   │   └── storage.ts           # Persistência de sessão
│   └── assets/
│       └── logo.ts              # Logo padrão do Onyx (base64)
├── dist/                        # Saída do build
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### Arquivos Principais

- **[src/widget.ts](src/widget.ts)** - Componente Lit principal com toda a lógica de UI
- **[src/services/api-service.ts](src/services/api-service.ts)** - Lida com chamadas de API e streaming SSE
- **[src/styles/widget-styles.ts](src/styles/widget-styles.ts)** - Todos os estilos CSS
- **[vite.config.ts](vite.config.ts)** - Configuração do build (nuvem vs auto-hospedado)

## Integração com API

### Endpoints do Backend Utilizados

O widget se comunica com estes endpoints do backend Onyx:

#### 1. Criar Sessão de Chat

```
POST /chat/create-chat-session
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "persona_id": 42  // ID do agente (opcional)
}

Response:
{
  "chat_session_id": "uuid-here"
}
```

#### 2. Enviar Mensagem (Streaming SSE)

```
POST /chat/send-chat-message
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "message": "Pergunta do usuário",
  "chat_session_id": "uuid-here",
  "parent_message_id": 123,  // null para a primeira mensagem
  "origin": "widget",
  "include_citations": false
}

Response: stream de Server-Sent Events
{"type": "message_start"}
{"type": "message_delta", "content": "Olá"}
{"type": "message_delta", "content": " mundo!"}
{"type": "stop"}
```

## Implantação

### Implantação Auto-hospedada

1. **Crie o arquivo `.env`:**

   ```bash
   VITE_WIDGET_BACKEND_URL=https://your-backend.com
   VITE_WIDGET_API_KEY=your_api_key
   ```

2. **Faça o build com a config incorporada:**

   ```bash
   npm run build:self-hosted
   ```

3. **Faça deploy de `dist/onyx-widget.js` no seu servidor**

4. **Incorporação pelo cliente:**
   ```html
   <script type="module" src="https://your-cdn.com/onyx-widget.js"></script>
   <onyx-chat-widget
     agent-id="1"
     agent-name="Suporte"
     logo="https://path-to-your-logo.com/"
   >
   </onyx-chat-widget>
   ```

## Personalização

### Estilização

O widget usa propriedades personalizadas do CSS (variáveis CSS) para tema. Todos os estilos são escopados dentro do Shadow DOM para evitar conflitos.

**Cores Padrão (alinhadas com web/src/app/css/colors.css):**

```css
--theme-primary-05: #1c1c1c; /* Botões, destaques (onyx-ink-95) */
--theme-primary-06: #000000; /* Estado hover (onyx-ink-100) */
--background-neutral-00: #ffffff; /* Fundo do widget (grey-00) */
--background-neutral-03: #e6e6e6; /* Fundo no hover (grey-10) */
--text-04: #000000bf; /* Texto (alpha-grey-100-75) */
--text-light-05: #ffffff; /* Texto branco no escuro (grey-00) */
--border-01: #00000033; /* Bordas (alpha-grey-100-20) */
```

**Sobrescrever via atributos:**

```html
<onyx-chat-widget
  primary-color="#FF6B35"
  background-color="#FFFFFF"
  text-color="#1A1A1A"
>
</onyx-chat-widget>
```

## Suporte a Navegadores

- ✅ Chrome/Edge 90+ (Chromium)
- ✅ Firefox 90+
- ✅ Safari 15+
- ✅ Mobile Safari (iOS 15+)
- ✅ Mobile Chrome (Android)

**Requisitos:**

- Suporte a ES Modules
- Custom Elements v1
- Shadow DOM v1
- Fetch API com SSE

## Desempenho

- **Tamanho do Bundle**: ~100-150kb gzipado
- **Carregamento Inicial**: Shadow DOM renderiza imediatamente
- **Latência de Mensagem**: streaming SSE em tempo real (<100ms até o primeiro token)
- **Persistência de Sessão**: sessionStorage (salvamento automático a cada mensagem)
```