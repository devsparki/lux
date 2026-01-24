import React, { ReactElement } from "react";
import { render, RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig } from "swr";

/**
 * Função customizada de renderização que envolve componentes com providers comuns
 * usados em toda a aplicação Onyx.
 */

interface AllProvidersProps {
  children: React.ReactNode;
  swrConfig?: Record<string, any>;
}

/**
 * Componente wrapper que fornece todos os providers de contexto necessários para testes.
 * Customize isto conforme necessário quando você descobrir mais providers globais no app.
 */
function AllTheProviders({ children, swrConfig = {} }: AllProvidersProps) {
  return (
    <SWRConfig
      value={{
        // Desabilita o deduping nos testes para garantir que cada teste obtenha dados atualizados
        dedupingInterval: 0,
        // Usa um Map em vez de cache para evitar vazamento de estado entre testes
        provider: () => new Map(),
        // Desabilita tentativas automáticas em erros nos testes para falhas mais rápidas
        shouldRetryOnError: false,
        // Mescla qualquer config customizada do SWR passada pelos testes
        ...swrConfig,
      }}
    >
      {children}
    </SWRConfig>
  );
}

interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  swrConfig?: Record<string, any>;
}

/**
 * Função customizada de renderização que envolve o componente com todos os providers.
 * Use isto em vez do render do @testing-library/react nos seus testes.
 *
 * @example
 * import { render, screen } from '@tests/setup/test-utils';
 *
 * test('renderiza o componente', () => {
 *   render(<MyComponent />);
 *   expect(screen.getByText('Hello')).toBeInTheDocument();
 * });
 *
 * @example
 * // Com config customizada do SWR para mockar respostas de API
 * render(<MyComponent />, {
 *   swrConfig: {
 *     fallback: {
 *       '/api/credentials': mockCredentials,
 *     },
 *   },
 * });
 */
const customRender = (
  ui: ReactElement,
  { swrConfig, ...options }: CustomRenderOptions = {}
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <AllTheProviders swrConfig={swrConfig}>{children}</AllTheProviders>
  );

  return render(ui, { wrapper: Wrapper, ...options });
};

// Reexporta tudo de @testing-library/react
export * from "@testing-library/react";
export { userEvent };

// Substitui render pelo nosso render customizado
export { customRender as render };

/**
 * Configura o userEvent com uma configuração otimizada para testes.
 * Todas as interações do usuário são automaticamente encapsuladas em act() para evitar warnings.
 * Use este helper em vez de usar userEvent.setup() diretamente.
 *
 * @example
 * const user = setupUser();
 * await user.click(button);
 * await user.type(input, "text");
 */
export function setupUser(options = {}) {
  const baseUser = userEvent.setup({
    // Configura para React 18 para reduzir warnings de act
    delay: null, // Digitação instantânea - agrupa (batch) melhor as atualizações de estado
    ...options,
  });

  // Encapsula todos os métodos do user-event em act() para evitar warnings de act.
  // Fazemos isso aqui para evitar que todos os pontos de uso precisem importar e envolver
  // user events em act().
  return new Proxy(baseUser, {
    get(target, prop) {
      const value = target[prop as keyof typeof target];

      // Só encapsula métodos (funções), não propriedades
      if (typeof value === "function") {
        return async (...args: any[]) => {
          const { act } = await import("@testing-library/react");
          return act(async () => {
            return (value as Function).apply(target, args);
          });
        };
      }

      return value;
    },
  });
}