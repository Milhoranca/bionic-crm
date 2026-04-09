.PHONY: db-up db-down db-init db-seed

db-up:
	docker compose up -d postgres

db-down:
	docker compose down

db-init:
	docker compose exec -T postgres psql -U postgres -d bionic_crm -f /workspace/database/001_init.sql

db-seed:
	docker compose exec -T postgres psql -U postgres -d bionic_crm -f /workspace/database/seeds/dev_seed.sql
