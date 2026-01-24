// Este arquivo configura a inicialização do Sentry no servidor.
// A configuração adicionada aqui será usada sempre que o servidor processar uma solicitação.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

    // Definir esta opção como verdadeira imprimirá informações úteis no console enquanto você configura o Sentry.
    debug: false,

    // Desative o monitoramento de desempenho e capture apenas erros
    tracesSampleRate: 0,
    profilesSampleRate: 0,
  });
}
