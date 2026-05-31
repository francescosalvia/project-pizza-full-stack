# Awesome Pizza — Backend

A RESTful backend for managing pizza orders in a small pizzeria where a single employee handles orders one at a time,
in FIFO order.

Built with **Spring Boot 3**, **Java 21**, **H2** (dev), and **MySQL** (prod-stage) (mysql not essential for the project
and the presentation).

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [API Endpoints](#api-endpoints)
5. [Authentication](#authentication)
6. [Order Lifecycle](#order-lifecycle)
7. [Business Rules & Validations](#business-rules--validations)
8. [Error Handling](#error-handling)
9. [Testing](#testing)
10. [Development Steps](#development-steps)

---

## Tech Stack

| Layer         | Technology                     |
|---------------|--------------------------------|
| Language      | Java 21                        |
| Framework     | Spring Boot 3.5                |
| Persistence   | Spring Data JPA + Hibernate 6  |
| Database      | H2 (in-memory, dev)            |
| Mapping       | MapStruct 1.6                  |
| Validation    | Jakarta Bean Validation        |
| Security      | Spring Security (Basic Auth)   |
| Documentation | SpringDoc OpenAPI (Swagger UI) |
| Testing       | JUnit 5 + Mockito + MockMvc    |
| Build         | Maven                          |

---

## Project Structure

```
src/main/java/com/awesomepizza/
├── rest/          # REST controllers
├── dto/
│   ├── request/         # Inbound DTOs 
│   └── response/        # Outbound DTOs 
├── entity/              # JPA entities (Order, OrderItem)
├── enumeration/         # Enums (OrderStatus: PENDING → IN_PROGRESS → COMPLETED)
├── exception/           # Custom exceptions + GlobalExceptionHandler 
├── mapper/              # MapStruct mappers
├── repository/          # Spring Data repositories
└── service/             # Business logic
```

---

## Getting Started

### Prerequisites

- Java 21+
- Maven 3.8+

The app starts on **http://localhost:8080**.

### Useful URLs (dev profile)

| Resource   | URL                                   |
|------------|---------------------------------------|
| Swagger UI | http://localhost:8080/swagger-ui.html |
| H2 Console | http://localhost:8080/h2-console      |

> H2 credentials — JDBC URL: `jdbc:h2:mem:awesomepizza`, user: `pizza`, password: *(empty)*

---

## API Endpoints

### Customer (public)

| Method | Endpoint                        | Description                | Response  |
|--------|---------------------------------|----------------------------|-----------|
| POST   | `/api/v1/orders`                   | Create a new order         | 201       |
| GET    | `/api/v1/orders/track/{orderCode}` | Track an order by its code | 200 / 404 |

### Authentication

| Method | Endpoint          | Description                            | Response  |
|--------|-------------------|----------------------------------------|-----------|
| GET    | `/api/v1/auth/login` | Validate credentials and get user info | 200 / 401 |

### Kitchen — protected (requires Basic Auth with EMPLOYEE role)

| Method | Endpoint                         | Description                 | Response        |
|--------|----------------------------------|-----------------------------|-----------------|
| GET    | `/api/v1/orders/queue`              | Get pending orders          | 200             |
| PATCH  | `/api/v1/orders/{orderId}/take`     | Take the next pending order | 200 / 400 / 409 |
| PATCH  | `/api/v1/orders/{orderId}/complete` | Complete the current order  | 200 / 400       |

### Request / Response examples

<details>
<summary><b>POST /api/v1/orders</b></summary>

**Request:**

```json
{
  "customerName": "Francesco",
  "items": [
    {
      "pizzaName": "Margherita",
      "quantity": 2,
      "notes": "Extra mozzarella"
    },
    {
      "pizzaName": "Diavola",
      "quantity": 1
    }
  ]
}
```

**Response (201):**

```json
{
  "orderCode": "AP-1780063332801",
  "customerName": "Francesco"
}
```

</details>

<details>
<summary><b>GET /api/v1/orders/track/{orderCode}</b></summary>

**Response (200):**

```json
{
  "orderCode": "AP-1780063332801",
  "customerName": "Francesco",
  "status": "PENDING",
  "items": [
    {
      "id": 1,
      "pizzaName": "Margherita",
      "quantity": 2,
      "notes": "Extra mozzarella"
    },
    {
      "id": 2,
      "pizzaName": "Diavola",
      "quantity": 1,
      "notes": null
    }
  ],
  "createdAt": "2026-05-29 16:05:05"
}
```

</details>

<details>
<summary><b>GET /api/v1/orders/queue</b></summary>

**Response (200):**

```json
[
  {
    "id": 1,
    "orderCode": "AP-1780063332801",
    "status": "PENDING",
    "items": [
      {
        "id": 1,
        "pizzaName": "Margherita",
        "quantity": 2,
        "notes": "Extra mozzarella"
      }
    ],
    "createdAt": "2026-05-29 16:00:00"
  }
]
```

</details>

---

## Authentication

Kitchen endpoints are protected with **HTTP Basic Auth** via Spring Security. The session is **stateless** (no cookies,
no server-side session).

PS: Analyzing the request, it seemed to me that at the very least, public routes should be differentiated from employee
private routes.

I believe the fastest method would be a simple basic auth, without defining a JTW, which certainly would have been more
professional. However, for the type of project requested, this is a good compromise between security and execution
speed.

### Default credentials (dev)

| Username    | Password   | Role       |
|-------------|------------|------------|
| `pizzaiolo` | `pizza123` | `EMPLOYEE` |

### How it works

1. The front-end calls `GET /api/v1/auth/login` with the `Authorization: Basic <base64>` header.
2. If credentials are valid, the API returns user info (username, role) — the front-end stores the credentials for
   subsequent requests.
3. If invalid, Spring Security returns `401 Unauthorized`.
4. All kitchen endpoints (`/queue`, `/take`, `/complete`) require the same `Authorization` header on every request.

<details>
<summary><b>GET /api/v1/auth/login</b></summary>

**Request header:**

```
Authorization: Basic cGl6emFpb2xvOnBpenphMTIz
```

**Response (200):**

```json
{
  "authenticated": true,
  "username": "pizzaiolo",
  "role": "ROLE_EMPLOYEE"
}
```

**Response (401) — invalid credentials:**

```json
{
  "status": 401,
  "error": "Unauthorized"
}
```

</details>

### Access rules summary

| Endpoint pattern               | Access        |
|--------------------------------|---------------|
| `POST /api/v1/orders`             | Public        |
| `GET /api/v1/orders/track/**`     | Public        |
| `GET /api/v1/auth/login`          | Authenticated |
| `GET /api/v1/orders/queue`        | EMPLOYEE      |
| `PATCH /api/v1/orders/*/take`     | EMPLOYEE      |
| `PATCH /api/v1/orders/*/complete` | EMPLOYEE      |
| Swagger UI / H2 Console        | Public        |

---

## Order Lifecycle

```
  ┌──────────┐      PATCH /take      ┌─────────────┐    PATCH /complete    ┌───────────┐
  │ PENDING  │ ───────────────────► │ IN_PROGRESS │ ────────────────────► │ COMPLETED │
  └──────────┘                       └─────────────┘                       └───────────┘
```

- Orders are created in **PENDING** status.
- The employee picks the **first** pending order (FIFO) and moves it to **IN_PROGRESS**.
- Once the pizza is ready, the order is moved to **COMPLETED**.

---

## Business Rules & Validations

### Order creation

- `customerName` is required and cannot exceed 100 characters.
- At least one item is required.
- Each item must have a `pizzaName` (max 100 chars) and a `quantity ≥ 1`.
- `notes` are optional (max 255 chars).

### Taking an order (`/take`)

- The order must be in **PENDING** status.
- The order must be the **first in the queue** (oldest `createdAt`) — this enforces FIFO and prevents skipping orders.
- There must be **no other order already IN_PROGRESS** — the employee can only work on one order at a time.

### Completing an order (`/complete`)

- If the order is already **COMPLETED**, a specific error is returned: *"Order is already completed"*.
- Otherwise, the order must be in **IN_PROGRESS** status.

---

## Error Handling

All errors are handled by a custom `GlobalExceptionHandler` that returns a consistent JSON structure via
`ControllerExceptionResponse`. Null fields are excluded from the response (`@JsonInclude(NON_NULL)`).

| Exception                         | HTTP Status | Code                        |
|-----------------------------------|-------------|-----------------------------|
| `OrderNotFoundException`          | 404         | `ORDER_NOT_FOUND`           |
| `BadRequestException`             | 400         | `ORDER_NOT_PENDING`         |
| `BadRequestException`             | 400         | `ORDER_NOT_FIRST_IN_QUEUE`  |
| `BadRequestException`             | 400         | `ORDER_ALREADY_COMPLETED`   |
| `BadRequestException`             | 400         | `ORDER_NOT_IN_PROGRESS`     |
| `OrderAlreadyInProgressException` | 409         | `ORDER_ALREADY_IN_PROGRESS` |
| `MethodArgumentNotValidException` | 400         | `VALIDATION_ERROR`          |

**Error response structure:**

```json
{
  "status": 404,
  "message": "Order not found with code: INVALID-CODE",
  "code": "ORDER_NOT_FOUND",
  "dateTime": "2026-05-29 16:10:00"
}
```

**Validation error response (with field details):**

```json
{
  "status": 400,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "dateTime": "2026-05-29 16:10:00",
  "detailErrorList": [
    {
      "field": "customerName",
      "message": "Customer name is required"
    },
    {
      "field": "items",
      "message": "Order must contain at least one item"
    }
  ]
}
```

---

## Testing

Tests are written with **JUnit 5** and **Mockito**.

### Test classes

| Class                 | Type        | What it covers                                        |
|-----------------------|-------------|-------------------------------------------------------|
| `OrderServiceTest`    | Unit test   | All service methods with mocked repository and mapper |
| `OrderControllerTest` | Integration | Controller layer with MockMvc and mocked service      |

### Covered scenarios

**OrderServiceTest** (14 tests):

- Create order → success
- Get order by code → success, not found
- Get pending orders → with results, empty list
- Take order → success, not found, not pending, not first in queue, already in progress (409)
- Complete order → success, not found, already completed, not in progress

**OrderControllerTest** (12 tests):

- POST → 201, 400 (validation)
- GET track → 200, 404
- GET queue → 200, 401
- PATCH take → 200, 401, 404, 409
- PATCH complete → 200, 401, 404

---

## Development Steps

Here's a summary of the steps I followed to build this project:

1. **Project setup**
   Initialized a Spring Boot 3.5 project with Maven, adding dependencies for Web, JPA, Validation, H2, MySQL, Lombok,
   MapStruct, and SpringDoc.
   I used the Spring website for convenience, as it doesn't have an archetype, even though it wasn't necessary for the
   context.


2. **Domain modeling**
   Designed the `Order` and `OrderItem` entities with a bidirectional `@OneToMany` relationship, including helper
   methods (`addItem`, `removeItem`) to keep both sides of the association in sync. Defined the `OrderStatus` enum with
   three states: `PENDING`, `IN_PROGRESS`, `COMPLETED`.

PS: I added removeItem for consistency, even though it's not required and isn't currently used.

3. **DTO layer**
   Created separate DTOs for each use case:
    - `OrderRequest` / `OrderItemRequest` — inbound, with Jakarta validation annotations.
    - `CreateOrderResponse` — returned after order creation (just the code and customer name).
    - `OrderTrackingResponse` — for the customer, includes the status and items. I thought about including everything,
      not just the status, so on the front end they can choose whether to display only the status or also the order
      details.
    - `KitchenOrderResponse` — for the employee, includes the order ID (needed for take/complete actions) and
      customerName;


4. **MapStruct mapper**
   Configured `OrderMapper` to convert between entities and DTOs, keeping conversion logic out of the service layer.


5. **Repository layer**
   Added custom query methods: `findByOrderCode` for customer tracking, `findByStatusOrderByCreatedAtAsc`.


6. **Service layer — order creation**
   Implemented `createOrder`: maps the request to an entity, generates a unique order code, sets status to PENDING,
   persists, and returns the response.


7. **Service layer — tracking and queue**
   Added `getOrderByCode` (customer tracking) and `getPendingOrders` (kitchen queue). Since `items` is a lazy
   collection, I added `@EntityGraph(attributePaths = "items")` on the repository queries to fetch them eagerly in a
   single query, avoiding `LazyInitializationException`. These read-only methods are annotated with
   `@Transactional(readOnly = true)` to optimize the persistence context.


8. **Service layer — take and complete**
   Implemented the order state transitions with the following business checks:
    - **Take**: order must be PENDING, must be first in queue (FIFO), and no other order can be IN_PROGRESS.
    - **Complete**: checks if already completed (specific error message), then verifies IN_PROGRESS status.


9. **Exception handling**
   Built a hierarchy of custom exceptions (`NotFoundException`, `BadRequestException`, `ConflictException`) and a
   `GlobalExceptionHandler` that returns a custom `ControllerExceptionResponse` with status, message, code, timestamp,
   and optional field-level validation details.


10. **Controller layer**
    Exposed all endpoints with proper HTTP methods and status codes, Swagger annotations, and request validation.


11. **Date formatting**
    Added `@JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")` on all `LocalDateTime` fields in response DTOs for clean,
    readable timestamps.


12. **Testing**
    Wrote unit tests for the service layer (Mockito) covering all happy paths and edge cases, and integration tests for
    the controller layer (MockMvc) verifying HTTP status codes, response bodies, and error scenarios.


13. **Security — Basic Auth**
    Added Spring Security with HTTP Basic authentication to protect kitchen endpoints. Configured a `SecurityConfig`
    with stateless sessions, an in-memory user (`pizzaiolo` / `pizza123` with role `EMPLOYEE`), and BCrypt password
    encoding. Created an `AuthController` with a `GET /api/v1/auth/login` endpoint that validates credentials and returns
    user info — the front-end can call this to verify the login before accessing protected routes. Updated controller
    tests with `SecurityMockMvcRequestPostProcessors.user()` and added 401 Unauthorized test cases for all protected
    endpoints.

Developer Notes:

- I didn't consider liquibase and a database MySQL because for a local project, the fastest option was a simple h2 dependency,
  which allows me to see everything and loads the project much faster, allowing me to work directly in memory.
