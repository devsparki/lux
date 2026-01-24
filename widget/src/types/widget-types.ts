/**
 * Tipos específicos do widget
 */

export interface WidgetConfig {
  // Obrigatório
  backendUrl: string;
  apiKey: string;

  // Opcional - Assistente
  agentId?: number;
  agentName?: string;
  logo?: string;

  // Opcional - Customização
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;

  // Opcional - Exibição
  mode?: "launcher" | "inline";

  // Opcional - Citações
  includeCitations?: boolean;
}

export interface ChatState {
  sessionId?: string;
  messages: ChatMessage[];
  isLoading: boolean;
  error?: string;
}

export interface ChatMessage {
  id: string | number; // string para IDs locais temporários, número para IDs de backend
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}
