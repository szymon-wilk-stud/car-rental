# Car Rental

## Overview

Simple full-stack application built with:

* Spring Boot (backend)
* PostgreSQL (database)
* React + TypeScript + Vite (frontend)

---

## Project Structure

```
backend/   # Spring Boot API
frontend/  # React application
```

---

## Requirements

* Java 21+ (JDK, not JRE)
* Node.js + npm
* Docker + Docker Compose

---

## Environment Setup

1. Copy the environment file:
   ```bash
   cd frontend
   cp .env.example .env
   ```

---

## Run Locally

### 1. Start database

```bash
docker compose up -d
```

### 2. Start backend

```bash
cd backend
./mvnw spring-boot:run
```

### 3. Start frontend

```bash
cd frontend
npm install
npm run dev
```

---

## URLs

* Frontend: http://localhost:5173
* Backend: http://localhost:8080
* Health check: http://localhost:8080/api/health

---

## Notes

* Backend requires a running PostgreSQL instance (via Docker Compose).
* If the backend fails to start, check database container status:

```bash
docker compose ps
docker compose logs postgres
```

* Ensure `javac` is available (JDK installed, not just JRE).

---

## Development

* Use feature branches for new work
* Keep `main` stable
* Verify backend + frontend run before committing

---
