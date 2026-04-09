# BIONIC CRM/ERP — Arquitetura, Banco, RBAC e Plano de Execução

## 1) Proposta de arquitetura completa

## 1.1 Visão de alto nível
Arquitetura em camadas com separação clara entre interface, API de domínio e persistência:

- **Frontend (Web App)**: Next.js + TypeScript, UI componentizada, rotas por módulo e guardas por permissão.
- **Backend (API)**: Node.js + NestJS (ou Fastify modular), com domínio por módulos (`clients`, `projects`, `tasks`, `finance`, `reports`, `auth`, `rbac`).
- **Banco de dados**: PostgreSQL com constraints, índices e políticas de segurança no banco (RLS opcional por tenant/contexto interno).
- **Autenticação**: JWT de acesso curto + refresh token rotativo.
- **Autorização**: RBAC + escopo contextual (time, projeto, cliente, owner).
- **Observabilidade**: logs estruturados, trilha de auditoria e monitoramento de erros.
- **Armazenamento de anexos**: bucket privado com URLs temporárias.

## 1.2 Princípios arquiteturais
1. **Security by Design**: autorização aplicada no backend e reforçada no banco.
2. **Clean Architecture pragmática**: controllers → services → repositories.
3. **Módulos independentes**: cada domínio com DTOs, validação, regras e repositório.
4. **Escalabilidade evolutiva**: início monolito modular; evolução para serviços quando necessário.
5. **Auditabilidade**: eventos críticos geram registro em `audit_logs`.

## 1.3 Diagrama lógico (texto)
- `Web App` → `API Gateway/App` → módulos de domínio.
- Módulos de domínio → `PostgreSQL`.
- Módulo `auth/rbac` é transversal e obrigatório em cada endpoint.
- Módulo `audit` captura ações sensíveis (financeiro, permissões, exclusões, exportações).

## 2) Modelagem inicial do banco de dados
A modelagem física inicial está no arquivo `database/001_init.sql`.

### Entidades centrais
- `users`, `roles`, `permissions`, `role_permissions`, `user_roles`
- `teams`, `user_teams`
- `clients`, `projects`, `project_members`, `project_stages`
- `tasks`, `task_comments`, `task_checklists`, `attachments`
- `financial_categories`, `cost_centers`, `financial_entries`
- `cash_flow_daily` (materialização para visão rápida)
- `notifications`, `audit_logs`

### Decisões de modelagem
- IDs em UUID.
- `created_at`, `updated_at` e `created_by` em tabelas críticas.
- enum para status/prioridade/tipos financeiros.
- índices para filtros operacionais (status, prazo, responsável, cliente, projeto, vencimento).
- integridade referencial completa com `FK` e `ON DELETE` coerente.

## 3) Definição detalhada de cargos e permissões
A matriz detalhada está em `docs/matriz-rbac.md`.

### Estratégia RBAC + escopo
- **Permissão base**: ação + recurso (ex.: `tasks.update.any`, `finance.read.team`).
- **Escopo**:
  - `any`: sem restrição de dono
  - `team`: somente equipe do usuário
  - `project`: projetos em que é membro
  - `own`: registros criados/atribuídos ao usuário
- **Regras críticas**:
  - financeiro global só para `Administrador` e `Financeiro` (ou permissão explícita).
  - colaborador nunca acessa `finance.*.any`.
  - tarefas sensíveis usam flag `is_restricted` e exigem permissão adicional.

## 4) Estrutura dos módulos e fluxos principais

### 4.1 Dashboard
- Widgets por perfil: tarefas pendentes, projetos ativos, caixa do período (se autorizado), alertas de atraso.
- Endpoint agrega dados já filtrados por autorização.

### 4.2 Clientes
- CRUD com histórico e vínculo de projetos.
- bloqueio de exclusão lógica quando há projetos ativos.

### 4.3 Projetos
- CRUD, membros, etapas e status.
- regras de transição de status e auditoria em mudança crítica.

### 4.4 Demandas/Tarefas
- criação vinculada a cliente/projeto.
- responsável, prazo, prioridade, checklist, comentários, anexos.
- visões: lista/kanban/calendário (frontend).

### 4.5 Equipe e Cargos
- gestão de usuários, times, papéis e permissões.
- trilha de auditoria para alteração de acesso.

### 4.6 Financeiro
- entradas/saídas, categoria, centro de custo, competência, vencimento, pagamento.
- filtros por período/cliente/projeto/categoria.
- relatórios mensais com faturamento, despesas, saldo e margem.

### 4.7 Relatórios
- produtividade por colaborador, atraso de projetos/tarefas, DRE simplificado operacional, fluxo consolidado.

## 5) Recomendação de stack

### Frontend
- **Next.js 15 + TypeScript**
- **TanStack Query** (estado servidor)
- **React Hook Form + Zod** (formulários/validação)
- **Tailwind + shadcn/ui** (UI profissional e consistente)

### Backend
- **NestJS + TypeScript**
- **Prisma ORM** (migrations + tipagem)
- **PostgreSQL 16**
- **Redis** (cache e rate limit)
- **BullMQ** (jobs assíncronos: notificações, consolidações)

### Segurança
- JWT (access + refresh rotativo), hash Argon2id, MFA opcional para perfis críticos.
- Helmet, CORS restritivo, rate limit, validação de payload e logs imutáveis de auditoria.

### DevOps
- Docker Compose (api, web, db, redis)
- CI com lint + test + migration check
- Deploy em ambiente com secrets gerenciados e backup automático.

## 6) Plano de execução técnico por fases

### Fase 1 — Fundação (1-2 semanas)
- setup monorepo, padrões de código, CI, observabilidade básica.
- autenticação, sessões, RBAC base.
- schema inicial + migrations.

### Fase 2 — Núcleo operacional (2-4 semanas)
- clientes, projetos, tarefas + dashboards iniciais.
- comentários, checklist, anexos.
- filtros, paginação, ordenação e busca.

### Fase 3 — Financeiro robusto (2-3 semanas)
- lançamentos, categorias, centros de custo, contas a pagar/receber.
- fluxo de caixa, fechamento mensal, relatórios e exportação.

### Fase 4 — Governança e escala (1-2 semanas)
- auditoria completa, alertas, notificações, hardening de segurança.
- testes E2E de autorização e regressão.

### Fase 5 — UX e estabilização (contínuo)
- refinamento de usabilidade, performance e responsividade.
- telemetria de uso e melhoria contínua.

## 7) Riscos e mitigação
- **Risco**: vazamento por falha de autorização.
  - **Mitigação**: política obrigatória por endpoint + testes de permissão + revisão de queries.
- **Risco**: divergência entre financeiro e operação.
  - **Mitigação**: modelo de dados único, reconciliação diária e trilha de auditoria.
- **Risco**: baixa adoção por UX complexa.
  - **Mitigação**: jornadas curtas por perfil, padrão visual consistente e onboarding interno.

## 8) Início da implementação (entregue neste commit)
- documentação de arquitetura e execução.
- matriz RBAC detalhada.
- schema SQL inicial pronto para migrações.
- esqueleto de backend com módulos, autorização e rotas-base para evolução incremental.
