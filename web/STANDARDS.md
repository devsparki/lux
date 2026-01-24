```markdown
# Padrões Web

Este documento descreve os padrões de código e as boas práticas para o projeto Next.js no diretório `web`.

## 1. Padrões de Importação

**Sempre use imports absolutos com o prefixo `@`.**

**Motivo:** Fica mais fácil mover arquivos, já que você não precisa atualizar esses imports. Isso torna modificações no codebase bem mais agradáveis.

```typescript
// ✅ Bom
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Text } from "@/refresh-components/texts/Text";

// ❌ Ruim
import { Button } from "../../../components/ui/button";
import { useAuth } from "./hooks/useAuth";
```

## 2. Funções de Componentes React

**Prefira funções normais em vez de arrow functions para componentes React.**

**Motivo:** Funções ficam mais fáceis de ler.

```typescript
// ✅ Bom
function UserProfile({ userId }: UserProfileProps) {
  return <div>User Profile</div>
}

// ❌ Ruim
const UserProfile = ({ userId }: UserProfileProps) => {
  return <div>User Profile</div>
}
```

## 3. Extração de Interface de Props

**Extraia os tipos de props para suas próprias interfaces.**

**Motivo:** Funções ficam mais fáceis de ler.

```typescript
// ✅ Bom
interface UserCardProps {
  user: User
  showActions?: boolean
  onEdit?: (userId: string) => void
}

function UserCard({ user, showActions = false, onEdit }: UserCardProps) {
  return <div>User Card</div>
}

// ❌ Ruim
function UserCard({
  user,
  showActions = false,
  onEdit
}: {
  user: User
  showActions?: boolean
  onEdit?: (userId: string) => void
}) {
  return <div>User Card</div>
}
```

## 4. Diretrizes de Espaçamento

**Prefira padding em vez de margins para espaçamento.**

**Motivo:** Queremos consolidar o uso em paddings em vez de margins.

```typescript
// ✅ Bom
<div className="p-4 space-y-2">
  <div className="p-2">Content</div>
</div>

// ❌ Ruim
<div className="m-4 space-y-2">
  <div className="m-2">Content</div>
</div>
```

## 5. Dark Mode no Tailwind

**É estritamente proibido usar o modificador `dark:` nas classes Tailwind, exceto para tratamento de ícones de logo.**

**Motivo:** O arquivo `colors.css` já define, COM MUITO CUIDADO, qual é a cor oposta exata de cada cor do modo claro. Sobrescrever esse comportamento é MUITO ruim e levará a quebras horríveis de UI.

**Exceção:** O helper `createLogoIcon` em `web/src/components/icons/icons.tsx` usa modificadores `dark:` (`dark:invert`, `dark:hidden`, `dark:block`) para lidar com ícones de logo de terceiros que não podem se adaptar automaticamente via `colors.css`. Este é o ÚNICO uso aceitável de modificadores de dark mode.

```typescript
// ✅ Bom - Componentes padrão usam `tailwind-themes/tailwind.config.js` / `src/app/css/colors.css`
<div className="bg-background-neutral-03 text-text-02">
  Content
</div>

// ✅ Bom - Ícones de logo com tratamento de dark mode via createLogoIcon
export const GithubIcon = createLogoIcon(githubLightIcon, {
  monochromatic: true,  // Vai aplicar dark:invert internamente
});

export const GitbookIcon = createLogoIcon(gitbookLightIcon, {
  darkSrc: gitbookDarkIcon,  // Vai usar dark:hidden/dark:block internamente
});

// ❌ Ruim - Sobrescritas manuais de dark mode
<div className="bg-white dark:bg-black text-black dark:text-white">
  Content
</div>
```

## 6. Utilitários de Nome de Classe

**Use o utilitário `cn` em vez de formatação de string crua para `className`.**

**Motivo:** `cn`s são mais fáceis de ler. Também permitem tipos mais complexos (ex.: arrays de strings) serem formatados corretamente (ele “achata” cada elemento do array). Como resultado, permite condicionais (ex.: `myCondition && "some-tailwind-class"`, que vira `false` quando `myCondition` é `false`) serem filtradas.

```typescript
import { cn } from '@/lib/utils'

// ✅ Bom
<div className={cn(
  'base-class',
  isActive && 'active-class',
  className
)}>
  Content
</div>

// ❌ Ruim
<div className={`base-class ${isActive ? 'active-class' : ''} ${className}`}>
  Content
</div>
```

## 7. Organização de Hooks Customizados

**Siga o layout “um hook por arquivo”. Cada hook deve ficar em seu próprio arquivo dentro de `web/src/hooks`.**

**Motivo:** É uma preferência de organização. Mantém o código limpo.

```typescript
// web/src/hooks/useUserData.ts
export function useUserData(userId: string) {
  // implementação do hook
}

// web/src/hooks/useLocalStorage.ts
export function useLocalStorage<T>(key: string, initialValue: T) {
  // implementação do hook
}
```

## 8. Uso de Ícones

**Use APENAS ícones do diretório `web/src/icons`. NÃO use ícones de `react-icons`, `lucide`, ou outras bibliotecas externas.**

**Motivo:** Temos uma seleção de ícones cuidadosamente curada que segue as diretrizes do Onyx. Não queremos misturar estilos estéticos diferentes.

```typescript
// ✅ Bom
import SvgX from "@/icons/x";
import SvgMoreHorizontal from "@/icons/more-horizontal";

// ❌ Ruim
import { User } from "lucide-react";
import { FiSearch } from "react-icons/fi";
```

**Ícones faltando**: Se um ícone for necessário e não existir em `web/src/icons`, importe-o do Figma usando a ferramenta Figma MCP e adicione-o ao diretório de ícones.
Se precisar de ajuda nesse passo, fale com `raunak@onyx.app`.

## 9. Renderização de Texto

**Prefira usar o componente `refresh-components/texts/Text` para toda renderização de texto. Evite nós de texto “soltos”.**

**Motivo:** O componente `Text` é totalmente compatível com os estilos do Figma. Ele oferece utilitários fáceis para especificar cor e tamanho da fonte via flags.

```typescript
// ✅ Bom
import { Text } from '@/refresh-components/texts/Text'

function UserCard({ name }: { name: string }) {
  return (
    <Text
      {/* A flag `text03` faz o texto ser renderizado com o cinza da escala 3 */}
      text03
      {/* A flag `mainAction` faz o texto usar fonte + line-height + peso de "main-action", conforme o Figma */}
      mainAction
    >
      {name}
    </Text>
  )
}

// ❌ Ruim
function UserCard({ name }: { name: string }) {
  return (
    <div>
      <h2>{name}</h2>
      <p>User details</p>
    </div>
  )
}
```

## 10. Uso de Componentes

**Evite fortemente componentes HTML de input “crus”. Sempre use componentes de `web/src/refresh-components` ou `web/lib/opal/src`.**

**Motivo:** Dedicamos muito esforço para unificar os componentes renderizados no app Onyx. Usar componentes crus quebra a UI do app e deixa o sistema mais confuso.

```typescript
// ✅ Bom
import Button from '@/refresh-components/buttons/Button'
import InputTypeIn from '@/refresh-components/inputs/InputTypeIn'
import SvgPlusCircle from '@/icons/plus-circle'

function ContactForm() {
  return (
    <form>
      <InputTypeIn placeholder="Search..." />
      <Button type="submit" leftIcon={SvgPlusCircle}>Submit</Button>
    </form>
  )
}

// ❌ Ruim
function ContactForm() {
  return (
    <form>
      <input placeholder="Name" />
      <textarea placeholder="Message" />
      <button type="submit">Submit</button>
    </form>
  )
}
```

## 11. Cores

**Sempre use sobrescritas customizadas para cores e bordas, em vez das cores padrão do Tailwind CSS. Essas sobrescritas ficam em `web/tailwind-themes/tailwind.config.js`.**

**Motivo:** Nosso sistema de cores usa variáveis CSS que lidam automaticamente com dark mode e mantêm consistência de design. Cores padrão do Tailwind ignoram esse sistema.

**Categorias de cores disponíveis:**
- **Texto:** `text-01` até `text-05`, `text-inverted-XX`
- **Fundos:** `background-neutral-XX`, `background-tint-XX` (e variantes invertidas)
- **Bordas:** `border-01` até `border-05`, `border-inverted-XX`
- **Ações:** `action-link-XX`, `action-danger-XX`
- **Status:** `status-info-XX`, `status-success-XX`, `status-warning-XX`, `status-error-XX`
- **Tema:** `theme-primary-XX`, `theme-red-XX`, `theme-blue-XX`, etc.

```typescript
// ✅ Bom - Use classes de cor customizadas do Onyx
<div className="bg-background-neutral-01 border border-border-02" />
<div className="bg-background-tint-02 border border-border-01" />
<div className="bg-status-success-01" />
<div className="bg-action-link-01" />
<div className="bg-theme-primary-05" />

// ❌ Ruim - NÃO use cores padrão do Tailwind
<div className="bg-gray-100 border border-gray-300 text-gray-600" />
<div className="bg-white border border-slate-200" />
<div className="bg-green-100 text-green-700" />
<div className="bg-blue-100 text-blue-600" />
<div className="bg-indigo-500" />
```

## 12. Busca de Dados

**Prefira usar `useSWR` para busca de dados. Em geral, dados devem ser buscados no client side. Componentes que precisam de dados devem exibir um loader/placeholder enquanto esperam. Prefira carregar dados dentro do componente que precisa deles, em vez de carregar no nível superior e passar por props.**

**Motivo:** Busca no client side permite renderizar a “estrutura” da página sem esperar o carregamento dos dados, trazendo uma UX mais ágil. Carregar onde é necessário reduz dependências entre um componente e seus componentes pai.
```