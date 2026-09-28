# OpinionPoll codebase audit

**Reviewed:** September 27, 2026  
**Scope:** Next.js app routes and layouts, marketing pages, dashboard, poll editor and public response flow, API handlers, Supabase migrations, metadata, dependency manifest, and local build configuration.

This is a source and build audit of the repository. It does not verify the live Hostinger deployment, a connected Supabase project, real OAuth callbacks, production response headers, real-user Core Web Vitals, or human screen-reader use.

## Changes completed locally

- Made the poll lifecycle migration safe to rerun. Existing records get `open` only when the status column is first created; new polls default to `draft`; rerunning the migration no longer republishes drafts. Response insertion now locks and checks the poll status in the database so a response cannot race with an organizer ending a poll.
- Stopped storing respondent account IDs unless one-response-per-account is enabled. Results queries no longer fetch respondent email or account identifiers.
- Added streamed request-body byte limits to JSON handlers and database-backed limits for public poll reads, response submissions, and contact messages. Rate-limit keys are HMACs; raw IP addresses are not stored. Added limits use a new Supabase migration and require a trusted client-IP header from the production reverse proxy.
- Protected CSV downloads against spreadsheet formula injection and added incremental response loading with a visible loaded/total count. Analysis shows how many text answers and recent responses were reviewed.
- Aligned the AI action with API permissions: it is shown only to the poll creator or a workspace owner/admin. Privacy and settings copy now describes the actual text sent to the provider and the request limits.
- Added unique canonical metadata to public marketing routes, a consistent share image, Website structured data, and no-index metadata for private/app routes. The sitemap now contains only indexable marketing pages. Removed the old scaffold favicon so the shared brand mark is used consistently.
- Moved Supabase auth initialization out of public marketing routes. Added mobile account access, stronger dialog focus/scroll behavior, visible input focus, minimum-size touch controls, and semantic filter buttons.
- Added baseline response security headers and disabled the `X-Powered-By` header. Corrected inconsistent example poll percentages.

## Verification completed

- `npm run lint` — passed.
- `npm run build` — passed; static marketing routes and the share-image route prerender successfully.
- `npm audit --audit-level=moderate` — 0 reported vulnerabilities.
- Source scan found no common provider-token patterns and no tracked environment-secret files.
- No automated or browser tests were run in this pass. Database migrations were not applied.

## Required before production approval

### 1. Apply and verify database migrations

Apply migrations in filename order to a staging Supabase project first, then verify draft/open/ended polls, one-response enforcement, the new rate-limit RPC, and RLS access with real accounts. Only then schedule production application.

If `20260927170000_opinionpoll_workspaces_poll_controls.sql` was already applied before this source fix, inspect production poll states first. Its earlier version changed every `draft` row to `open`; the database cannot infer which of those rows were meant to stay drafts. Restore any affected states from audit history or an owner-reviewed list before relying on them.

### 2. Verify Hostinger request headers

Production public endpoints fail closed when neither `X-Real-IP` nor a trusted `X-Forwarded-For` address is present. Confirm the reverse proxy overwrites or appends the actual client address, and test rate limits through the deployed proxy. Do not trust a client-supplied address header that Hostinger passes through unchanged.

### 3. Finish operator and privacy details

The privacy and terms pages remain clearly marked as drafts and are excluded from indexing. The service operator still needs to confirm its legal identity, contact channel, hosting and provider locations, retention/deletion schedule, and region-specific disclosures. Contact messages are stored in Supabase; there is currently no email notification or in-app inbox.

AI drafting and analysis require an administrator-configured server-side provider key. No key is included in the repository, and provider availability, limits, and data terms have not been verified for the production account.

### 4. Verify deployment and live quality

Confirm that Hostinger serves the unified Next.js app, HTTPS and OAuth callback URLs are correct, legacy redirects work, and the live site emits the intended metadata and security headers. CSP/HSTS policy, real-user performance, responsive behavior on supported devices, and assistive-technology behavior still need deployment or human verification.

## Product gaps to plan separately

This repo now has organization workspaces, roles, poll creation and closure, response controls, results, CSV export, AI-assisted drafting, and owner-controlled text analysis. A source audit cannot make it feature-equivalent to Google or Microsoft Forms. Before making that claim, prioritize research and requirements for conditional branching, reusable templates, collaboration history/audit logs, native organization identity controls/SSO, integrations/webhooks, and server-generated large exports. The current response export is intentionally clear about exporting only responses loaded in the dashboard.
