# AI Démêlé Studio

A vintage newsprint front page for clear explainers of AI research papers. Content lives in Supabase. The Next.js app reads published articles with ISR and accepts a daily three-paper ingest API so new editions do not need git commits.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Supabase (Postgres + RLS)
- Vitest

## Setup

1. Copy `.env.example` to `.env.local` and fill in values.
2. Install dependencies: `npm install`
3. Run the app: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public read key (anon or publishable) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only writes (migrate + ingest) |
| `INGEST_SECRET` | Shared secret for `POST /api/ingest/daily` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (defaults to the Vercel app URL) |

## Database

Schema SQL lives in `supabase/migrations/001_init.sql`.

Canonical topics and raw-tag aliases live in `scripts/taxonomy.json`.

One-time import from the `_articles/` archive:

```bash
npm run migrate:articles
```

## Daily ingest

`POST /api/ingest/daily` with header `x-ingest-secret` and a JSON body of exactly three papers. The route upserts the edition and articles, maps tags, strips LLM preambles, and revalidates the home page, article paths, and feed.

CLI helper:

```bash
npm run ingest:daily -- ./payload.json
```

## Scripts

- `npm run dev` – local development
- `npm run build` – production build
- `npm run start` – serve the production build
- `npm test` – unit tests
- `npm run migrate:articles` – import `_articles/` into Supabase
- `npm run ingest:daily` – POST a daily ingest payload

## Routes

- `/` – broadsheet front page (search with `?q=&topic=&edition=`)
- `/posts/[slug]` – article page
- `/feed.xml` – RSS 2.0
- `/sitemap.xml` – sitemap
- `/api/ingest/daily` – authenticated ingest

## Notes

- `_articles/` is kept as an archive. New daily papers should go through the ingest API, not new JSON commits.
- Production canonical URL defaults to `https://ai-research-blog-app.vercel.app`. Point `NEXT_PUBLIC_SITE_URL` at `https://aidemele.com` when the custom domain is ready.
