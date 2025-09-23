# Plano de Migração do Schema

## Análise do Schema Atual vs Schema Proposto

### Schema Atual (Simples)
- Modelo `Chamado` básico
- Apenas título, descrição, status e prioridade
- Sem rastreamento de usuários
- Sem sistema de comentários
- Sem departamentos

### Schema Proposto (Baseado no schema fornecido)
- Sistema completo de usuários com roles
- Departamentos organizacionais
- Tickets com rastreamento completo (criador, responsável)
- Sistema de comentários
- Sistema de notificações
- Timestamps detalhados

## Estratégia de Migração (Faseada)

### Fase 1: Expansão do Modelo de Chamado ✅ (Em Progresso)
- [x] Criar modelos expandidos (`models_enhanced.py`)
- [x] Criar schemas Pydantic (`schemas_enhanced.py`)
- [ ] Adicionar campos de usuário ao modelo Chamado existente
- [ ] Manter compatibilidade com API atual

### Fase 2: Sistema de Usuários e Departamentos
- [ ] Implementar tabelas de usuários e departamentos
- [ ] Criar endpoints para gerenciamento de usuários
- [ ] Implementar autenticação básica
- [ ] Migrar dados existentes

### Fase 3: Sistema de Comentários
- [ ] Implementar tabela de comentários
- [ ] Criar endpoints para comentários
- [ ] Integrar com frontend

### Fase 4: Sistema de Notificações
- [ ] Implementar tabela de notificações
- [ ] Criar sistema de eventos
- [ ] Implementar notificações em tempo real

### Fase 5: Migração Completa
- [ ] Deprecar modelo antigo
- [ ] Migrar completamente para novo schema
- [ ] Atualizar frontend

## Benefícios da Adaptação

1. **Rastreabilidade**: Saber quem criou e quem está responsável por cada chamado
2. **Organização**: Departamentos para melhor categorização
3. **Comunicação**: Sistema de comentários para acompanhamento
4. **Notificações**: Alertas automáticos para mudanças importantes
5. **Auditoria**: Timestamps detalhados para todas as ações
6. **Escalabilidade**: Estrutura preparada para crescimento

## Compatibilidade

- O modelo `Chamado` original será mantido durante a transição
- APIs existentes continuarão funcionando
- Migração gradual sem interrupção do serviço
- Novos recursos serão adicionados progressivamente

## Próximos Passos Imediatos

1. Adicionar campos de usuário ao modelo Chamado atual
2. Criar endpoints básicos para usuários
3. Implementar sistema de comentários
4. Testar integração com frontend existente