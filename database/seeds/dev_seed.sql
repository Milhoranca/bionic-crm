-- Seed mínima de desenvolvimento (executar apenas em ambiente local)
-- senha em texto plano dos usuários abaixo: Bionic@123

INSERT INTO roles (code, name) VALUES
('admin', 'Administrador'),
('manager', 'Gestor'),
('finance', 'Financeiro'),
('project_lead', 'Líder de Projeto'),
('employee', 'Colaborador')
ON CONFLICT (code) DO NOTHING;

INSERT INTO users (full_name, email, password_hash)
VALUES
('Admin Bionic', 'admin@bionic.local', 'd86f3f1547e462242be0f6d4cd8fc37c:a5ecf0b57b98f7e9f4b26232db131797d54acd6c271672a6e53d9a6e27889ba15998bfefb8ea590cc9fddd7fb066943fe5506aef9f7985f478dfef7dc4df7c4b'),
('Gestor Bionic', 'gestor@bionic.local', 'f9b6ecf53e711f9843f1473482f6e9ff:8031eadfaf352a80536f6d1c0fb26b6fe5ec6f95af6ce64f923de8a4f18d145eb89fd034b87127308e03d0a444e5ed55ea5f2a7de24183f58cc0d6ec0ce8e8cb'),
('Financeiro Bionic', 'financeiro@bionic.local', 'b68072f72b699b1e86f2df6d5a7a6f53:3a3d508f4379f37a0735fd3fd8ddbd0f472f27d389b53e88dcf93a49f8f9f34d5e0fad0d53f1dfa4c9041484b95bc739832e39f0bbf6de7f95765bdc42d4ce9a'),
('Colaborador Bionic', 'colaborador@bionic.local', '84adf68238134eb763f67ccb081775e4:755e97f032deaf1371a5d8f2a486b0e3af6cb5db07480ce816b1d2369a6e48329f2abde9f4f13f31a8f8a48652df88c93d88db5fd7fa0af993c26bece6c6df18')
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON (
  (u.email = 'admin@bionic.local' AND r.code = 'admin') OR
  (u.email = 'gestor@bionic.local' AND r.code = 'manager') OR
  (u.email = 'financeiro@bionic.local' AND r.code = 'finance') OR
  (u.email = 'colaborador@bionic.local' AND r.code = 'employee')
)
ON CONFLICT (user_id, role_id) DO NOTHING;
