// Este arquivo configura a inicialização do Sentry para recursos de borda (middleware, rotas de borda etc.).
// A configuração adicionada aqui será usada sempre que um dos recursos de borda for carregado.
// Observe que esta configuração não está relacionada ao Vercel Edge Runtime e também é necessária ao executar localmente.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    // Capturar apenas exceções não tratadas
    tracesSampleRate: 0,
    debug: false,
  });
}
