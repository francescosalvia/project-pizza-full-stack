# Awesome Pizza

Applicazione full-stack per la gestione degli ordini di una pizzeria.

| Layer | Tecnologia |
|-------|-----------|
| Backend | Java 21 · Spring Boot 3 · H2 (in-memory) |
| Frontend | React 19 · Vite · Ant Design |
| Infra | Docker · Docker Compose |

---

## Avvio rapido 

> **Pre-requisito:** avere [Docker Desktop](https://www.docker.com/products/docker-desktop/) installato e in esecuzione.

```bash
docker compose up --build
```

Al termine del build:

| Servizio | URL |
|----------|-----|
| 🖥️ Frontend | <http://localhost:5173> |
| ⚙️ Backend API | <http://localhost:8080> |
| 📖 Swagger UI | <http://localhost:8080/swagger-ui.html> |
| 🗄️ H2 Console | <http://localhost:8080/h2-console> |

Per fermare tutto:

```bash
docker compose down
```

---

##  Avvio in modalità sviluppo (senza Docker)

### Backend

```bash
cd awesome-pizza-backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

### Frontend

```bash
cd awesome-pizza-frontend
npm install
npm run dev
```

Il frontend sarà disponibile su <http://localhost:5173>.

---

##  Struttura del progetto

```
Pizza/
├── awesome-pizza-backend/   # Spring Boot API
├── awesome-pizza-frontend/  # React 
└── docker-compose.yml       # Orchestrazione Docker
```
