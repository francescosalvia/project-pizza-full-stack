# Awesome Pizza — Frontend

A React + TypeScript single-page application for managing pizza restaurant orders end-to-end. Customers place orders and track their status; kitchen staff pick up and complete orders after authenticating.

The frontend communicates with a [Java/Spring Boot backend](#backend-connection) via REST APIs.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Architecture & Design Choices](#architecture--design-choices)
4. [Routing](#routing)
5. [Authentication](#authentication)
6. [Internationalisation (i18n)](#internationalisation-i18n)
7. [API Layer](#api-layer)
8. [Getting Started](#getting-started)
9. [Environment Variables](#environment-variables)
10. [Backend Connection](#backend-connection)

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19 | UI framework — components, hooks, state |
| **TypeScript** | 6 | Static typing across the entire codebase |
| **Vite** | 8 | Build tool and dev server     |
| **React Router DOM** | 7 | Client-side routing and protected routes |
| **Ant Design (antd)** | 6 | Component library (Button, Table, Form, Layout, …) |
| **Axios** | 1 | HTTP client with interceptors |
| **react-i18next / i18next** | 17 / 26 | Internationalisation (English & Italian) |


---

## Project Structure

```
src/
├── api/
│   └── axiosInstance.ts       # Axios singleton + request/response interceptors
├── components/
│   ├── LanguageSwitcher.tsx   # IT / EN toggle
│   ├── Layout.tsx
│   ├── PizzaAnimation.tsx     # CSS pizza spinning animation
│   ├── PizzaBoxAnimation.tsx  # CSS pizza-box animation
│   ├── PizzaOvenAnimation.tsx # CSS oven animation
│   └── ProtectedRoute.tsx     # Route guard — redirects unauthenticated users
├── i18n/
│   ├── index.ts               # i18next initialisation
│   └── locales/
│       ├── en.json
│       └── it.json
├── layout/
│   ├── AppHeader.tsx          # Fixed top bar (title + language switcher + logout)
│   └── AppLayout.tsx          # Shared page wrapper (header + centred content)
├── model/
│   └── ApiModel.ts            # TypeScript interfaces for all API shapes
├── pages/
│   ├── HomePage.tsx           # Landing page with entry points (create and track)
│   ├── CustomerOrderPage.tsx  # Order form (customer name + pizza list)
│   ├── TrackOrderPage.tsx     # Order status tracker by order code
│   ├── StaffLoginPage.tsx     # HTTP Basic Auth login for kitchen staff
│   └── KitchenPage.tsx        # Kitchen dashboard — view and manage orders
├── shared/utils/
│   └── authStorage.ts         # sessionStorage helpers for Basic Auth credentials
├── App.tsx                    # Root component — routing definition
└── main.tsx                   # Application entry point
```

---

## Architecture & Design Choices

### Component-based 
Each URL maps to a dedicated page component; shared UI (header, layout wrapper) is extracted into reusable components.

### Shared Layout via `AppLayout`
All pages are wrapped in `AppLayout`, which provides the fixed header and a centred content area (max-width 1200 px). The header accepts optional `headerExtra` content (e.g. a cart badge) and a `showLogout` flag to control logout button visibility.

### State management — local state only
The application intentionally avoids a global state manager. Each page owns its own state via `useState` / `useEffect`. The only cross-page state is the authentication token stored in `sessionStorage`, which is read by the Axios interceptor on every request.

### Typed API contracts
All request and response shapes are defined as TypeScript interfaces in `src/model/ApiModel.ts`. This ensures compile-time safety and a single source of truth for the data contract with the backend.

### Error handling via Axios response interceptor
The Axios response interceptor normalises every HTTP error into a typed `ApiError` object before rejecting the promise. Individual pages only need to handle a single, predictable error shape.

### CSS animations
Visual feedback animations (pizza spinning, oven, delivery box) are implemented as pure CSS animations in dedicated wrapper components, keeping business logic and presentation fully separated.

---

## Routing

| Path | Page | Access |
|---|---|---|
| `/` | `HomePage` | Public |
| `/order` | `CustomerOrderPage` | Public |
| `/track` | `TrackOrderPage` | Public |
| `/staff/login` | `StaffLoginPage` | Public |
| `/kitchen` | `KitchenPage` | **Protected** |
| `*` | Redirect → `/` | — |

The `/kitchen` route is wrapped in `ProtectedRoute`, which checks for a stored Basic Auth token and redirects to `/staff/login` when absent.

Route-to-route data (e.g. the order code returned after placing an order) is passed via React Router's navigation `state`, keeping URLs clean.

---

## Authentication

Kitchen staff authenticate with **HTTP Basic Auth**:

1. The `StaffLoginPage` collects credentials and stores the Base64-encoded `Authorization` header value in `sessionStorage` via `authStorage.ts`.
2. The Axios request interceptor reads this value and attaches it to every outgoing request automatically.
3. On logout, the stored value is cleared and the user is redirected to `/`.

> Credentials live only in `sessionStorage` — they are automatically cleared when the browser tab is closed.

---

## Internationalisation (i18n)

Supported languages: **English** (default) and **Italian**.

- Language is auto-detected from the browser (`i18next-browser-languagedetector`).
- Translation keys are stored in `src/i18n/locales/en.json` and `it.json`.
- The `LanguageSwitcher` component in the header allows the user to switch language at runtime without a page reload.
- All user-visible strings go through `useTranslation()` — no hard-coded UI text.

---

## API Layer

### `src/api/axiosInstance.ts`

A single Axios instance is shared across the whole app:

- **Base URL** — resolved from the `VITE_API_BASE_URL` env variable (falls back to `http://localhost:8080`).
- **Request interceptor** — injects the `Authorization` header when a token is present in `sessionStorage`.
- **Response interceptor** — maps every HTTP error to a typed `ApiError` and rejects the promise uniformly.

### `src/model/ApiModel.ts`

Key interfaces:

| Interface | Description |
|---|---|
| `OrderRequest` | Payload to create a new order |
| `CreateOrderResponse` | Response containing the generated order code |
| `OrderTrackingResponse` | Full order detail with status (`PENDING` / `IN_PROGRESS` / `COMPLETED`) |
| `KitchenOrder` | Order shape used in the kitchen dashboard |
| `ApiError` | Normalised error shape from the backend |

---

## Getting Started

**Prerequisites:** Node.js ≥ 18

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:5173)
npm run dev

# Type-check and build for production
npm run build

# Preview the production build locally
npm run preview

```

---

## Environment Variables

Create a `.env.local` file in the project root to override defaults:

```env
# URL of the Spring Boot backend (default: http://localhost:8080)
VITE_API_BASE_URL=http://localhost:8080
```

All Vite environment variables must be prefixed with `VITE_` to be exposed to the client bundle.

---

## Backend Connection

This frontend is designed to work with the **Awesome Pizza Backend** — a Java 17 / Spring Boot 3 REST API.

Expected base URL: `http://localhost:8080` (development)

Key endpoints consumed by this app:

| Method | Path | Used by |
|---|---|---|
| `POST` | `/api/orders` | `CustomerOrderPage` — place a new order |
| `GET` | `/api/orders/{orderCode}` | `TrackOrderPage` — track order status |
| `GET` | `/api/kitchen/orders` | `KitchenPage` — list all orders |
| `PUT` | `/api/kitchen/orders/{id}/take` | `KitchenPage` — take an order |
| `PUT` | `/api/kitchen/orders/{id}/complete` | `KitchenPage` — complete an order |



# Design Notes:

- Home page: with a double button defining the two customer-facing features, order and tracking.

- Order creation: To simplify the process, I've added a simple menu with a shopping cart. Once you've selected your orders, you can go to the cart via a modal and confirm your purchase.

- Tracking: After purchasing, you can go directly to tracking or enter your order number.

- Login page, to provide a minimum of security, which provides access to the staff control panel.

- Kitchen page: on this page, employees can take one order at a time and then mark it as completed. There will also be a page with completed orders.

- UI/UX: I kept it very simple with an ant design, adding only a logo and gif to make it a little more personalized and not too "flat."

- Translations: Since the documentation was required in English, I decided to offer the project in two languages.