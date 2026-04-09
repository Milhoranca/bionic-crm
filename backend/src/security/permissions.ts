export type RoleCode = 'admin' | 'manager' | 'finance' | 'project_lead' | 'employee';

export type Permission =
  | 'dashboard.read.any'
  | 'dashboard.read.team'
  | 'dashboard.read.project'
  | 'dashboard.read.own'
  | 'clients.create.any'
  | 'clients.read.any'
  | 'clients.read.team'
  | 'projects.create.any'
  | 'projects.read.any'
  | 'projects.read.project'
  | 'tasks.create.any'
  | 'tasks.create.project'
  | 'tasks.create.own'
  | 'tasks.read.any'
  | 'tasks.read.team'
  | 'tasks.read.project'
  | 'tasks.read.own'
  | 'tasks.update.any'
  | 'tasks.update.project'
  | 'tasks.update.own'
  | 'tasks.assign.any'
  | 'tasks.assign.team'
  | 'finance.read.any'
  | 'finance.read.team';

export const rolePermissions: Record<RoleCode, Permission[]> = {
  admin: [
    'dashboard.read.any','clients.create.any','clients.read.any','projects.create.any','projects.read.any','tasks.create.any','tasks.create.project','tasks.create.own','tasks.read.any','tasks.read.team','tasks.read.project','tasks.read.own','tasks.update.any','tasks.update.project','tasks.update.own','tasks.assign.any','tasks.assign.team','finance.read.any','finance.read.team'
  ],
  manager: [
    'dashboard.read.team','clients.read.team','clients.create.any','projects.create.any','projects.read.any','tasks.create.any','tasks.read.team','tasks.read.project','tasks.read.own','tasks.update.any','tasks.assign.team','finance.read.team'
  ],
  finance: [
    'dashboard.read.team','clients.read.team','projects.read.any','tasks.read.team','finance.read.any'
  ],
  project_lead: [
    'dashboard.read.project','clients.read.team','projects.read.project','tasks.create.project','tasks.read.project','tasks.read.own','tasks.update.project','tasks.assign.team'
  ],
  employee: [
    'dashboard.read.own','projects.read.project','tasks.create.own','tasks.read.own','tasks.update.own'
  ]
};

export function hasPermission(role: RoleCode, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}
