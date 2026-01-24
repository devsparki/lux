/**
 * Serviço de API - Gerencia toda a comunicação com o backend do Onyx
 */

import {
  Packet,
  CreateSessionRequest,
  CreateSessionResponse,
  SendMessageRequest,
} from "@/types/api-types";

export class ApiService {
  private maxRetries = 3;
  private retryDelay = 1000;

  constructor(
    private backendUrl: string,
    private apiKey: string,
  ) {}

  /**
   * Cria uma nova sessão de chat
   */
  async createChatSession(agentId?: number): Promise<string> {
    const request: CreateSessionRequest = {};

    // Observação: corrigi o trecho "if (agentId !== )" para uma checagem válida
    if (agentId !== undefined) {
      request.persona_id = agentId;
    }

    const response = await this.fetchWithRetry(
      `${this.backendUrl}/chat/create-chat-session`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(request),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Falha ao criar sessão: ${response.status} ${response.statusText}`,
      );
    }

    const data = (await response.json()) as CreateSessionResponse;
    return data.chat_session_id;
  }

  /**
   * Faz streaming de uma mensagem para o chat
   * Retorna um gerador assíncrono de pacotes
   */
  async *streamMessage(params: {
    message: string;
    chatSessionId: string;
    parentMessageId?: number | null;
    signal?: AbortSignal;
    includeCitations?: boolean;
  }): AsyncGenerator<Packet, void, unknown> {
    const request: SendMessageRequest = {
      message: params.message,
      chat_session_id: params.chatSessionId,
      parent_message_id: params.parentMessageId ?? null,
      origin: "widget",
      include_citations: params.includeCitations ?? false,
    };

    const response = await this.fetchWithRetry(
      `${this.backendUrl}/chat/send-chat-message`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(request),
        signal: params.signal,
      },
    );

    if (!response.ok) {
      throw new Error(
        `Falha ao enviar mensagem: ${response.status} ${response.statusText}`,
      );
    }

    // Interpretar stream SSE
    yield* this.parseSSEStream(response);
  }

  /**
   * Faz o parse do stream de Server-Sent Events
   * O backend retorna pacotes JSON delimitados por nova linha
   */
  private async *parseSSEStream(
    response: Response,
  ): AsyncGenerator<Packet, void, unknown> {
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("O corpo da resposta não está legível");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Mantém a linha incompleta no buffer

        for (const line of lines) {
          if (line.trim()) {
            try {
              const rawData = JSON.parse(line);

              // Verifica se é um MessageResponseIDInfo (não embrulhado em Packet)
              if (
                "user_message_id" in rawData &&
                "reserved_assistant_message_id" in rawData
              ) {
                // Embrulha no formato Packet para manter o tratamento consistente
                const packet: Packet = {
                  obj: rawData as any,
                };
                yield packet;
              } else {
                // Pacote normal com placement e obj
                yield rawData as Packet;
              }
            } catch (e) {
              // Falhar rápido em pacotes malformados - não esconder problemas do backend
              throw new Error(
                `Falha ao interpretar pacote SSE: ${line}. Erro: ${e}`,
              );
            }
          }
        }
      }

      // Processa qualquer dado restante no buffer
      if (buffer.trim()) {
        try {
          const rawData = JSON.parse(buffer);

          // Verifica se é um MessageResponseIDInfo (não embrulhado em Packet)
          if (
            "user_message_id" in rawData &&
            "reserved_assistant_message_id" in rawData
          ) {
            const packet: Packet = {
              obj: rawData as any,
            };
            yield packet;
          } else {
            yield rawData as Packet;
          }
        } catch (e) {
          // Falhar rápido no parse do último pacote do buffer
          throw new Error(
            `Falha ao interpretar o pacote final: ${buffer}. Erro: ${e}`,
          );
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Fetch com lógica de tentativas (retry) para falhas de rede e erros 5xx
   */
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retries = 0,
  ): Promise<Response> {
    try {
      const response = await fetch(url, options);

      // Tentar novamente em erros 5xx ou 429
      if (!response.ok && retries < this.maxRetries) {
        if (response.status >= 500 || response.status === 429) {
          const delay = this.retryDelay * Math.pow(2, retries);
          await new Promise((resolve) => setTimeout(resolve, delay));
          return this.fetchWithRetry(url, options, retries + 1);
        }
      }

      return response;
    } catch (error) {
      // Não tentar novamente se a requisição foi abortada pelo chamador
      if (error instanceof Error && error.name === "AbortError") {
        throw error;
      }

      // Tentar novamente em erros de rede
      if (retries < this.maxRetries) {
        const delay = this.retryDelay * Math.pow(2, retries);
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.fetchWithRetry(url, options, retries + 1);
      }
      throw error;
    }
  }

  /**
   * Obtém headers comuns para requisições da API
   */
  private getHeaders(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.apiKey}`,
    };
  }
}