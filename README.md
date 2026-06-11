# Deal Investment Platform API

A production-ready Express.js backend for managing investment deals, matching investors with relevant opportunities, tracking behavior, and providing analytics.

## Features

- **JWT Authentication** with role-based access control (Investor, Corporate, Admin)
- **Token refresh** mechanism for seamless sessions
- **Deal Engine** with automatic status updates (Open → Partially Filled → Closed)
- **Investor Profiling** with risk appetite, industries, and budget preferences
- **Smart Matching Algorithm** scoring deals by risk, industry, budget, ROI, and popularity
- **Interest & Investment Engine** with PostgreSQL row-level locking to prevent over-investment
- **Analytics APIs** for conversion rates and time-based trends
- **Advanced Filtering & Search** with cursor-based pagination
- **Caching Layer** (Redis with in-memory fallback) and cache invalidation on updates

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache | Redis / In-memory |
| Validation | Zod |
| Auth | JWT (jsonwebtoken) |

## Architecture

```
src/
├── config/          # App config, database, cache
├── controllers/     # HTTP request/response handling (no business logic)
├── middleware/      # Auth, validation, error handling
├── repositories/    # Data access layer (Prisma queries)
├── routes/          # Route definitions
├── services/        # Business logic
├── utils/           # Helpers (matching, deal status, errors)
├── validators/      # Zod schemas
├── app.js           # Express app setup
└── server.js        # Server entry point
```

**Layered flow:** `Route → Middleware → Controller → Service → Repository → Database`

Business logic lives exclusively in the **service layer**. Controllers delegate and format responses. Repositories handle all database queries.

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis (optional — falls back to in-memory cache)

### Installation

```bash
npm install
cp .env.example .env   # Edit DATABASE_URL and secrets
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Server starts at `http://localhost:3000`.

### Seed Accounts

All accounts use password: `Password123!`

| Role | Email |
|------|-------|
| Admin | admin@dealplatform.com |
| Corporate | corp@techventures.com |
| Investor | investor1@example.com |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (requires auth) |

### Deals

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/deals` | Public | List deals (filter, sort, paginate) |
| GET | `/api/deals/recommended` | Investor | Personalized deal recommendations |
| GET | `/api/deals/:id` | Public | Get deal by ID |
| POST | `/api/deals` | Corporate | Create deal |
| PATCH | `/api/deals/:id` | Corporate | Update deal |
| DELETE | `/api/deals/:id` | Corporate | Soft delete deal |

### Investor Profile

| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/investors/profile` | Create/update profile |
| GET | `/api/investors/profile` | Get profile + investment history |

### Investments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/investments/:dealId/interest` | Express interest |
| POST | `/api/investments/:dealId/invest` | Commit investment |

### Analytics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/platform` | Corporate/Admin | Platform-wide stats |
| GET | `/api/analytics/deals/:dealId` | Corporate/Admin | Per-deal analytics |
| GET | `/api/analytics/trends` | Corporate/Admin | Time-based trends |

## Matching Algorithm

`GET /api/deals/recommended` scores each open deal against the investor's profile:

| Factor | Weight | Logic |
|--------|--------|-------|
| Risk Match | 30% | Compares investor risk appetite vs deal risk level (LOW=1, MEDIUM=2, HIGH=3). Score = `1 - |diff| / 2` |
| Industry Match | 25% | 1 if deal industry is in preferred list, else 0 |
| Budget Compatibility | 20% | Overlap between investor budget range and deal min/max investment |
| ROI Attractiveness | 15% | `min(1, expectedRoi / 50)` — caps at 50% ROI |
| Popularity | 10% | Interest count normalized against max interest count |

**Final score** = weighted sum × 100, sorted descending.

## Deal Status Logic

Status is derived automatically from `currentRaisedAmount`, `targetAmount`, and `closingDate`:

```
if closingDate passed OR raised >= target → CLOSED
else if raised > 0                  → PARTIALLY_FILLED
else                                → OPEN
```

`riskScore` is derived from `riskLevel`: LOW=1, MEDIUM=2, HIGH=3.

## Concurrency Handling

Investment commits use **PostgreSQL `SELECT ... FOR UPDATE`** inside a Prisma transaction:

1. Lock the deal row
2. Validate amount against min/max and remaining capacity
3. Create investment record
4. Atomically increment `currentRaisedAmount`
5. Recompute deal status

This prevents race conditions where concurrent investments could exceed `targetAmount`.

## Database Schema

```
users
├── id, email, password, name, role, refreshToken
└── 1:1 → investor_preferences
└── 1:N → deals (as creator)
└── 1:N → interests, investments

deals
├── companyName, industry, investmentRequired, expectedRoi
├── riskLevel, riskScore, status, description
├── minInvestment, maxInvestment, targetAmount, currentRaisedAmount
├── closingDate, tags[], isDeleted
└── 1:N → interests, investments

investor_preferences (investor_profiles)
├── riskAppetite, preferredIndustries[], minBudget, maxBudget
└── FK → users

interests
├── dealId, investorId, amount, status (PENDING/CONVERTED/WITHDRAWN)
└── UNIQUE(dealId, investorId)

investments
├── dealId, investorId, amount, createdAt
└── Indexed on dealId, investorId, createdAt
```

### Indexes

- `deals`: status+isDeleted, industry, riskLevel, expectedRoi, closingDate, createdAt
- `interests`: dealId, investorId, status
- `investments`: dealId, investorId, createdAt
- `users`: email, role

## Caching Strategy

| Cache Key Pattern | TTL | Invalidated On |
|-------------------|-----|----------------|
| `deals:list:{filters}` | 300s | Deal create/update/delete |
| `deals:recommended:{userId}` | 300s | Deal changes, profile update |

Redis is used when available; otherwise an in-memory Map with TTL expiry is used.

## Performance Optimizations

- **Cursor-based pagination** — no OFFSET scans on large datasets
- **Select-only queries** — repositories return only required fields
- **DB-level filtering** — all filters applied in Prisma WHERE clauses
- **Indexed columns** — filters and sorts hit indexes
- **Connection pooling** — via Prisma client
- **Rate limiting** — 100 requests per 15 minutes per IP

## Security

- bcrypt password hashing (12 rounds)
- JWT access (15m) + refresh (7d) tokens
- Helmet security headers
- Zod input validation on all endpoints
- Prisma parameterized queries (SQL injection protection)
- Role-based access control middleware
- Request body size limit (10kb)

## Postman Collection

Import `postman/Deal-Platform-API.postman_collection.json` into Postman. The collection includes all endpoints with example requests and auto-saves tokens from login responses.

## Scripts

```bash
npm run dev          # Start with nodemon
npm start            # Production start
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed sample data
npm run db:studio    # Open Prisma Studio
```

## License

MIT
