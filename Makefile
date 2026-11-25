.PHONY: db backend start mobile web check smoke

db:
	docker compose up -d --wait

start: backend

backend:
	./scripts/run-backend.sh

mobile:
	cd mobile && npm start

web:
	cd mobile && npm run web

check:
	cd backend && ./mvnw test
	cd mobile && npm run lint && npm run typecheck && npm run build:web

smoke:
	python3 scripts/smoke.py
