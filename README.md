# Kavan Future monorepo

Apps: `apps/web` (marketing + login/register), `apps/panel` (authenticated dashboard).

## Auth (secure cookie)

- Access token: JS memory only (`apps/panel/lib/api/token-store.ts`)
- Refresh token: HttpOnly cookie via panel BFF (`/api/auth/session/*`) — never in localStorage
- Login UI: `apps/web` → panel BFF → `/auth/callback#access=...`
- Details: `docs/PLAN.md`, `docs/OPEN-QUESTIONS.md`, `docs/CORS-CSRF.md`

## Panel API

- Browser base: same-origin `/api/backend/*` (rewrites to `NEXT_PUBLIC_API_BASE_URL`)
- Env: copy `apps/panel/.env.example` → `.env.local` (and `apps/web/.env.example`)
- Scripts: `pnpm --filter panel typecheck|test|dev`

## UI kit

This monorepo uses a shared `@workspace/ui` package (shadcn-style).

## Adding components

To add components to your app, run the following command at the root of your `panel` app:

```bash
pnpm dlx shadcn@latest add button -c apps/panel
```

This will place the ui components in the `packages/ui/src/components` directory.

## Using components

To use the components in your app, import them from the `ui` package.

```tsx
import { Button } from "@workspace/ui/components/button";
```
