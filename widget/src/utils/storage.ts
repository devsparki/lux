/**
 * Utilitários de armazenamento de sessão
 */

import { ChatMessage } from "@/types/widget-types";

const SESSION_KEY = "onyx-widget-session";
const SESSION_TTL = 24 * 60 * 60 * 1000; // 24 horas

export interface StoredSession {
  sessionId: string;
  messages: ChatMessage[];
  timestamp: number;
}

/**
 * Salvar sessão no sessionStorage
 */
export function saveSession(sessionId: string, messages: ChatMessage[]): void {
  try {
    const session: StoredSession = {
      sessionId,
      messages,
      timestamp: Date.now(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.warn("Falha ao salvar sessão:", e);
  }
}

/**
 * Carregar sessão do sessionStorage
 * Retorna null se a sessão não existir ou tiver expirado
 */
export function loadSession(): StoredSession | null {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (!data) return null;

    const session: StoredSession = JSON.parse(data);

    // Verificar se a sessão expirou
    if (Date.now() - session.timestamp > SESSION_TTL) {
      clearSession();
      return null;
    }

    return session;
  } catch (e) {
    console.warn("Falha ao carregar sessão:", e);
    return null;
  }
}

/**
 * Limpar sessão do sessionStorage
 */
export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (e) {
    console.warn("Falha ao limpar sessão:", e);
  }
}

/**
 * Verificar se existe uma sessão
 */
export function hasSession(): boolean {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (!data) return false;

    const session: StoredSession = JSON.parse(data);

    // Verificar se a sessão expirou
    if (Date.now() - session.timestamp > SESSION_TTL) {
      clearSession();
      return false;
    }

    return true;
  } catch (e) {
    return false;
  }
}