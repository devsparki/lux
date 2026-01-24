/**
 * Helpers de teste para testar o componente MultiToolRenderer
 * Fornece funções factory para criar dados de teste com padrões sensatos
 */

import { render } from "@tests/setup/test-utils";
import { PacketType, Packet } from "@/app/chat/services/streamingModels";
import MultiToolRenderer from "@/app/chat/message/messageComponents/MultiToolRenderer";

/**
 * Cria um packet de tool com padrões sensatos
 */
export const createToolPacket = (
  turn_index: number,
  type: "search" | "custom" | "reasoning" | "fetch" = "custom",
  tab_index: number = 0
): Packet => {
  const packetTypes = {
    search: PacketType.SEARCH_TOOL_START,
    custom: PacketType.CUSTOM_TOOL_START,
    reasoning: PacketType.REASONING_START,
    fetch: PacketType.FETCH_TOOL_START,
  };

  return {
    placement: { turn_index, tab_index },
    obj: {
      type: packetTypes[type],
      tool_name: `Tool ${turn_index + 1}`,
      tool_id: `tool_${turn_index}`,
    },
  } as Packet;
};

/**
 * Cria um grupo de packets representando uma única ferramenta interna de busca
 * com queries e pelo menos um documento de resultado.
 *
 * Isso é usado para exercitar a renderização em duas etapas da busca interna
 * no MultiToolRenderer e no SearchToolRenderer.
 */
export const createInternalSearchToolGroup = (
  turn_index: number = 0,
  tab_index: number = 0
): {
  turn_index: number;
  tab_index: number;
  packets: Packet[];
} => {
  const packets: Packet[] = [
    {
      placement: { turn_index, tab_index },
      obj: {
        type: PacketType.SEARCH_TOOL_START,
        is_internet_search: false,
      } as any,
    },
    {
      placement: { turn_index, tab_index },
      obj: {
        type: PacketType.SEARCH_TOOL_QUERIES_DELTA,
        queries: ["example query"],
      } as any,
    },
    {
      placement: { turn_index, tab_index },
      obj: {
        type: PacketType.SEARCH_TOOL_DOCUMENTS_DELTA,
        documents: [
          {
            document_id: "doc-1",
            semantic_identifier: "Doc 1",
          },
        ],
      } as any,
    },
    {
      placement: { turn_index, tab_index },
      obj: {
        type: PacketType.SECTION_END,
      } as any,
    },
  ];

  return { turn_index, tab_index, packets };
};

/**
 * Cria um array de grupos de tools
 */
export const createToolGroups = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    turn_index: i,
    tab_index: 0,
    packets: [createToolPacket(i)],
  }));

/**
 * Cria grupos de tools em paralelo (múltiplas tools com o mesmo turn_index, mas tab_index diferente)
 */
export const createParallelToolGroups = (
  turn_index: number,
  toolConfigs: Array<{
    type: "search" | "custom" | "reasoning" | "fetch";
    isInternet?: boolean;
  }>
) =>
  toolConfigs.map((config, i) => {
    if (config.type === "search") {
      return {
        turn_index,
        tab_index: i,
        packets: [
          {
            placement: { turn_index, tab_index: i },
            obj: {
              type: PacketType.SEARCH_TOOL_START,
              is_internet_search: config.isInternet ?? false,
            } as any,
          },
          {
            placement: { turn_index, tab_index: i },
            obj: {
              type: PacketType.SEARCH_TOOL_QUERIES_DELTA,
              queries: ["test query"],
            } as any,
          },
          {
            placement: { turn_index, tab_index: i },
            obj: {
              type: PacketType.SEARCH_TOOL_DOCUMENTS_DELTA,
              documents: [
                { document_id: `doc-${i}`, semantic_identifier: `Doc ${i}` },
              ],
            } as any,
          },
          {
            placement: { turn_index, tab_index: i },
            obj: {
              type: PacketType.SECTION_END,
            } as any,
          },
        ],
      };
    }
    return {
      turn_index,
      tab_index: i,
      packets: [createToolPacket(turn_index, config.type, i)],
    };
  });

/**
 * Cria um mock mínimo de chatState
 */
export const createMockChatState = (overrides = {}) => ({
  assistant: {
    id: 1,
    name: "Test Assistant",
    description: "Assistente de teste para testes",
    tools: [],
    starter_messages: null,
    document_sets: [],
    is_public: true,
    is_visible: true,
    display_priority: null,
    is_default_persona: false,
    builtin_persona: false,
    owner: null,
  },
  handleFeedbackChange: jest.fn().mockResolvedValue(),
  ...overrides,
});

/**
 * Renderiza o MultiToolRenderer com padrões sensatos
 * Deixa os testes extremamente concisos e legíveis
 */
export const renderMultiToolRenderer = (
  config: {
    toolCount?: number;
    isComplete?: boolean;
    isFinalAnswerComing?: boolean;
    stopPacketSeen?: boolean;
    onAllToolsDisplayed?: () => void;
    chatState?: any;
    packetGroups?: {
      turn_index: number;
      tab_index: number;
      packets: Packet[];
    }[];
  } = {}
) => {
  const {
    toolCount = 3,
    isComplete = false,
    isFinalAnswerComing = false,
    stopPacketSeen = false,
    onAllToolsDisplayed,
    chatState,
    packetGroups,
  } = config;

  return render(
    <MultiToolRenderer
      packetGroups={packetGroups || createToolGroups(toolCount)}
      chatState={chatState || createMockChatState()}
      isComplete={isComplete}
      isFinalAnswerComing={isFinalAnswerComing}
      stopPacketSeen={stopPacketSeen}
      onAllToolsDisplayed={onAllToolsDisplayed}
    />
  );
};