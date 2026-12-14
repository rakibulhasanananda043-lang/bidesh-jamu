# Bidesh Jamu

A free, open-source study-abroad guide for Bangladeshi students: a step-by-step path of short lessons, plus 252 universities, 670 scholarships and 362 programmes across 10 countries and regions, with live deadlines.

Live site: https://bidesh-jamu.vercel.app. Every push to `main` deploys automatically on Vercel.

## How it fits together

```
Google Sheets ──build_data.py──▶ data/*.json ──push_supabase.py──▶ Supabase (read-only to the public)
                                                                        │
                                              Vercel build: scripts/build.mjs pulls it
                                                                        ▼
                                          dist/ (static, hashed files on Vercel's CDN)
```

- `web/`: the site (`index.html`, `app.css`, `app.js`). No framework, no dependencies.
- `scripts/build.mjs`: reads the four tables from Supabase and writes `dist/`. It splits the data in two. `data.<hash>.json` holds what lists and lessons need. `more.<hash>.json` holds long detail text and loads in the background. Every file name carries a content hash, so it can be cached for a year.
- `data/`: the committed copy of the data. The build falls back to it if Supabase is not set, unless `REQUIRE_SUPABASE=1`.
- `supabase/schema.sql`: tables with row level security. The public role can only `select`.
- `vercel.json`: build settings and security headers (CSP, HSTS, nosniff, frame-deny, referrer and permissions policy).

## Run locally

```bash
npm run dev
```

Then open http://localhost:8792. Without Supabase variables it uses `data/*.json`.

## Update the data

1. Export the sheets and run `python3 -I scripts/build_data.py <exports> data`. This drops all personal columns and text.
2. `SUPABASE_URL=… SUPABASE_SECRET_KEY=… python3 -I scripts/push_supabase.py`
3. Redeploy on Vercel.

Vercel environment variables are `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `REQUIRE_SUPABASE=1`. The publishable key is safe to expose. Never put the secret key in Vercel or the repo.

## Privacy

The researcher's profile, scores, chances, tiers, eligibility ticks and application tracker never leave the sheets. Learner progress stays in the browser's localStorage. Nothing is sent to a server.

## Credits

Design pass with [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0).
