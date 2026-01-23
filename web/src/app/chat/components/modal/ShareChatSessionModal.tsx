"use client";

import { useState } from "react";
import Button from "@/refresh-components/buttons/Button";
import { Callout } from "@/components/ui/callout";
import Text from "@/components/ui/text";
import { ChatSession, ChatSessionSharedStatus } from "@/app/chat/interfaces";
import { SEARCH_PARAM_NAMES } from "@/app/chat/services/searchParams";
import { usePopup } from "@/components/admin/connectors/Popup";
import { structureValue } from "@/lib/llm/utils";
import { LlmDescriptor, useLlmManager } from "@/lib/hooks";
import Separator from "@/refresh-components/Separator";
import { AdvancedOptionsToggle } from "@/components/AdvancedOptionsToggle";
import { cn } from "@/lib/utils";
import { useCurrentAgent } from "@/hooks/useAgents";
import { useSearchParams } from "next/navigation";
import { useChatSessionStore } from "@/app/chat/stores/useChatSessionStore";
import ConfirmationModalLayout from "@/refresh-components/layouts/ConfirmationModalLayout";
import CopyIconButton from "@/refresh-components/buttons/CopyIconButton";
import { copyAll } from "@/app/chat/message/copyingUtils";
import { SvgCopy, SvgShare } from "@opal/icons";

function buildShareLink(chatSessionId: string) {
  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  return `${baseUrl}/chat/shared/${chatSessionId}`;
}

async function generateShareLink(chatSessionId: string) {
  const response = await fetch(`/api/chat/chat-session/${chatSessionId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sharing_status: "public" }),
  });

  if (response.ok) {
    return buildShareLink(chatSessionId);
  }
  return null;
}

async function generateSeedLink(
  message?: string,
  assistantId?: number,
  modelOverride?: LlmDescriptor
) {
  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  const model = modelOverride
    ? structureValue(
        modelOverride.name,
        modelOverride.provider,
        modelOverride.modelName
      )
    : null;
  return `${baseUrl}/chat${
    message
      ? `?${SEARCH_PARAM_NAMES.USER_PROMPT}=${encodeURIComponent(message)}`
      : ""
  }${
    assistantId
      ? `${message ? "&" : "?"}${SEARCH_PARAM_NAMES.PERSONA_ID}=${assistantId}`
      : ""
  }${
    model
      ? `${message || assistantId ? "&" : "?"}${
          SEARCH_PARAM_NAMES.STRUCTURED_MODEL
        }=${encodeURIComponent(model)}`
      : ""
  }${message ? `&${SEARCH_PARAM_NAMES.SEND_ON_LOAD}=true` : ""}`;
}

async function deleteShareLink(chatSessionId: string) {
  const response = await fetch(`/api/chat/chat-session/${chatSessionId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sharing_status: "private" }),
  });

  return response.ok;
}

interface ShareChatSessionModalProps {
  chatSession: ChatSession;
  onClose: () => void;
}

export default function ShareChatSessionModal({
  chatSession,
  onClose,
}: ShareChatSessionModalProps) {
  const [shareLink, setShareLink] = useState<string>(
    chatSession.shared_status === ChatSessionSharedStatus.Public
      ? buildShareLink(chatSession.id)
      : ""
  );
  const { popup, setPopup } = usePopup();
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const currentAgent = useCurrentAgent();
  const searchParams = useSearchParams();
  const message = searchParams?.get(SEARCH_PARAM_NAMES.USER_PROMPT) || "";
  const llmManager = useLlmManager(chatSession, currentAgent || undefined);
  const updateCurrentChatSessionSharedStatus = useChatSessionStore(
    (state) => state.updateCurrentChatSessionSharedStatus
  );

  return (
    <>
      {popup}

      <ConfirmationModalLayout
        icon={SvgShare}
        title="Compartilhar chat"
        onClose={onClose}
        submit={<Button onClick={onClose}>Compartilhar</Button>}
      >
        {shareLink ? (
          <div>
            <Text>
              Esta sessão de chat está compartilhada no momento. Qualquer
              pessoa da sua equipe pode ver o histórico de mensagens usando o
              link abaixo:
            </Text>

            <div className="flex items-center mt-2">
              {/* <CopyButton content={shareLink} /> */}
              <CopyIconButton getCopyText={() => shareLink} secondary />
              <a
                href={shareLink}
                target="_blank"
                className={cn(
                  "underline mt-1 ml-1 text-sm my-auto",
                  "text-action-link-05"
                )}
                rel="noreferrer"
              >
                {shareLink}
              </a>
            </div>

            <Separator />

            <Text className={cn("mb-4")}>
              Clique no botão abaixo para tornar o chat privado novamente.
            </Text>

            <Button
              onClick={async () => {
                const success = await deleteShareLink(chatSession.id);
                if (success) {
                  setShareLink("");
                  updateCurrentChatSessionSharedStatus(
                    ChatSessionSharedStatus.Private
                  );
                } else {
                  alert("Falha ao excluir o link de compartilhamento");
                }
              }}
              danger
            >
              Excluir link de compartilhamento
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Callout type="warning" title="Aviso">
              Certifique-se de que todo o conteúdo deste chat é seguro para
              compartilhar com toda a equipe.
            </Callout>
            <Button
              leftIcon={SvgCopy}
              onClick={async () => {
                // NOTE: for "insecure" non-https setup, the `navigator.clipboard.writeText` may fail
                // as the browser may not allow the clipboard to be accessed.
                try {
                  const shareLink = await generateShareLink(chatSession.id);
                  if (!shareLink) {
                    alert("Falha ao gerar link de compartilhamento");
                  } else {
                    setShareLink(shareLink);
                    updateCurrentChatSessionSharedStatus(
                      ChatSessionSharedStatus.Public
                    );
                    copyAll(shareLink);
                  }
                } catch (e) {
                  console.error(e);
                }
              }}
              secondary
            >
              Gerar e copiar link de compartilhamento
            </Button>
          </div>
        )}

        <Separator className={cn("my-4")} />

        <AdvancedOptionsToggle
          showAdvancedOptions={showAdvancedOptions}
          setShowAdvancedOptions={setShowAdvancedOptions}
          title="Opções avançadas"
        />

        {showAdvancedOptions && (
          <div className="flex flex-col gap-2">
            <Callout type="notice" title="Iniciar novo chat">
              Gere um link para uma nova sessão de chat com as mesmas
              configurações deste chat (incluindo o assistente e o modelo).
            </Callout>
            <Button
              leftIcon={SvgCopy}
              onClick={async () => {
                try {
                  const seedLink = await generateSeedLink(
                    message,
                    currentAgent?.id,
                    llmManager.currentLlm
                  );
                  if (!seedLink) {
                    setPopup({
                      message: "Falha ao gerar link de inicialização",
                      type: "error",
                    });
                  } else {
                    navigator.clipboard.writeText(seedLink);
                    copyAll(seedLink);
                    setPopup({
                      message: "Link copiado para a área de transferência!",
                      type: "success",
                    });
                  }
                } catch (e) {
                  console.error(e);
                  alert("Falha ao gerar ou copiar o link.");
                }
              }}
              secondary
            >
              Gerar e copiar link de inicialização
            </Button>
          </div>
        )}
      </ConfirmationModalLayout>
    </>
  );
}
