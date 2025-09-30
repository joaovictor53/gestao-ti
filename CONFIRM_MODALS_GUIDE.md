# Guia de Modais de Confirmação Personalizados

Este projeto agora utiliza modais de confirmação personalizados em vez do `window.confirm()` nativo do JavaScript, proporcionando uma experiência de usuário mais consistente e moderna.

## 🎯 Funcionalidades Implementadas

### 1. **Confirmação Automática para Exclusões via API**
- Todas as requisições DELETE são automaticamente interceptadas
- Um modal personalizado é exibido antes da exclusão
- Mensagens personalizadas podem ser definidas via header `X-Confirm-Message`

### 2. **Hook para Confirmações Locais**
- `useConfirm()` para confirmações específicas de componentes
- Cada componente gerencia seu próprio modal

### 3. **Contexto Global para Confirmações**
- `useGlobalConfirm()` para confirmações que usam o modal global
- Ideal para ações que não são exclusões via API

## 📋 Como Usar

### Confirmações Automáticas (Exclusões via API)

```typescript
// As exclusões via API automaticamente mostram o modal
await api.delete('/api/usuarios/123')

// Com mensagem personalizada
await api.delete('/api/usuarios/123', {
  headers: {
    'X-Confirm-Message': 'Tem certeza que deseja excluir este usuário? Esta ação é irreversível.'
  }
})
```

### Confirmações Locais (Hook useConfirm)

```typescript
import { useConfirm } from '@/hooks/use-confirm'

const MyComponent = () => {
  const { confirm, ConfirmComponent } = useConfirm()

  const handleAction = async () => {
    const confirmed = await confirm({
      title: 'Confirmar Ação',
      description: 'Deseja realmente executar esta ação?',
      confirmText: 'Sim, executar',
      cancelText: 'Cancelar',
      variant: 'destructive'
    })

    if (confirmed) {
      // Executar ação
    }
  }

  return (
    <div>
      <Button onClick={handleAction}>Executar Ação</Button>
      <ConfirmComponent />
    </div>
  )
}
```

### Confirmações Globais (Contexto)

```typescript
import { useGlobalConfirm } from '@/contexts/ConfirmContext'

const MyComponent = () => {
  const { confirm } = useGlobalConfirm()

  const handleAction = async () => {
    const confirmed = await confirm({
      title: 'Ação Global',
      description: 'Esta confirmação usa o modal global.',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      variant: 'default'
    })

    if (confirmed) {
      // Executar ação
    }
  }

  return (
    <Button onClick={handleAction}>Ação Global</Button>
  )
}
```

## ⚙️ Opções de Configuração

### ConfirmOptions

```typescript
interface ConfirmOptions {
  title?: string           // Título do modal (padrão: "Confirmar ação")
  description?: string     // Descrição/mensagem (padrão: mensagem genérica)
  confirmText?: string     // Texto do botão confirmar (padrão: "Confirmar")
  cancelText?: string      // Texto do botão cancelar (padrão: "Cancelar")
  variant?: 'default' | 'destructive'  // Estilo do botão (padrão: "destructive")
}
```

### Variantes

- **`default`**: Botão azul padrão para ações normais
- **`destructive`**: Botão vermelho para ações destrutivas (exclusões, etc.)

## 🏗️ Arquitetura

### Componentes Criados

1. **`ConfirmDialog`** (`/src/components/ui/confirm-dialog.tsx`)
   - Componente base do modal de confirmação
   - Usa AlertDialog do shadcn/ui

2. **`ConfirmProvider`** (`/src/contexts/ConfirmContext.tsx`)
   - Contexto global para gerenciar confirmações
   - Fornece função global para o api.ts

3. **`useConfirm`** (`/src/hooks/use-confirm.tsx`)
   - Hook para confirmações locais
   - Cada componente tem seu próprio modal

4. **`ConfirmInitializer`** (`/src/components/ConfirmInitializer.tsx`)
   - Inicializa a função global de confirmação
   - Conecta o contexto com o api.ts

### Fluxo de Funcionamento

1. **App.tsx** envolve a aplicação com `ConfirmProvider`
2. **ConfirmInitializer** registra a função global
3. **api.ts** intercepta requisições DELETE e usa o modal
4. **Componentes** podem usar `useConfirm` ou `useGlobalConfirm`

## 🔄 Migração do window.confirm()

### Antes
```typescript
const confirmed = window.confirm('Deseja excluir?')
if (confirmed) {
  // executar ação
}
```

### Depois (Confirmação Local)
```typescript
const { confirm, ConfirmComponent } = useConfirm()

const confirmed = await confirm({
  description: 'Deseja excluir?'
})
if (confirmed) {
  // executar ação
}

// No JSX
return (
  <div>
    {/* seu componente */}
    <ConfirmComponent />
  </div>
)
```

### Depois (Confirmação Global)
```typescript
const { confirm } = useGlobalConfirm()

const confirmed = await confirm({
  description: 'Deseja excluir?'
})
if (confirmed) {
  // executar ação
}
```

## ✅ Benefícios

1. **Consistência Visual**: Todos os modais seguem o design system
2. **Melhor UX**: Modais mais bonitos e responsivos
3. **Flexibilidade**: Mensagens e estilos personalizáveis
4. **Automação**: Exclusões via API são automaticamente interceptadas
5. **Fallback**: Mantém compatibilidade com window.confirm() se necessário

## 🧪 Testando

Para testar os modais, você pode:

1. Tentar excluir qualquer item no sistema (usuários, materiais, etc.)
2. Usar o componente de exemplo em `/src/components/ExampleConfirmUsage.tsx`
3. Verificar que não há mais `window.confirm()` sendo usado

Os modais devem aparecer com o design personalizado em vez do alerta nativo do navegador.