# PRD - TI Vista Ágil

## Product Requirements Document

---

## 1. Visão Geral do Produto

### 1.1 Nome do Produto

**TI Vista Ágil** - Sistema de Gestão de Tickets de TI

### 1.2 Descrição

O TI Vista Ágil é um sistema web completo para gestão de tickets de suporte técnico, desenvolvido especificamente para departamentos de TI. O sistema permite o gerenciamento eficiente de chamados, usuários, departamentos e notificações, proporcionando uma visão ágil e organizada dos processos de suporte.

### 1.3 Objetivo

Fornece uma plataforma centralizada para:

- Abertura e acompanhamento de chamados de TI
- Gestão de ativos de ti e suprimentos de informática
- Gestão de usuários e departamentos
- Sistema de notificações em tempo real
- Dashboard com métricas e indicadores
- Controle de acesso baseado em perfis

---

## 2. Arquitetura Técnica

### 2.1 Stack Tecnológico

#### Frontend

- **Framework**: React 18 com TypeScript
- **Build Tool**: Vite
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router DOM
- **Icons**: Lucide React

#### Backend

- **Framework**: FastAPI (Python)
- **Database**: SQLAlchemy ORM
- **Authentication**: JWT + bcrypt
- **API**: RESTful API
- **CORS**: Configurado para desenvolvimento local

### 2.2 Estrutura de Dados

#### Entidades Principais

1. **Usuários** (usuarios)

   - Tipos: admin, tecnico, usuario
   - Autenticação e autorização
   - Vinculação com departamentos

2. **Chamados** (Chamado)

   - Status: ABERTO, EM_ANDAMENTO, RESOLVIDO, FECHADO
   - Prioridades: BAIXA, MEDIA, ALTA, CRITICA
   - Categorias: HARDWARE, SOFTWARE, REDE, etc.

3. **Departamentos** (departamentos)

   - Organização hierárquica
   - Controle de ativação/desativação

4. **Comentários** (chamado_comentarios)

   - Sistema de comunicação interna
   - Comentários públicos e internos

5. **Notificações** (notificacoes)
   - Alertas em tempo real
   - Histórico de notificações

---

## 3. Funcionalidades

### 3.1 Sistema de Autenticação

- **Login seguro** com email/senha
- **Controle de sessão** via JWT
- **Proteção de rotas** baseada em permissões
- **Tipos de usuário**: Admin, Técnico, Usuário

### 3.2 Dashboard

- **Visão geral** do sistema
- **Métricas em tempo real**:
  - Total de chamados
  - Chamados por status
  - Chamados por prioridade
  - Performance da equipe

### 3.3 Gestão de Chamados

- **Criação de chamados** com:
  - Título e descrição detalhada
  - Seleção de prioridade
  - Categorização
  - Atribuição automática ou manual
- **Acompanhamento** do ciclo de vida
- **Filtros avançados** por status, prioridade, data
- **Sistema de comentários** para comunicação
- **Histórico completo** de alterações

### 3.4 Gestão de Usuários

- **Cadastro e edição** de usuários
- **Controle de permissões** por tipo
- **Vinculação com departamentos**
- **Ativação/desativação** de contas

### 3.5 Gestão de Departamentos

- **Criação e edição** de departamentos
- **Organização hierárquica**
- **Controle de status** (ativo/inativo)
- **Vinculação com usuários**

### 3.6 Sistema de Notificações

- **Notificações em tempo real**
- **Alertas por email** (planejado)
- **Centro de notificações** no sistema
- **Histórico de notificações**

### 3.7 Inventário (Planejado)

- **Gestão de ativos de TI**
- **Controle de equipamentos**
- **Histórico de manutenções**

---

## 4. Perfis de Usuário

### 4.1 Administrador

- **Acesso total** ao sistema
- **Gestão de usuários** e departamentos
- **Configurações globais**
- **Relatórios avançados**

### 4.2 Técnico

- **Visualização e edição** de chamados atribuídos
- **Atualização de status** e prioridades
- **Sistema de comentários**
- **Dashboard técnico**

### 4.3 Usuário

- **Abertura de chamados**
- **Acompanhamento** dos próprios chamados
- **Visualização de status**
- **Comunicação via comentários**

---

## 5. Interface do Usuário

### 5.1 Design System

- **Tema moderno** com suporte a dark/light mode
- **Componentes reutilizáveis** baseados em radix/ui
- **Design responsivo** para desktop e mobile
- **Acessibilidade** seguindo padrões WCAG

### 5.2 Navegação

- **Sidebar principal** com menu de navegação
- **Breadcrumbs** para orientação
- **Busca global** integrada
- **Notificações** no header

### 5.3 Páginas Principais

1. **Login** - Autenticação segura
2. **Dashboard** - Visão geral e métricas
3. **Chamados** - Gestão completa de tickets
4. **Usuários** - Administração de usuários
5. **Departamentos** - Gestão organizacional
6. **Notificações** - Centro de alertas
7. **Inventário** - Gestão de ativos (futuro)

---

## 6. Requisitos Técnicos

### 6.1 Performance

- **Tempo de carregamento** < 3 segundos
- **Responsividade** em tempo real
- **Cache inteligente** com React Query
- **Otimização** de bundle com Vite

### 6.2 Segurança

- **Autenticação JWT** com expiração
- **Hash de senhas** com bcrypt
- **Validação** de entrada em frontend e backend
- **Proteção CORS** configurada

### 6.3 Escalabilidade

- **Arquitetura modular** para fácil extensão
- **API RESTful** bem estruturada
- **Banco de dados** otimizado com índices
- **Componentização** reutilizável

---

## 7. Roadmap de Desenvolvimento

### 7.1 Fase 1 - MVP (Concluída)

- ✅ Sistema de autenticação
- ✅ CRUD de chamados
- ✅ Gestão básica de usuários
- ✅ Dashboard inicial
- ✅ Sistema de comentários

### 7.2 Fase 2 - Melhorias (Em Desenvolvimento)

- 🔄 Sistema de notificações avançado
- 🔄 Relatórios e analytics
- 🔄 Filtros avançados
- 🔄 Melhorias de UX/UI

### 7.3 Fase 3 - Expansão (Planejado)

- 📋 Módulo de inventário
- 📋 Integração com email
- 📋 API para integrações externas
- 📋 Mobile app

---

## 8. Critérios de Sucesso

### 8.1 Métricas de Performance

- **Redução de 50%** no tempo de resolução de chamados
- **Aumento de 80%** na satisfação dos usuários
- **Melhoria de 60%** na organização do suporte

### 8.2 Indicadores Técnicos

- **Uptime** > 99.5%
- **Tempo de resposta** < 2 segundos
- **Zero falhas críticas** em produção

---

## 9. Considerações Finais

O TI Vista Ágil representa uma solução completa e moderna para gestão de suporte técnico, combinando tecnologias atuais com uma interface intuitiva e funcionalidades robustas. O sistema está preparado para crescer e se adaptar às necessidades futuras da organização.

### 9.1 Benefícios Esperados

- **Centralização** de todos os processos de suporte
- **Melhoria na comunicação** entre equipes
- **Aumento da produtividade** técnica
- **Maior transparência** nos processos
- **Redução de custos** operacionais

### 9.2 Próximos Passos

1. Implementação do sistema de notificações avançado
2. Desenvolvimento de relatórios customizáveis
3. Integração com ferramentas externas
4. Expansão para dispositivos móveis

---

**Documento criado em:** " + new Date().toLocaleDateString('pt-BR') + "
**Versão:** 1.0
**Status:** Ativo
