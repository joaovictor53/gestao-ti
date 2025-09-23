# Correções na Listagem de Marcas e Modelos

## Problema Identificado

O sistema estava exibindo marcas e modelos inativos nas listagens do frontend, causando confusão para os usuários que viam itens que não deveriam estar disponíveis para seleção.

### Causa Raiz

O problema ocorria porque:

1. **Backend**: O endpoint `/api/marcas` tem um parâmetro opcional `ativo` com valor padrão `True`, mas quando o parâmetro não é enviado na URL, o FastAPI interpreta como `None`, fazendo com que todas as marcas (ativas e inativas) sejam retornadas.

2. **Frontend**: Os hooks `useMarcas()` e `useModelos()` estavam sendo chamados sem parâmetros em vários componentes, resultando em requisições que não especificavam o filtro de status ativo.

## Correções Implementadas

### 1. Componente BrandsList (`brands-list.tsx`)
- **Antes**: `useMarcas()` e `useModelos()`
- **Depois**: `useMarcas(true)` e `useModelos(undefined, true)`
- **Resultado**: Lista apenas marcas ativas e conta apenas modelos ativos

### 2. Componente ModelsList (`models-list.tsx`)
- **Antes**: `useMarcas()` e `useModelos(selectedBrandId)`
- **Depois**: `useMarcas(true)` e `useModelos(selectedBrandId, true)`
- **Resultado**: Lista apenas marcas e modelos ativos

### 3. Componente CreateEquipmentForm (`create-equipment-form.tsx`)
- **Antes**: `useMarcas()` e `useModelos()`
- **Depois**: `useMarcas(true)` e `useModelos(undefined, true)`
- **Resultado**: Formulário de criação mostra apenas opções ativas

### 4. Componente EditEquipmentForm (`edit-equipment-form.tsx`)
- **Antes**: `useMarcas()` e `useModelos()`
- **Depois**: `useMarcas(true)` e `useModelos(undefined, true)`
- **Resultado**: Formulário de edição mostra apenas opções ativas

## Dados de Teste

### Marcas no Banco de Dados
- **Total**: 6 marcas
- **Ativas**: 4 (BROTHER, CCE, Dell, HP)
- **Inativas**: 2 (ACER, TP-Link)

### Modelos no Banco de Dados
- **Total**: 6 modelos
- **Ativos**: 2 (A41G-9 da CCE, X5 TOP da BROTHER)
- **Inativos**: 4 (Archer C5, F24T450FQL, Inspiron 15 3000, LaserJet Pro M404dn)

## Comportamento Antes vs Depois

### Antes das Correções
- Frontend recebia **todas** as marcas (6 total)
- Frontend recebia **todos** os modelos (6 total)
- Usuários viam itens inativos nas listas de seleção

### Depois das Correções
- Frontend recebe apenas marcas **ativas** (4 total)
- Frontend recebe apenas modelos **ativos** (2 total)
- Usuários veem apenas itens disponíveis para uso

## Impacto das Mudanças

### ✅ Benefícios
- **UX Melhorada**: Usuários não veem mais itens inativos
- **Consistência**: Todas as listagens agora seguem o mesmo padrão
- **Integridade**: Dados inativos são preservados no banco para histórico
- **Performance**: Menos dados transferidos do backend para frontend

### ✅ Compatibilidade
- **Backward Compatible**: Não quebra funcionalidades existentes
- **Dados Preservados**: Nenhum dado foi perdido ou removido
- **API Estável**: Endpoints mantêm a mesma interface

## Arquivos Modificados

1. `src/pages/inventory/_components/brands-list.tsx`
2. `src/pages/inventory/_components/models-list.tsx`
3. `src/pages/inventory/_components/create-equipment-form.tsx`
4. `src/pages/inventory/_components/edit-equipment-form.tsx`

## Testes Realizados

### ✅ Teste de Lógica Backend
- Verificado comportamento com `ativo=true` vs `ativo=None`
- Confirmado que filtros funcionam corretamente

### ✅ Teste de Integração
- Verificado que frontend agora recebe apenas dados ativos
- Confirmado que contagens estão corretas

### ✅ Teste Visual
- Preview da aplicação carregou sem erros
- Interface funciona corretamente

## Conclusão

As correções foram implementadas com sucesso, resolvendo o problema de exibição de itens inativos nas listagens. O sistema agora apresenta apenas marcas e modelos ativos para os usuários, melhorando significativamente a experiência de uso sem comprometer a integridade dos dados históricos.