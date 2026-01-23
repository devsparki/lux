"use client";

import useSWR from "swr";
import { useContext, useState } from "react";

import { PopupSpec } from "@/components/admin/connectors/Popup";
import Button from "@/refresh-components/buttons/Button";
import { SettingsContext } from "@/components/settings/SettingsProvider";
import { Card } from "@/refresh-components/cards";
import Text from "@/refresh-components/texts/Text";
import InputTypeIn from "@/refresh-components/inputs/InputTypeIn";
import CopyIconButton from "@/refresh-components/buttons/CopyIconButton";
import * as GeneralLayouts from "@/layouts/general-layouts";
import SimpleLoader from "@/refresh-components/loaders/SimpleLoader";

export function AnonymousUserPath({
  setPopup,
}: {
  setPopup: (popup: PopupSpec) => void;
}) {
  const settings = useContext(SettingsContext);
  const [customPath, setCustomPath] = useState<string | null>(null);

  const {
    data: anonymousUserPath,
    error,
    mutate,
    isLoading,
  } = useSWR("/api/tenants/anonymous-user-path", (url) =>
    fetch(url)
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        return data.anonymous_user_path;
      })
  );

  if (error) {
    console.error("Failed to fetch anonymous user path:", error);
  }

  async function handleCustomPathUpdate() {
    try {
      // Validate custom path
      if (!customPath || !customPath.trim()) {
        setPopup({
          message: "O caminho personalizado não pode estar vazio",
          type: "error",
        });
        return;
      }

      if (!/^[a-zA-Z0-9-]+$/.test(customPath)) {
        setPopup({
          message:
            "O caminho personalizado só pode conter letras, números e hífens",
          type: "error",
        });
        return;
      }
      const response = await fetch(
        `/api/tenants/anonymous-user-path?anonymous_user_path=${encodeURIComponent(
          customPath
        )}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        const detail = await response.json();
        setPopup({
          message:
            detail.detail || "Falha ao atualizar o caminho de usuário anônimo",
          type: "error",
        });
        return;
      }
      mutate(); // Revalidate the SWR cache
      setPopup({
        message: "Caminho de usuário anônimo atualizado com sucesso!",
        type: "success",
      });
    } catch (error) {
      setPopup({
        message: `Falha ao atualizar o caminho de usuário anônimo: ${error}`,
        type: "error",
      });
      console.error("Error updating anonymous user path:", error);
    }
  }

  return (
    <div className="max-w-xl">
      <Card gap={0}>
        <GeneralLayouts.Section alignItems="start" gap={0.5}>
          <Text headingH3>Acesso de usuário anônimo</Text>
          <Text secondaryBody text03>
            Ative para permitir que usuários anônimos acessem todos os
            conectores públicos no seu workspace. Usuários anônimos não poderão
            acessar conteúdo privado ou restrito.
          </Text>
        </GeneralLayouts.Section>

        {isLoading ? (
          <SimpleLoader className="self-center animate-spin mt-4" />
        ) : (
          <>
            <GeneralLayouts.Section flexDirection="row" gap={0.5}>
              <Text mainContentBody text03>
                {settings?.webDomain}/anonymous/
              </Text>
              <InputTypeIn
                placeholder="seu-caminho-personalizado"
                value={customPath ?? anonymousUserPath ?? ""}
                onChange={(e) => setCustomPath(e.target.value)}
                showClearButton={false}
              />
            </GeneralLayouts.Section>

            <GeneralLayouts.Section
              flexDirection="row"
              gap={0.5}
              justifyContent="start"
            >
              <Button onClick={handleCustomPathUpdate}>Atualizar caminho</Button>
              <CopyIconButton
                getCopyText={() =>
                  `${settings?.webDomain}/anonymous/${anonymousUserPath ?? ""}`
                }
                tooltip="Copiar link de convite"
                secondary
              />
            </GeneralLayouts.Section>
          </>
        )}
      </Card>
    </div>
  );
}
