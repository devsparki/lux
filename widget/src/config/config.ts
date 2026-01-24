import { WidgetConfig } from "@/types/widget-types";

/**
 * Resolve a configuração do widget a partir de atributos e variáveis de ambiente
 * Prioridade: atributos > variáveis de ambiente > padrões
 */
export function resolveConfig(attributes: Partial<WidgetConfig>): WidgetConfig {
  const config = {
    backendUrl:
      attributes.backendUrl || import.meta.env.VITE_WIDGET_BACKEND_URL || "",
    apiKey: attributes.apiKey || import.meta.env.VITE_WIDGET_API_KEY || "",
    agentId: attributes.agentId,
    primaryColor: attributes.primaryColor,
    backgroundColor: attributes.backgroundColor,
    textColor: attributes.textColor,
    agentName: attributes.agentName || "Assistente",
    logo: attributes.logo,
    mode: attributes.mode || "launcher",
    includeCitations: attributes.includeCitations ?? false,
  };

  if (!config.backendUrl || !config.apiKey) {
    throw new Error(
      "backendUrl e apiKey são obrigatórios para o widget funcionar",
    );
  }

  return config;
}