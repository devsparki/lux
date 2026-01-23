"use client";

import { Label, SubLabel } from "@/components/Field";
import { usePopup } from "@/components/admin/connectors/Popup";
import Title from "@/components/ui/title";
import Button from "@/refresh-components/buttons/Button";
import { Settings } from "./interfaces";
import { useRouter } from "next/navigation";
import React, { useContext, useState, useEffect } from "react";
import { SettingsContext } from "@/components/settings/SettingsProvider";
import { usePaidEnterpriseFeaturesEnabled } from "@/components/settings/usePaidEnterpriseFeaturesEnabled";
import Modal from "@/refresh-components/Modal";
import { NEXT_PUBLIC_CLOUD_ENABLED } from "@/lib/constants";
import { AnonymousUserPath } from "./AnonymousUserPath";
import LLMSelector from "@/components/llm/LLMSelector";
import { useVisionProviders } from "./hooks/useVisionProviders";
import InputTextArea from "@/refresh-components/inputs/InputTextArea";
import { SvgAlertTriangle } from "@opal/icons";

export function Checkbox({
  label,
  sublabel,
  checked,
  onChange,
}: {
  label: string;
  sublabel?: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="flex text-xs cursor-pointer">
      <input
        checked={checked}
        onChange={onChange}
        type="checkbox"
        className="mr-2 w-3.5 h-3.5 my-auto"
      />
      <div>
        <span className="block font-medium text-text-700 dark:text-neutral-100 text-sm">
          {label}
        </span>
        {sublabel && <SubLabel>{sublabel}</SubLabel>}
      </div>
    </label>
  );
}

function IntegerInput({
  label,
  sublabel,
  value,
  onChange,
  id,
  placeholder = "Digite um número", // Default placeholder if none is provided
}: {
  label: string;
  sublabel: string;
  value: number | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id?: string;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col text-sm mb-4">
      <Label>{label}</Label>
      <SubLabel>{sublabel}</SubLabel>
      <input
        type="number"
        className="mt-1 p-2 border rounded w-full max-w-xs"
        value={value ?? ""}
        onChange={onChange}
        min="1"
        step="1"
        id={id}
        placeholder={placeholder}
      />
    </label>
  );
}

export function SettingsForm() {
  const router = useRouter();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [chatRetention, setChatRetention] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const { popup, setPopup } = usePopup();
  const isEnterpriseEnabled = usePaidEnterpriseFeaturesEnabled();

  // Pass setPopup to the hook
  const {
    visionProviders,
    visionLLM,
    setVisionLLM,
    updateDefaultVisionProvider,
  } = useVisionProviders(setPopup);

  const combinedSettings = useContext(SettingsContext);

  useEffect(() => {
    if (combinedSettings) {
      setSettings(combinedSettings.settings);
      setChatRetention(
        combinedSettings.settings.maximum_chat_retention_days?.toString() || ""
      );
      setCompanyName(combinedSettings.settings.company_name || "");
      setCompanyDescription(
        combinedSettings.settings.company_description || ""
      );
    }
    // We don't need to fetch vision providers here anymore as the hook handles it
  }, []);

  if (!settings) {
    return null;
  }

  async function updateSettingField(
    updateRequests: { fieldName: keyof Settings; newValue: any }[]
  ) {
    // Optimistically update the local state
    const newSettings: Settings | null = settings
      ? {
          ...settings,
          ...updateRequests.reduce((acc, { fieldName, newValue }) => {
            acc[fieldName] = newValue ?? settings[fieldName];
            return acc;
          }, {} as Partial<Settings>),
        }
      : null;
    setSettings(newSettings);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newSettings),
      });

      if (!response.ok) {
        const errorMsg = (await response.json()).detail;
        throw new Error(errorMsg);
      }

      router.refresh();
      setPopup({
        message: "Configurações atualizadas com sucesso!",
        type: "success",
      });
    } catch (error) {
      // Revert the optimistic update
      setSettings(settings);
      console.error("Error updating settings:", error);
      setPopup({
        message: "Falha ao atualizar configurações",
        type: "error",
      });
    }
  }

  function handleToggleSettingsField(
    fieldName: keyof Settings,
    checked: boolean
  ) {
    if (fieldName === "anonymous_user_enabled" && checked) {
      setShowConfirmModal(true);
    } else {
      const updates: { fieldName: keyof Settings; newValue: any }[] = [
        { fieldName, newValue: checked },
      ];
      updateSettingField(updates);
    }
  }

  function handleConfirmAnonymousUsers() {
    const updates: { fieldName: keyof Settings; newValue: any }[] = [
      { fieldName: "anonymous_user_enabled", newValue: true },
    ];
    updateSettingField(updates);
    setShowConfirmModal(false);
  }

  function handleSetChatRetention() {
    const newValue = chatRetention === "" ? null : parseInt(chatRetention, 10);
    updateSettingField([
      { fieldName: "maximum_chat_retention_days", newValue },
    ]);
  }

  function handleClearChatRetention() {
    setChatRetention("");
    updateSettingField([
      { fieldName: "maximum_chat_retention_days", newValue: null },
    ]);
  }

  function handleCompanyNameBlur() {
    const originalValue = settings?.company_name || "";
    if (companyName !== originalValue) {
      updateSettingField([
        { fieldName: "company_name", newValue: companyName || null },
      ]);
    }
  }

  function handleCompanyDescriptionBlur() {
    const originalValue = settings?.company_description || "";
    if (companyDescription !== originalValue) {
      updateSettingField([
        {
          fieldName: "company_description",
          newValue: companyDescription || null,
        },
      ]);
    }
  }

  return (
    <>
      {popup}
      <Title className="mb-4">Configurações do workspace</Title>
      <label className="flex flex-col text-sm mb-4">
        <Label>Nome da empresa</Label>
        <SubLabel>
          Defina o nome da empresa usado no contexto de busca e chat.
        </SubLabel>
        <input
          type="text"
          className="mt-1 p-2 border rounded w-full max-w-xl"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          onBlur={handleCompanyNameBlur}
          placeholder="Digite o nome da empresa"
        />
      </label>

      <label className="flex flex-col text-sm mb-4">
        <Label>Descrição da empresa</Label>
        <SubLabel>
          Forneça uma breve descrição da empresa para contexto de busca e chat.
        </SubLabel>
        <InputTextArea
          className="mt-1 w-full max-w-xl"
          value={companyDescription}
          onChange={(event) => setCompanyDescription(event.target.value)}
          onBlur={handleCompanyDescriptionBlur}
          placeholder="Digite a descrição da empresa"
          rows={4}
        />
      </label>

      <Checkbox
        label="Rolagem automática"
        sublabel="Se ativado, a janela de chat rolará automaticamente até o final conforme novas linhas de texto forem geradas pelo modelo de IA. Isso pode ser substituído por configurações individuais do usuário."
        checked={settings.auto_scroll}
        onChange={(e) =>
          handleToggleSettingsField("auto_scroll", e.target.checked)
        }
      />
      <Checkbox
        label="Substituir temperatura padrão"
        sublabel="Se ativado, os usuários poderão substituir a temperatura padrão de cada assistente."
        checked={settings.temperature_override_enabled}
        onChange={(e) =>
          handleToggleSettingsField(
            "temperature_override_enabled",
            e.target.checked
          )
        }
      />
      <Checkbox
        label="Usuários anônimos"
        sublabel="Se ativado, os usuários não precisarão entrar para usar o Onyx."
        checked={settings.anonymous_user_enabled}
        onChange={(e) =>
          handleToggleSettingsField("anonymous_user_enabled", e.target.checked)
        }
      />

      <Checkbox
        label="Pesquisa profunda"
        sublabel="Pesquisa profunda está em Alpha. Não recomendado ativar. Use por sua conta e risco."
        checked={settings.deep_research_enabled ?? true}
        onChange={(e) =>
          handleToggleSettingsField("deep_research_enabled", e.target.checked)
        }
      />

      <Checkbox
        label="Desativar assistente padrão"
        sublabel="Quando ativado, o botão \"Nova sessão\" iniciará um novo chat com o agente atual em vez do assistente padrão. O assistente padrão ficará oculto para todos os usuários."
        checked={settings.disable_default_assistant ?? false}
        onChange={(e) =>
          handleToggleSettingsField(
            "disable_default_assistant",
            e.target.checked
          )
        }
      />

      {NEXT_PUBLIC_CLOUD_ENABLED && settings.anonymous_user_enabled && (
        <AnonymousUserPath setPopup={setPopup} />
      )}
      {showConfirmModal && (
        <Modal open onOpenChange={() => setShowConfirmModal(false)}>
          <Modal.Content>
            <Modal.Header
              icon={SvgAlertTriangle}
              title="Ativar usuários anônimos"
              onClose={() => setShowConfirmModal(false)}
            />
            <Modal.Body>
              <p>
                Tem certeza de que deseja ativar usuários anônimos? Isso
                permitirá que qualquer pessoa use o Onyx sem entrar.
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button secondary onClick={() => setShowConfirmModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleConfirmAnonymousUsers}>Confirmar</Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      )}
      {isEnterpriseEnabled && (
        <>
          <Title className="mt-8 mb-4">Configurações de chat</Title>
          <IntegerInput
            label="Retenção de chat"
            sublabel="Digite o número máximo de dias que você gostaria que o Onyx mantivesse as mensagens de chat. Se deixar este campo vazio, o Onyx nunca apagará as mensagens de chat."
            value={chatRetention === "" ? null : Number(chatRetention)}
            onChange={(e) => {
              const numValue = parseInt(e.target.value, 10);
              if (numValue >= 1 || e.target.value === "") {
                setChatRetention(e.target.value);
              }
            }}
            id="chatRetentionInput"
            placeholder="Retenção infinita"
          />
          <div className="mr-auto flex gap-2">
            <Button onClick={handleSetChatRetention} className="mr-auto">
              Definir limite de retenção
            </Button>
            <Button onClick={handleClearChatRetention} className="mr-auto">
              Manter todos
            </Button>
          </div>
        </>
      )}

      {/* Image Processing Settings */}
      <Title className="mt-8 mb-4">Processamento de imagens</Title>

      <div className="flex flex-col gap-2">
        <Checkbox
          label="Ativar extração e análise de imagens"
          sublabel="Extraia e analise imagens de documentos durante a indexação. Isso permite que o sistema processe imagens e crie descrições pesquisáveis delas."
          checked={settings.image_extraction_and_analysis_enabled ?? false}
          onChange={(e) =>
            handleToggleSettingsField(
              "image_extraction_and_analysis_enabled",
              e.target.checked
            )
          }
        />

        <Checkbox
          label="Ativar análise de imagens no momento da busca"
          sublabel="Analise imagens no momento da busca quando um usuário perguntar sobre imagens. Isso fornece análises mais detalhadas e específicas da consulta, mas pode aumentar a latência de busca."
          checked={settings.search_time_image_analysis_enabled ?? false}
          onChange={(e) =>
            handleToggleSettingsField(
              "search_time_image_analysis_enabled",
              e.target.checked
            )
          }
        />

        <IntegerInput
          label="Tamanho máximo de imagem para análise (MB)"
          sublabel="Imagens maiores que esse tamanho não serão analisadas para evitar uso excessivo de recursos."
          value={settings.image_analysis_max_size_mb ?? null}
          onChange={(e) => {
            const value = e.target.value ? parseInt(e.target.value) : null;
            if (value !== null && !isNaN(value) && value > 0) {
              updateSettingField([
                { fieldName: "image_analysis_max_size_mb", newValue: value },
              ]);
            }
          }}
          id="image-analysis-max-size"
          placeholder="Digite o tamanho máximo em MB"
        />
        {/* Default Vision LLM Section */}
        <div className="mt-4">
          <Label>LLM de visão padrão</Label>
          <SubLabel>
            Selecione o LLM padrão para análise de imagens. Este modelo será
            utilizado durante a indexação de imagens e no momento da consulta
            para resultados de busca, se as configurações acima estiverem
            habilitadas.
          </SubLabel>

          <div className="mt-2 max-w-xs">
            {!visionProviders || visionProviders.length === 0 ? (
              <div className="text-sm text-gray-500">
                Nenhum provedor de visão encontrado. Adicione um provedor de
                visão.
              </div>
            ) : visionProviders.length > 0 ? (
              <>
                <LLMSelector
                  userSettings={false}
                  llmProviders={visionProviders.map((provider) => ({
                    ...provider,
                    model_names: provider.vision_models,
                    display_model_names: provider.vision_models,
                  }))}
                  currentLlm={visionLLM}
                  onSelect={(value) => setVisionLLM(value)}
                />
                <Button
                  onClick={() => updateDefaultVisionProvider(visionLLM)}
                  className="mt-2"
                >
                  Definir LLM de visão padrão
                </Button>
              </>
            ) : (
              <div className="text-sm text-gray-500">
                Nenhum LLM com capacidade de visão encontrado. Adicione um
                provedor de LLM que suporte entrada de imagem.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
