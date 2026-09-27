# OpinionPoll

OpinionPoll is a free-for-now polling workspace for companies, teams, and organizations. It supports shared workspaces, collaborator roles, draft/open/ended poll states, participant responses, result summaries, CSV export, and optional AI-assisted poll drafting and text analysis.

The public site and app are now built from one Next.js application. Internal database names such as `forms` are retained for migration compatibility; product UI copy uses “poll”.

## Local setup

1. Install Node.js supported by the pinned Next.js release.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL, public anon key, and server-only service role key.
3. Apply the migrations in filename order: `supabase/migrations/20260927163021_public_api_rate_limits.sql`, then `supabase/migrations/20260927170000_opinionpoll_workspaces_poll_controls.sql`, using the Supabase SQL editor or the project's normal migration workflow.
4. Run `npm install`, then `npm run dev`.

Never expose `SUPABASE_SERVICE_ROLE_KEY` or an AI provider key through a `NEXT_PUBLIC_` variable. Do not commit `.env.local`.

## Supabase migration

The rate-limit migration adds a private-by-grant database bucket for public API quotas; it stores keyed HMACs rather than raw IP addresses. The workspace migration creates collaboration and invitation tables, moves existing polls into personal workspaces, adds poll lifecycle and AI consent fields, and applies RLS policies. Apply all migrations to a staging project first, confirm current records and existing share links, and verify requests through the deployed reverse proxy before applying them to production. Public routes require Hostinger (or the active proxy) to overwrite or append a trusted `X-Real-IP` or `X-Forwarded-For` client-address header; the app deliberately fails closed if no address is available. The public poll reader uses a server route so anonymous Data API access to the full `forms` table is revoked. Response submission remains server-side.

The migration is additive for existing poll and response records. Review the migration in your Supabase project before applying it; no database has been changed by this repository work.

## Optional AI provider

AI is unavailable until a server-side provider key is configured. The current adapter defaults to Groq's OpenAI-compatible API and the `openai/gpt-oss-20b` model. Set `GROQ_API_KEY` or `AI_API_KEY`; optionally set `AI_API_BASE_URL` and `AI_MODEL` for another compatible provider/model.

The Groq free tier is suitable for early prototyping, not a guaranteed production capacity commitment. Limits vary by model and account and may change. Before enabling analysis for organizational text, review the provider's current data handling, retention, and service terms. OpinionPoll sends only typed response text when an authorized owner explicitly requests analysis. Analysis is off by default and output is not stored.

## Hosting and domains

Deploy this as a Next.js Node application. The public domain and app subdomain must route to this same Next.js deployment for the unified experience to work. If Hostinger currently serves `static/` and the Next application separately, update those hosting targets yourself after reviewing this build; this repository does not change DNS or deploy the application.

Configure the Supabase OAuth redirect allowlist for every domain used to sign in, including the root and app subdomain if both remain active. Set `NEXT_PUBLIC_SITE_URL` to the canonical public origin so workspace invitation links use the correct domain. The canonical marketing domain and sitemap currently use `https://opinionpoll.pk`.

## Scripts

- `npm run dev` — local Next.js development server
- `npm run lint` — ESLint checks
- `npm run build` — production build

## Known launch work

- Apply and verify the Supabase migrations on a staging database, then confirm workspace, invite, publish/close, rate-limit, and response flows with real auth.
- Complete legal review of the draft privacy and terms pages, including operator identity, hosting locations, retention, and jurisdiction-specific disclosures.
- Configure an AI provider key only after reviewing its current free-tier limits and data terms. No provider key is included in the repo.
- Align Hostinger domains to the unified Next.js deployment, then check legacy `.html` redirects and OAuth callbacks in the live environment.
- Contact submissions are saved in Supabase; no email delivery or in-app contact inbox is configured yet.
