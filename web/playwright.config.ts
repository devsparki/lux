import { defineConfig, devices } from "@playwright/test";
import * as dotenv from "dotenv";

dotenv.config({ path: ".vscode/.env" });

export default defineConfig({
  globalSetup: require.resolve("./tests/e2e/global-setup"),
  timeout: 100000, // timeout de 100 segundos
  expect: {
    timeout: 15000, // timeout de 15 segundos para todas as asserções para reduzir flakiness
  },
  retries: process.env.CI ? 2 : 0, // Reexecuta testes falhos 2 vezes no CI, 0 localmente

  // Ao debugar, comente a primeira linha de `workers` e descomente a segunda.
  // A segunda roda os testes em série, o que ajuda ao usar o playwright-debugger
  // para passar por cada etapa do teste.
  // - @raunakab
  workers: process.env.CI ? 2 : undefined, // Limita a 2 workers paralelos no CI para reduzir flakiness
  // workers: 1,

  reporter: [
    ["list"],
    // Aviso: descomentar o reporter html pode fazer com que o diretório
    // chromatic-archives seja deletado após a execução, o que quebrará o CI.
    // [
    //   "html",
    //   {
    //     outputFolder: "test-results", // ou qualquer diretório que você queira
    //     open: "never", // pode ser: 'always' | 'on-failure' | 'never'
    //   },
    // ],
  ],
  // Rodar apenas testes do Playwright no diretório tests/e2e (ignorar testes do Jest em src/)
  testMatch: /.*\/tests\/e2e\/.*\.spec\.ts/,
  outputDir: "test-results",
  use: {
    // URL base da aplicação; pode ser sobrescrita via variável de ambiente BASE_URL
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    // Captura trace em caso de falha
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "admin",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 720 },
        storageState: "admin_auth.json",
      },
      grepInvert: /@exclusive/,
    },
    {
      name: "no-auth",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 720 },
      },
      grepInvert: /@exclusive/,
    },
    {
      // esta suite roda de forma independente e em série + mais devagar
      // devemos ter cuidado para não “inchar” esta suite
      name: "exclusive",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 720 },
        storageState: "admin_auth.json",
      },
      grep: /@exclusive/,
      workers: 1,
    },
  ],
});