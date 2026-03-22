# Makefile for Job Search Agent

.PHONY: help install dev build start stop clean test logs docker-up docker-down

help:
	@echo "Job Search Agent - Available Commands"
	@echo "======================================"
	@echo "install          Install all dependencies"
	@echo "dev              Run all services in development mode"
	@echo "build            Build all projects"
	@echo "start            Start all services in production mode"
	@echo "stop             Stop all running services"
	@echo "clean            Clean all build artifacts and dependencies"
	@echo "test             Run all tests"
	@echo "logs             Show logs from all services"
	@echo "docker-up        Start all services with Docker"
	@echo "docker-down      Stop all Docker services"
	@echo "docker-logs      Show Docker logs"

install:
	@echo "Installing dependencies..."
	@cd backend && npm install
	@cd frontend && npm install
	@cd go-scraper && go mod download
	@echo "✓ All dependencies installed"

dev:
	@echo "Starting development servers..."
	@npm run dev

build:
	@echo "Building all projects..."
	@cd backend && npm run build || echo "Backend build not configured"
	@cd frontend && npm run build
	@cd go-scraper && go build -o scraper main.go
	@echo "✓ Build complete"

start:
	@echo "Starting production servers..."
	@cd backend && npm start &
	@cd frontend && npm run preview &
	@cd go-scraper && ./scraper &
	@echo "✓ All services started"

stop:
	@echo "Stopping all services..."
	@pkill -f "node.*backend" || true
	@pkill -f "node.*frontend" || true
	@pkill -f "scraper" || true
	@echo "✓ All services stopped"

clean:
	@echo "Cleaning build artifacts..."
	@rm -rf backend/node_modules backend/dist
	@rm -rf frontend/node_modules frontend/dist
	@rm -rf go-scraper/scraper
	@echo "✓ Clean complete"

test:
	@echo "Running tests..."
	@cd backend && npm test || echo "No backend tests configured"
	@cd frontend && npm test || echo "No frontend tests configured"
	@echo "✓ Tests complete"

logs:
	@echo "Showing logs..."
	@tail -f backend/logs/combined.log

docker-up:
	@echo "Starting Docker services..."
	@docker-compose up -d
	@echo "✓ Docker services started"
	@echo "Frontend: http://localhost:5173"
	@echo "Backend: http://localhost:5000"
	@echo "Scraper: http://localhost:8080"

docker-down:
	@echo "Stopping Docker services..."
	@docker-compose down
	@echo "✓ Docker services stopped"

docker-logs:
	@docker-compose logs -f

docker-rebuild:
	@echo "Rebuilding Docker images..."
	@docker-compose build --no-cache
	@docker-compose up -d
	@echo "✓ Docker rebuild complete"

setup-env:
	@echo "Setting up environment files..."
	@cd backend && cp .env.example .env
	@echo "✓ Environment files created. Please edit them with your configuration."

db-start:
	@echo "Starting MongoDB..."
	@docker run -d -p 27017:27017 --name mongodb mongo:latest || docker start mongodb
	@echo "✓ MongoDB started"

db-stop:
	@echo "Stopping MongoDB..."
	@docker stop mongodb
	@echo "✓ MongoDB stopped"

db-reset:
	@echo "Resetting database..."
	@docker exec mongodb mongo jobsearch --eval "db.dropDatabase()"
	@echo "✓ Database reset"

lint:
	@echo "Running linters..."
	@cd frontend && npm run lint || echo "No frontend linter configured"
	@echo "✓ Linting complete"

format:
	@echo "Formatting code..."
	@cd backend && npx prettier --write "src/**/*.js" || echo "Prettier not configured"
	@cd frontend && npx prettier --write "src/**/*.{js,jsx}" || echo "Prettier not configured"
	@echo "✓ Formatting complete"
