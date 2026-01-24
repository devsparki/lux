```markdown
<!-- ONYX_METADATA={"link": "https://github.com/onyx-dot-app/onyx/blob/main/web/README.md"} -->

Este é um projeto [Next.js](https://nextjs.org/) criado com [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Começando

Instale node / npm: https://docs.npmjs.com/downloading-and-installing-node-js-and-npm  
Instale todas as dependências: `npm i`.

Depois, execute o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver o resultado.

_Nota:_ se você estiver tendo problemas para acessar o endereço acima, tente definir a variável de ambiente
`WEB_DOMAIN` como `http://127.0.0.1:3000` e acesse por esse endereço.

> [!TIP]
> Os pacotes são instalados automaticamente ao trocar de branch após mudanças no `package.json`, com o [pre-commit](https://github.com/onyx-dot-app/onyx/blob/main/CONTRIBUTING.md#formatting-and-linting) configurado.

### Conectando a um Backend na Nuvem

Para testar seu servidor local de desenvolvimento do frontend contra um backend na nuvem (ex.: staging ou produção),
crie um arquivo `.env.local` no diretório `web/` com a seguinte configuração:

```text
# Apontar o servidor local de dev para um backend na nuvem
INTERNAL_URL=https://st-dev.onyx.app/api

# Cookie de debug de autenticação para autenticar contra o backend remoto
# Esse cookie é injetado automaticamente nas requisições da API quando em modo de desenvolvimento
# Para obter este valor:
#   1. Acesse https://st-dev.onyx.app (ou a URL do backend alvo) e faça login
#   2. Abra o DevTools (F12) → Application → Cookies → [o domínio do seu backend]
#   3. Encontre o cookie "fastapiusersauth" e copie o valor
#   4. Cole o valor abaixo (sem aspas)
# Nota: este cookie pode expirar, então talvez você precise atualizá-lo periodicamente
DEBUG_AUTH_COOKIE=seu_valor_de_cookie_aqui
```

Por padrão, isso _NÃO_ sobrescreve cookies existentes; portanto, se você já tiver feito login antes,
talvez precise apagar os cookies do domínio `localhost`.

**Notas importantes:**

- O arquivo `.env.local` deve ser criado no diretório `web/` (no mesmo nível do `package.json`)
- Após criar ou modificar o `.env.local`, reinicie o servidor de desenvolvimento para que as mudanças tenham efeito
- O `DEBUG_AUTH_COOKIE` é usado apenas em modo de desenvolvimento (`NODE_ENV=development`)
- Se `INTERNAL_URL` não estiver definido, o frontend se conectará ao backend local em `http://127.0.0.1:8080`
- Mantenha seu `.env.local` seguro e nunca faça commit dele no controle de versão (ele já deve estar no `.gitignore`)

## Testes

Este processo de testes vai resetar sua aplicação para um estado limpo.
Não execute esses testes se você não quiser fazer isso!

Suba a aplicação inteira.

0. Instale as dependências do Playwright

```bash
cd web
npx playwright install
```

1. Resetar a instância

```bash
cd backend
export PYTEST_IGNORE_SKIP=true
pytest -s tests/integration/tests/playwright/test_playwright.py
```

Se você não quiser resetar sua instância local, ainda pode executar os testes do Playwright
com `SKIP_AUTH=true`. Isso é conveniente, mas é um pouco diferente do que acontece no CI,
então os testes podem passar localmente e falhar no CI.

```bash
cd web
SKIP_AUTH=true npx playwright test create_and_edit_assistant.spec.ts --project=no-auth
```

2. Executar o Playwright

```bash
cd web
npx playwright test
```

Para executar um único teste:

```bash
npx playwright test landing-page.spec.ts
```

Se estiver rodando localmente, as opções interativas podem ajudar você a ver exatamente o que está acontecendo no teste.

```bash
npx playwright test --ui
npx playwright test --headed
```

3. Inspecionar resultados

Por padrão, o `playwright.config.ts` está configurado para salvar os resultados em:

```text
web/test-results
```

4. Enviar resultados para o Chromatic (Opcional)

Este passo normalmente não seria executado por desenvolvedores terceiros, mas desenvolvedores internos
podem usar isso para troubleshooting e testes locais.

```bash
cd web
npx chromatic --playwright --project-token={seu token aqui}
```
```