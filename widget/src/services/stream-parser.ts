/**
 * Analisador de Stream - Processa pacotes SSE e atualiza o estado
 */

import { Packet, Message } from "@/types/api-types";
import { ChatMessage } from "@/types/widget-types";

export interface ParsedMessage {
  message: ChatMessage;
  isComplete: boolean;
  citations?: any[];
}

export interface MessageIDs {
  userMessageId: number | null;
  assistantMessageId: number;
}

/**
 * Processa um único pacote do stream SSE
 * Retorna a mensagem atual que está sendo construída e quaisquer atualizações de estado
 */
export function processPacket(
  packet: Packet,
  currentMessage: ChatMessage | null,
): {
  message: ChatMessage | null;
  citations?: any[];
  status?: string;
  messageIds?: MessageIDs;
} {
  // Verificação de segurança - lançar erro em pacotes malformados para falhar rápido
  if (!packet || !packet.obj) {
    throw new Error("Pacote malformado recebido: packet.obj está ausente");
  }

  const obj = packet.obj;

  // Lidar com MessageResponseIDInfo (não tem o campo type)
  if ("reserved_assistant_message_id" in obj && "user_message_id" in obj) {
    return {
      message: currentMessage,
      messageIds: {
        userMessageId: obj.user_message_id,
        assistantMessageId: obj.reserved_assistant_message_id,
      },
    };
  }

  // Type guard - garantir que obj tenha o campo type
  if (!("type" in obj)) {
    throw new Error("Pacote sem o campo type");
  }

  switch (obj.type) {
    case "message_start":
      // Início de uma nova resposta do assistente
      return {
        message: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          content: "",
          timestamp: Date.now(),
          isStreaming: true,
        },
        status: "", // Limpar status quando a resposta começa
      };

    case "message_delta":
      // Acrescentar à mensagem atual
      if (currentMessage && currentMessage.role === "assistant") {
        return {
          message: {
            ...currentMessage,
            content: currentMessage.content + (obj.content || ""),
          },
          // Sem atualização de status - deixar a mensagem falar por si
        };
      }
      return { message: currentMessage };

    case "citation_info":
      // Lidar com citações
      if (currentMessage) {
        return {
          message: currentMessage,
          citations: obj.citations,
        };
      }
      return { message: currentMessage };

    case "search_tool_start":
      // A ferramenta está iniciando - verificar se é busca na internet
      return {
        message: currentMessage,
        status: obj.is_internet_search
          ? "Pesquisando na web..."
          : "Pesquisando internamente...",
      };

    case "search_tool_queries_delta":
      // Consultas sendo geradas
      return {
        message: currentMessage,
        status: "Gerando consultas de busca...",
      };

    case "search_tool_documents_delta":
      // Resultados de busca chegando
      return {
        message: currentMessage,
        status: "Lendo documentos...",
      };

    case "open_url_start":
      return {
        message: currentMessage,
        status: "Abrindo URLs...",
      };

    case "open_url_urls":
      return {
        message: currentMessage,
        status: "Buscando páginas da web...",
      };

    case "open_url_documents":
      return {
        message: currentMessage,
        status: "Processando conteúdo da web...",
      };

    case "image_generation_start":
      return {
        message: currentMessage,
        status: "Gerando imagem...",
      };

    case "image_generation_heartbeat":
      return {
        message: currentMessage,
        status: "Gerando imagem...",
      };

    case "python_tool_start":
      return {
        message: currentMessage,
        status: "Executando código Python...",
      };

    case "python_tool_delta":
      return {
        message: currentMessage,
        status: "Executando código Python...",
      };

    case "custom_tool_start":
      return {
        message: currentMessage,
        status: "Executando ferramenta personalizada...",
      };

    case "reasoning_start":
      return {
        message: currentMessage,
        status: "Pensando...",
      };

    case "reasoning_delta":
      return {
        message: currentMessage,
        status: "Pensando...",
      };

    case "deep_research_plan_start":
      return {
        message: currentMessage,
        status: "Planejando pesquisa...",
      };

    case "research_agent_start":
      return {
        message: currentMessage,
        status: "Pesquisando...",
      };

    case "intermediate_report_start":
      return {
        message: currentMessage,
        status: "Gerando relatório...",
      };

    case "stop":
    case "overall_stop":
      // Fim do stream - marcar mensagem como concluída
      if (currentMessage) {
        return {
          message: {
            ...currentMessage,
            isStreaming: false,
          },
        };
      }
      return { message: currentMessage };

    case "error":
      // Ocorreu um erro durante o streaming - lançar erro para falhar rápido
      throw new Error(`Erro no stream: ${obj.exception}`);

    default:
      // Tipo de pacote desconhecido
      return { message: currentMessage };
  }
}

/**
 * Converte o tipo Message da API para ChatMessage do widget
 */
export function convertMessage(msg: Message): ChatMessage {
  return {
    id: msg.id,
    role: msg.role,
    content: msg.content,
    timestamp: msg.timestamp,
    isStreaming: msg.isStreaming,
  };
}

/**
 * Verifica se um pacote é o pacote final de um stream
 */
export function isStreamComplete(packet: Packet): boolean {
  return "type" in packet.obj && packet.obj.type === "overall_stop";
}

/**
 * Verifica se um pacote é um erro
 */
export function isStreamError(packet: Packet): boolean {
  return "type" in packet.obj && packet.obj.type === "error";
}