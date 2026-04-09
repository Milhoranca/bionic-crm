# Matriz RBAC — BIONIC CRM/ERP

## Perfis
- `admin`
- `manager`
- `finance`
- `project_lead`
- `employee`
- `client_portal` (futuro)

## Convenção de permissão
`<recurso>.<ação>.<escopo>`

- recurso: `dashboard`, `clients`, `projects`, `tasks`, `finance`, `reports`, `users`, `roles`, `audit`
- ação: `create`, `read`, `update`, `delete`, `export`, `assign`, `approve`
- escopo: `any`, `team`, `project`, `own`

## Matriz resumida

| Recurso | Admin | Gestor | Financeiro | Líder de Projeto | Colaborador |
|---|---|---|---|---|---|
| Dashboard | read.any | read.team | read.team | read.project | read.own |
| Clientes | CRUD.any | CRUD.team | read.team | read.project/update.project | read.project |
| Projetos | CRUD.any | CRUD.team | read.team | CRUD.project | read.project |
| Tarefas | CRUD.any/assign.any | CRUD.team/assign.team | read.team | CRUD.project/assign.project | CRUD.own/read.project |
| Financeiro | CRUD.any/export.any/approve.any | read.team* | CRUD.any/export.any/approve.team | read.project* | sem acesso |
| Relatórios | read/export.any | read/export.team | read/export.any | read.project | read.own |
| Usuários/Cargos | CRUD.any | read.team | read.team | read.project | sem acesso |
| Auditoria | read.any | read.team | read.team | sem acesso | sem acesso |

\* Dependente de permissão adicional habilitada pelo administrador.

## Regras mandatórias
1. `employee` não pode receber nenhuma permissão `finance.*` global.
2. `project_lead` só visualiza projeto do qual é membro/líder.
3. Campos sensíveis financeiros (saldo consolidado, margem global, custos estratégicos) exigem `finance.read.any`.
4. Ações críticas (`roles.update`, `finance.approve`, `users.update`, exportação financeira) gravam `audit_logs`.
5. Toda autorização precisa validar:
   - papel do usuário
   - escopo do recurso
   - contexto (team/project/client ownership)

## Exemplos de permissões granulares
- `tasks.read.own`
- `tasks.read.project`
- `tasks.assign.team`
- `projects.update.project`
- `finance.read.team`
- `finance.export.any`
- `users.update.any`
- `audit.read.any`

## Estratégia técnica de enforcement
- **Backend**: guard/middleware obrigatório por rota.
- **Banco**: views e/ou políticas RLS para dados sensíveis.
- **Frontend**: usa permissões apenas para UX (mostrar/esconder), nunca como segurança final.
