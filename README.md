# Awesome Pizza

Full-stack ordering application for a pizza restaurant.

| Layer    | Technology                               |
| -------- | ---------------------------------------- |
| Backend  | Java 21 · Spring Boot 3 · H2 (in-memory) |
| Frontend | React 19 · Vite · Ant Design             |
| Infra    | Docker · Docker Compose                  |

---

## Quick Start

```bash
docker compose up --build
```

After the build is complete:

| Service     | URL                                     |
| ----------- | --------------------------------------- |
| Frontend    | <http://localhost:5173>                 |
| Backend API | <http://localhost:8080>                 |
| Swagger UI  | <http://localhost:8080/swagger-ui.html> |
| H2 Console  | <http://localhost:8080/h2-console>      |

To stop everything:

```bash
docker compose down --remove-orphans
```

---

## Start in development mode (without Docker)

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

The frontend will be available at <http://localhost:5173>.

---

## Project Structure

```
Pizza/
├── awesome-pizza-backend/ # Spring Boot API
├── awesome-pizza-frontend/ # React
└── docker-compose.yml # Docker Orchestration
```
