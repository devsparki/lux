import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// Informar ao React 18+ que este é um ambiente de teste onde act() está disponível
// Isso suprime warnings do tipo "not configured to support act(...)"
// @ts-ignore
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Polyfill de TextEncoder/TextDecoder (necessário para algumas bibliotecas)
global.TextEncoder = TextEncoder as any;
global.TextDecoder = TextDecoder as any;

// Só configurar mocks específicos de browser se estivermos em um ambiente jsdom
if (typeof window !== "") {
  // Polyfill de fetch para jsdom
  // @ts-ignore
  import("whatwg-fetch");

  // Mock de BroadcastChannel para JSDOM
  global.BroadcastChannel = class BroadcastChannel {
    constructor(public name: string) {}
    postMessage() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() {
      return true;
    }
  } as any;

  // Mock de window.matchMedia para componentes responsivos
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(), // deprecated
      removeListener: jest.fn(), // deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  // Mock de IntersectionObserver
  global.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    takeRecords() {
      return [];
    }
    unobserve() {}
  } as any;

  // Mock de ResizeObserver
  global.ResizeObserver = class ResizeObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    unobserve() {}
  } as any;

  // Mock de window.scrollTo
  global.scrollTo = jest.fn();
}

// Suprime erros conhecidos específicos do console que não são acionáveis nos testes.
// Este padrão é recomendado para lidar com warnings de bibliotecas de terceiros:
// https://github.com/testing-library/user-event/issues/1114#issuecomment-1876164351
//
// O pacote compose-refs do Radix UI dispara atualizações de estado durante o unmount
// do componente, o que faz o React emitir warnings do tipo "not configured to support act".
// Isso acontece porque as atualizações ocorrem na fase de commit do React, fora de qualquer
// limite (boundary) de act(). O flag IS_REACT_ACT_ENVIRONMENT não ajuda porque o globalThis
// do jsdom é configurado antes do nosso arquivo de setup rodar.
const SUPPRESSED_ERRORS = [
  "The current testing environment is not configured to support act",
] as const;

const originalError = console.error;
console.error = (...args: any[]) => {
  if (
    typeof args[0] === "string" &&
    SUPPRESSED_ERRORS.some((error) => args[0].includes(error))
  ) {
    return;
  }
  originalError.call(console, ...args);
};