# bionic-crm

Base do CRM/ERP interno da BIONIC com foco em backend seguro (ETAPA 3).

## Backend (API)

### 1) Pré-requisitos
- Node.js 20+
- PostgreSQL 16+

### 2) Banco de dados
```bash
createdb bionic_crm
psql postgresql://postgres:postgres@localhost:5432/bionic_crm -f database/001_init.sql
psql postgresql://postgres:postgres@localhost:5432/bionic_crm -f database/seeds/dev_seed.sql
```

> Se você não tiver `createdb/psql` instalado localmente, use:
> ```bash
> make db-up
> make db-init
> make db-seed
> ```

### 3) Variáveis de ambiente
```bash
cp backend/.env.example backend/.env
```

### 4) Instalação e execução
```bash
npm --prefix backend install
npm --prefix backend run build
npm --prefix backend run test
npm --prefix backend run dev
```

### 5) Rotas mínimas
- `POST /auth/login`
- `GET /health`
- `GET /api/dashboard`
- `POST/GET /api/clients`
- `POST/GET /api/projects`
- `POST/GET /api/tasks`
- `PATCH /api/tasks/:taskId/assign`
- `GET /api/finance/summary`

### Usuários seed (senha: `Bionic@123`)
- admin@bionic.local
- gestor@bionic.local
- financeiro@bionic.local
- colaborador@bionic.local
