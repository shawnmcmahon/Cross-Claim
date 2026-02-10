# CrossClaim

CrossClaim is a Next.js app for checking username availability across multiple social and streaming platforms in one search.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Clerk auth (`@clerk/nextjs`) with protected routes
- Convex schema/functions scaffold (`convex/`)
- AWS Lambda checker scaffold (`lambda/checkUsername/`)
- SAM template (`infrastructure/template.yaml`)

## Implemented

- Landing page at `/`
- Auth pages at `/login` and `/signup`
- Protected dashboard at `/dashboard`
- Username input + Enter-to-search
- Platform selector (all selected by default)
- `/api/check` route with:
  - local checker fallback (`src/lib/checker.ts`)
  - optional proxy to deployed Lambda via `CHECK_USERNAME_API_URL`
  - retry + backoff + rotating user-agent headers
  - local + Convex cache lookups (24-hour TTL)
- Per-platform result rows with status badges and direct links
- Suggestion generation and validation across selected platforms
- Local recent search history (client-side storage)
- Optional Convex persistence of searches
- Convex schema and starter user/search/cache functions
- Lambda + API Gateway SAM template

## Design Reference

UI decisions follow the installed frontend design skill at `.skills/frontend-design/SKILL.md`.

## Setup

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000/`
- `http://localhost:3000/login`
- `http://localhost:3000/dashboard`

## Environment

Copy `env.example` to `.env.local` and set values as needed.

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk frontend key
- `CLERK_SECRET_KEY`: Clerk backend key
- `CHECK_USERNAME_API_URL`: API Gateway endpoint for deployed Lambda
- `AWS_REGION`: optional runtime/deploy region
- `NEXT_PUBLIC_CONVEX_URL`: Convex deployment URL (enables cache + search persistence)

## Deploy Notes

### Lambda (SAM)

```bash
cd infrastructure
sam build
sam deploy --guided
```

Set the deployed API URL into `CHECK_USERNAME_API_URL`.

### Frontend

Deploy on Vercel normally (`vercel` or GitHub integration).
Ensure Clerk keys are configured in your environment variables.
