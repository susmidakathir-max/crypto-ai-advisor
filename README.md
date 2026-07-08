# Crypto AI Advisor

A full-stack cryptocurrency portfolio tracker with an AI-powered investment advisor.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| AI | OpenAI API (GPT-4) |
| Market Data | CoinGecko API |

---

## Project Structure

```
crypto-ai-advisor/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Route logic
│   ├── middleware/      # JWT auth, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── services/        # CoinGecko, OpenAI, Portfolio logic
│   ├── .env.example
│   └── server.js
│
└── frontend/
    └── src/
        ├── charts/      # Chart components (future)
        ├── components/  # Shared UI components
        ├── context/     # React Context (Auth)
        ├── pages/       # Route-level page components
        └── services/    # Axios API clients
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `PORT` | Express port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry, e.g. `7d` |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `COINGECKO_API_URL` | CoinGecko base URL |

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new user | No |
| POST | `/api/auth/login` | Login and get JWT | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Portfolio *(coming next)*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/portfolio` | List all holdings |
| POST | `/api/portfolio` | Add a holding |
| PUT | `/api/portfolio/:id` | Update a holding |
| DELETE | `/api/portfolio/:id` | Remove a holding |

---

## Development Phases

- [x] Phase 1 — Project structure & authentication
- [ ] Phase 2 — Portfolio CRUD
- [ ] Phase 3 — Live crypto prices (CoinGecko)
- [ ] Phase 4 — Dashboard & charts
- [ ] Phase 5 — AI Investment Advisor
- [ ] Phase 6 — Extra AI features (risk, news, PDF report)
