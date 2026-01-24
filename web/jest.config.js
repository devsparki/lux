/**
 * Configuração do Jest com projetos separados para diferentes ambientes de teste.
 *
 * Usamos dois projetos separados:
 * 1. "unit" - Ambiente Node para testes unitários puros (sem necessidade de DOM)
 * 2. "integration" - Ambiente jsdom para testes de integração com React
 *
 * Isso nos permite executar os testes com o ambiente correto automaticamente,
 * sem precisar de comentários @jest-environment em cada arquivo de teste.
 */

// Configuração compartilhada
const sharedConfig = {
  preset: "ts-jest",
  setupFilesAfterEnv: ["<rootDir>/tests/setup/jest.setup.ts"],

  // Performance: usa 50% dos núcleos de CPU para execução em paralelo
  maxWorkers: "50%",

  moduleNameMapper: {
    // Mock de arquivos CSS (antes da resolução de alias de caminho)
    // Assets CSS/estáticos não podem ser executados em testes e precisam ser mockados
    "^@/.*\\.(css|less|scss|sass)$": "<rootDir>/tests/setup/mocks/cssMock.js",
    "^katex/dist/katex.min.css$": "<rootDir>/tests/setup/mocks/cssMock.js",
    "\\.(css|less|scss|sass)$": "<rootDir>/tests/setup/mocks/cssMock.js",
    // Mock de imports de arquivos estáticos
    "\\.(jpg|jpeg|png|gif|svg|woff|woff2|ttf|eot)$":
      "<rootDir>/tests/setup/fileMock.js",
    // Mock de componentes específicos que têm dependências complexas
    "^@/components/user/UserProvider$":
      "<rootDir>/tests/setup/mocks/components/UserProvider.tsx",
    // Aliases de caminho (devem vir depois dos mocks específicos)
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@tests/(.*)$": "<rootDir>/tests/$1",
    "^@opal$": "<rootDir>/lib/opal/src/index.ts",
    "^@opal/(.*)$": "<rootDir>/lib/opal/src/$1",
  },

  testPathIgnorePatterns: ["/node_modules/", "/tests/e2e/", "/.next/"],

  // Transforma ES Modules em node_modules para CommonJS para compatibilidade com o Jest
  // Adicione pacotes aqui quando encontrar: "SyntaxError: Unexpected token 'export'"
  // Esses pacotes são distribuídos como ESM e precisam ser transformados para funcionar no Jest
  transformIgnorePatterns: [
    "/node_modules/(?!(" +
      [
        // Auth & Security
        "jose",
        // Bibliotecas de UI
        "@radix-ui",
        "@headlessui",
        "@phosphor-icons",
        // Testes & Mocking
        "msw",
        "until-async",
        // Markdown & Syntax Highlighting
        "react-markdown",
        "remark-.*", // Todos os pacotes remark
        "rehype-.*", // Todos os pacotes rehype
        "unified",
        "lowlight",
        "highlight\\.js",
        // Utilitários de Markdown
        "bail",
        "is-plain-obj",
        "trough",
        "vfile",
        "vfile-.*", // Todos os pacotes vfile
        "unist-.*", // Todos os pacotes unist
        "mdast-.*", // Todos os pacotes mdast
        "hast-.*", // Todos os pacotes hast
        "hastscript",
        "micromark.*", // Todos os pacotes micromark
        "decode-named-character-reference",
        "character-entities",
        "devlop",
        "comma-separated-tokens",
        "property-information",
        "space-separated-tokens",
        "html-void-elements",
        "html-url-attributes",
        "aria-attributes",
        "web-namespaces",
        "svg-tag-names",
        "style-to-object",
        "inline-style-parser",
        "ccount",
        "escape-string-regexp",
        "markdown-table",
        "longest-streak",
        "zwitch",
        "trim-lines",
        "stringify-entities",
        "estree-.*", // Todos os pacotes estree
      ].join("|") +
      ")/)",
  ],

  transform: {
    "^.+\\.(t|j)sx?$": [
      "ts-jest",
      {
        // Performance: desabilita type-checking nos testes (os tipos são verificados pelo tsc)
        isolatedModules: true,
        tsconfig: {
          jsx: "react-jsx",
          // Permite que o ts-jest processe arquivos JavaScript vindos do node_modules
          allowJs: true,
        },
      },
    ],
  },

  // Performance: mantém cache de resultados entre execuções
  cache: true,
  cacheDirectory: "<rootDir>/.jest-cache",

  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/*.stories.tsx",
  ],

  coveragePathIgnorePatterns: ["/node_modules/", "/tests/", "/.next/"],

  // Performance: limpa mocks automaticamente entre testes
  clearMocks: true,
  resetMocks: false,
  restoreMocks: false,
};

module.exports = {
  projects: [
    {
      displayName: "unit",
      ...sharedConfig,
      testEnvironment: "node",
      testMatch: [
        // Testes unitários puros que não precisam de DOM
        "**/src/**/codeUtils.test.ts",
        "**/src/lib/**/*.test.ts",
        "**/src/app/**/services/*.test.ts",
        "**/src/refresh-components/**/*.test.ts",
        // Adicione mais padrões aqui conforme você adicionar mais testes unitários
      ],
    },
    {
      displayName: "integration",
      ...sharedConfig,
      testEnvironment: "jsdom",
      testMatch: [
        // Testes de integração de componentes React
        "**/src/app/**/*.test.tsx",
        "**/src/components/**/*.test.tsx",
        "**/src/lib/**/*.test.tsx",
        "**/src/refresh-components/**/*.test.tsx",
        // Adicione mais padrões aqui conforme você adicionar mais testes de integração
      ],
    },
  ],
};