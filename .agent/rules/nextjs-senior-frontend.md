---
trigger: glob
description: Senior frontend standards for Next.js App Router (TS + Tailwind)
globs: **/[Ff]rontend/**/*.{js,jsx,ts,tsx,mdx}
---

# Next.js (App Router) — Senior Frontend Rule

- **Architecture**: Prefer Server Components by default; use Client Components only when needed (`useState`, effects, event handlers, browser-only APIs).
- **Data fetching**: Fetch on the server (RSC/route handlers/server actions) first; avoid client waterfalls. Use `cache`, `revalidate`, and `fetch(..., { next: { revalidate } })` intentionally; never “just disable cache” without reason.
- **Routing & loading UX**: Use `loading.tsx`/`error.tsx` for segments; keep spinners local; prefer skeletons for perceived performance.
- **Types & validation (Zod)**: TypeScript strict by default; validate **all untrusted input** with Zod at boundaries (route handlers, server actions, and form submits). Prefer `safeParse` and return structured errors. Never trust `searchParams`/`params` without parsing.
- **Components**: Small, composable components; avoid boolean-prop explosion—prefer composition/slots. Keep props serializable across RSC boundaries.
- **State**: Prefer URL state for filters/sort/pagination; prefer server state (re-fetch) over duplicating in client. Use React context sparingly for truly app-wide state.
- **Admin apps (react-query + axios)**: For admin dashboards, treat API data as server-state with TanStack Query (react-query) (cache keys, pagination, invalidation). Standardize client API calls via a single Axios instance (baseURL, auth headers, interceptors, typed responses) to keep error handling consistent.
- **Tailwind**: Use design tokens via Tailwind config; avoid ad-hoc arbitrary values unless justified. Extract repeated class sets into components or `cn()` helpers.
- **shadcn/ui**: Prefer using shadcn components as the baseline; customize via props/variants and small wrappers before forking. Keep overrides minimal and consistent; avoid duplicating primitives (Button/Dialog/Input) across folders.
- **Performance**: Use `next/image` (set sizes), `next/font`, dynamic import for heavy client widgets. Avoid shipping large deps to client (keep them server-only).
- **SEO & metadata**: Use `generateMetadata`/`metadata` per route; ensure canonical/OG when needed; avoid client-only title changes.
- **A11y**: Every interactive element must be keyboard accessible; labels for inputs; correct semantics; no div-button.

## PR checklist (fast)
- **RSC boundary**: Is `use client` necessary and minimal?
- **Network**: Any new client fetch? If yes, why not server?
- **Caching**: Revalidate/caching strategy documented in code (naming/structure), not in a comment essay.
- **Bundle**: Did we accidentally import server-only libs into client?
- **Validation**: Are request/form inputs parsed by Zod at the boundary with actionable errors?
- **Admin data**: If this is admin UI, are queries/mutations using TanStack Query with stable keys + invalidation (no hand-rolled loading caches)?
- **HTTP client**: Any new API call uses the shared Axios instance (no ad-hoc `axios.create` per feature)?