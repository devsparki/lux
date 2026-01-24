/**
 * Widget de Chat Onyx - Ponto de Entrada
 * Exporta o principal componente web
 */

import { OnyxChatWidget } from "./widget";

// Define o elemento customizado
if (
  typeof customElements !== "undefined" &&
  !customElements.get("onyx-chat-widget")
) {
  customElements.define("onyx-chat-widget", OnyxChatWidget);
}

// Exporta para uso em outros módulos
export { OnyxChatWidget };
export * from "./types/api-types";
export * from "./types/widget-types";