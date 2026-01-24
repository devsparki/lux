/**
 * Mock para @/components/user/UserProvider
 *
 * Por que este mock existe:
 * O UserProvider real exige props complexas (authTypeMetadata, settings, user)
 * que não são relevantes para a maioria dos testes de integração de componentes.
 * Este mock fornece um hook useUser() simples com valores padrão seguros.
 *
 * Uso:
 * Aplicado automaticamente via moduleNameMapper no jest.config.js.
 * Qualquer componente que importe de "@/components/user/UserProvider" vai receber este mock.
 *
 * Para customizar valores do usuário em um teste específico:
 * Você precisaria:
 * 1. Passar props para o UserProvider real (exige desabilitar este mock para aquele teste)
 * 2. Estender este mock para aceitar valores customizados via uma função de setup
 */
import React, { createContext, useContext } from "react";

interface UserContextType {
  user: any;
  isAdmin: boolean;
  isCurator: boolean;
  refreshUser: () => Promise<void>;
  isCloudSuperuser: boolean;
  updateUserAutoScroll: (autoScroll: boolean) => Promise<void>;
  updateUserShortcuts: (enabled: boolean) => Promise<void>;
  toggleAssistantPinnedStatus: (
    currentPinnedAssistantIDs: number[],
    assistantId: number,
    isPinned: boolean
  ) => Promise<boolean>;
  updateUserTemperatureOverrideEnabled: (enabled: boolean) => Promise<void>;
  updateUserPersonalization: (personalization: any) => Promise<void>;
}

const mockUserContext: UserContextType = {
  user: null,
  isAdmin: false,
  isCurator: false,
  refreshUser: async () => {},
  isCloudSuperuser: false,
  updateUserAutoScroll: async () => {},
  updateUserShortcuts: async () => {},
  toggleAssistantPinnedStatus: async () => true,
  updateUserTemperatureOverrideEnabled: async () => {},
  updateUserPersonalization: async () => {},
};

const UserContext = createContext<UserContextType | undefined>(mockUserContext);

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  return (
    <UserContext.Provider value={mockUserContext}>
      {children}
    </UserContext.Provider>
  );
}