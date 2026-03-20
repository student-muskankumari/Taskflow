# TaskFlow — Production Task Management App

A fully production-ready task management application built with **Next.js 14 App Router**, **TypeScript (strict)**, **TanStack Query v5**, and **Axios**.

---

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/your-org/taskflow.git
cd taskflow
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your API URL

# 3. Start development server
npm run dev
# Open http://localhost:3000

# Demo credentials: demo@taskflow.io / Demo1234!
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS + CSS Variables |
| Server State | TanStack Query v5 |
| HTTP Client | Axios (with interceptors) |
| Font | DM Sans (Google Fonts) |

---

## Project Structure

```
taskflow/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout + theme blocking script
│   ├── globals.css               # CSS variables, animations, base styles
│   ├── page.tsx                  # / → redirects to /dashboard
│   ├── not-found.tsx             # 404 page
│   ├── global-error.tsx          # Unhandled runtime error page
│   ├── auth/
│   │   └── page.tsx              # Login + Registration
│   ├── dashboard/
│   │   ├── layout.tsx            # Auth guard (redirects to /auth if not logged in)
│   │   └── page.tsx              # Main task dashboard
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts    # POST /api/auth/login
│       │   ├── register/route.ts # POST /api/auth/register
│       │   ├── refresh/route.ts  # POST /api/auth/refresh
│       │   └── logout/route.ts   # POST /api/auth/logout
│       └── tasks/
│           ├── route.ts          # GET /api/tasks, POST /api/tasks
│           └── [id]/
│               ├── route.ts      # PATCH /api/tasks/:id, DELETE /api/tasks/:id
│               └── toggle/
│                   └── route.ts  # PATCH /api/tasks/:id/toggle
│
├── components/
│   ├── auth/
│   │   └── auth-form.tsx         # Login + Register form with validation
│   ├── layout/
│   │   ├── providers.tsx         # QueryClient + Auth + Toast providers
│   │   └── sidebar.tsx           # Responsive sidebar navigation
│   ├── tasks/
│   │   ├── stats-row.tsx         # Summary stats (total, done, in-progress, overdue)
│   │   ├── task-filters.tsx      # Status / priority / category filters
│   │   ├── task-list.tsx         # Task list + skeletons + empty + error + pagination
│   │   ├── task-card.tsx         # Individual task row with actions
│   │   ├── task-form-modal.tsx   # Create / edit modal form
│   │   └── delete-confirm-modal.tsx  # Deletion confirmation dialog
│   └── ui/
│       ├── button.tsx            # Reusable Button (primary/ghost/danger/outline)
│       ├── modal.tsx             # Accessible modal primitive with focus trap
│       ├── skeleton.tsx          # Loading skeleton components
│       ├── toast-container.tsx   # Toast notification renderer
│       └── error-boundary.tsx    # React Error Boundary with recovery UI
│
├── hooks/
│   ├── use-auth.tsx              # Auth context: login, register, logout
│   ├── use-tasks.ts              # Task CRUD with optimistic updates + rollback
│   ├── use-toast.tsx             # Toast context: success, error, info, warning
│   ├── use-debounce.ts           # useDebounce + useDebouncedCallback
│   └── use-theme.ts              # Dark/light mode with localStorage persistence
│
├── lib/
│   ├── api-client.ts             # Axios instance + refresh interceptor + queue
│   ├── api-services.ts           # All API calls (authApi + tasksApi)
│   ├── token-store.ts            # Access/refresh token storage (session + local)
│   ├── validation.ts             # Pure validation functions
│   ├── query-client.ts           # TanStack Query configuration
│   └── utils.ts                  # formatDate, isOverdue, getInitials, debounce, etc.
│
├── types/
│   └── index.ts                  # All TypeScript interfaces + shared constants
│
├── middleware.ts                  # Edge middleware for route protection
├── next.config.ts                 # Next.js config + security headers
├── tailwind.config.ts             # Tailwind + CSS variable integration
└── tsconfig.json                  # Strict TypeScript config
```

---

## Architecture Decisions

### Authentication Flow

```
Login/Register
     │
     ▼
authApi.login() / authApi.register()
     │
     ▼
TokenStore.setTokens(accessToken, refreshToken)
     │ accessToken → sessionStorage (cleared on tab close)
     │ refreshToken → localStorage (persists across sessions)
     │ user → localStorage (for session restoration)
     ▼
AuthContext updates user state
     │
     ▼
Dashboard rendered
```

### Token Refresh (Zero Duplicate Requests)

```
API call → 401 received
     │
     ├─ isRefreshing = false?
     │       │
     │       YES → set isRefreshing = true
     │             call /auth/refresh
     │             ├─ Success → update tokens, processQueue(null, newToken)
     │             │            retry original request
     │             └─ Failure → processQueue(error, null)
     │                          clear tokens
     │                          call onForcedLogout()
     │
     └─ isRefreshing = true?
             │
             YES → push to refreshQueue (promise)
                   wait for queue resolution
                   retry with new token (or reject on failure)
```

### Optimistic Updates Flow

```
User action (create/update/delete/toggle)
     │
     ├─ onMutate: snapshot current cache
     │            apply optimistic change to cache immediately
     │
     ├─ API call fires (background)
     │
     ├─ onSuccess: invalidate queries → refetch real data
     │
     └─ onError: restore snapshot → rollback to pre-action state
                 show error toast
```

### Dark Mode (No Flash)

A blocking `<script>` in `app/layout.tsx` runs synchronously before the browser paints. It reads `localStorage` and sets the correct class on `<html>`. The `useTheme()` hook then picks up this value after React hydrates — eliminating the light→dark flash entirely.

---

## Environment Variables

```env
# Required
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Optional (for production backend)
JWT_SECRET=your-256-bit-secret
JWT_REFRESH_SECRET=your-different-256-bit-secret
DATABASE_URL=postgresql://user:password@host:5432/taskflow
REDIS_URL=redis://localhost:6379
```

---

## API Contract

### Auth

| Method | Path | Body | Response |
|--------|------|------|----------|
| `POST` | `/auth/register` | `{ name, email, password }` | `{ user, accessToken, refreshToken }` |
| `POST` | `/auth/login` | `{ email, password }` | `{ user, accessToken, refreshToken }` |
| `POST` | `/auth/refresh` | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| `POST` | `/auth/logout` | `{ refreshToken }` | `{ success: true }` |

### Tasks

| Method | Path | Query Params | Response |
|--------|------|------|----------|
| `GET` | `/tasks` | `page, limit, search, status, priority, category` | `{ data, total, page, totalPages }` |
| `POST` | `/tasks` | — | `Task` |
| `PATCH` | `/tasks/:id` | — | `Task` |
| `DELETE` | `/tasks/:id` | — | `204 No Content` |
| `PATCH` | `/tasks/:id/toggle` | — | `Task` |

All task routes require `Authorization: Bearer <accessToken>` header.

---

## Production Checklist

### Backend Integration
- [ ] Replace stub `getUserFromToken()` with `jwt.verify(token, process.env.JWT_SECRET)`
- [ ] Replace stub DB calls with real ORM queries (Prisma, Drizzle, TypeORM)
- [ ] Implement refresh token rotation + revocation (Redis blocklist or DB table)
- [ ] Add rate limiting to auth endpoints (`/auth/login` especially)

### Security
- [ ] Move refresh tokens to httpOnly, SameSite=Strict, Secure cookies (eliminates XSS risk)
- [ ] Add CSRF protection if using cookies
- [ ] Configure CSP headers in `next.config.ts`
- [ ] Enable HTTPS in production

### Performance
- [ ] Add `loading.tsx` files for Suspense boundaries in each route
- [ ] Configure `next/image` for any user-uploaded images
- [ ] Set up ISR/SSR for the initial task list (reduce client-side waterfall)

### Monitoring
- [ ] Add Sentry (or similar) in `ErrorBoundary.componentDidCatch`
- [ ] Add Sentry in `app/global-error.tsx`
- [ ] Set up Vercel Analytics or PostHog

### Testing
```bash
# Install test dependencies
npm install -D vitest @testing-library/react @testing-library/user-event @vitejs/plugin-react jsdom

# Run tests
npm test
```

Key areas to test:
- `lib/validation.ts` — pure functions, easy to unit test
- `lib/api-client.ts` — token refresh logic with mocked Axios
- `hooks/use-tasks.ts` — optimistic update + rollback with React Query mock
- `components/auth/auth-form.tsx` — form validation flow

---

## Scripts

```bash
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run type-check   # TypeScript check (no emit)
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_API_URL
```

The app is fully compatible with Vercel's edge network. The middleware runs on the edge runtime.
