# ReachBox — Email Scheduler

An email scheduler service and dashboard. The API accepts email send requests and stores them in Postgres. BullMQ delayed jobs on Redis send each email at its scheduled time through Ethereal (fake SMTP). A React dashboard lets you log in with Google, compose campaigns, and see scheduled and sent emails.

> **Status: feature complete.** Sign-in (Neon Auth), the API, the scheduler worker (SMTP sending, pacing, hourly caps, retries, restart recovery), attachments and the dashboard are wired end to end. Slack alerts, Elasticsearch search and Bull Board are optional extras that switch on with their env keys.

---

## Tech stack

| Layer    | Choice                                                            |
| -------- | ----------------------------------------------------------------- |
| Runtime  | Bun 1.4 (workspaces, package manager, test runner, bundler)       |
| Language | TypeScript 7                                                      |
| Backend  | Express 5, layered as controller → service → repository           |
| Queue    | BullMQ 6 on Bun's built-in Redis client (Redis Cloud); no ioredis |
| Database | Neon Postgres through Drizzle ORM on Bun's built-in SQL driver    |
| Auth     | Neon Auth (managed Better Auth) with Google OAuth                 |
| Frontend | React 19, Vite 8, Tailwind CSS 4, TanStack Query, axios           |
| Shared   | zod 4 schemas and types used by both web and API                  |
| Tooling  | oxlint (lint) and oxfmt (format)                                  |

## Repository layout

```
apps/
  api/          Express API (controllers/ services/ repositories/ routes/ middlewares/ config/ lib/)
  web/          Vite + React dashboard (api/ hooks/ components/ features/ lib/)
packages/
  shared/       zod schemas + inferred types (request/response contracts)
  database/     Drizzle schema, client factory, SQL migrations
  redis/        Redis connection + BullMQ queue definitions
compose.yaml      Local dev stack (api + web), Docker only
Dockerfile.dev    Shared dev image used by compose.yaml
firebase.json     Firebase Hosting config (static web + /api → Cloud Run)
```

Each folder exposes a barrel `index.ts`, and code imports from the folder rather than from individual files. Each service builds its own database and Redis clients from its own validated env, so the API and the worker can deploy separately.

---

## Getting started

You can run the project with **Docker only** (recommended; no Bun install needed) or with Bun directly. Both use hosted Postgres (Neon) and Redis (Redis Cloud), so there is no local database to run.

### 1. Create the cloud services

| Service                                   | What to do                                                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Neon](https://neon.tech)                 | Create a project in an **AWS region**. Copy the **pooled** connection string.                                                                                 |
| Neon Auth                                 | In the project: **Auth → Enable**, then turn on the **Google** provider. Neon's shared Google credentials work for local dev. Copy the Auth URL and JWKS URL. |
| [Redis Cloud](https://redis.io/cloud/)    | Create a free database. Copy its URL as `redis://default:<password>@<host>:<port>`, or `rediss://` if TLS is on.                                              |
| [Ethereal](https://ethereal.email/create) | Create one account per sender (see [Ethereal setup](#ethereal-email-setup)).                                                                                  |

### 2. Configure `.env`

All config lives in one `.env` at the repo root, which is git-ignored and never copied into images.

```bash
cp .env.example .env
```

| Variable             | Used by | Description                                           |
| -------------------- | ------- | ----------------------------------------------------- |
| `PORT`               | api     | API port (default `4000`)                             |
| `WEB_ORIGIN`         | api     | Allowed CORS origin (default `http://localhost:5173`) |
| `DATABASE_URL`       | api     | Neon **pooled** connection string                     |
| `REDIS_URL`          | api     | Redis Cloud URL (`rediss://` for TLS)                 |
| `NEON_AUTH_JWKS_URL` | api     | JWKS endpoint used to verify user JWTs                |
| `SMTP_SENDERS`       | both    | Ethereal mailboxes as `user:pass,user:pass`           |
| `VITE_API_URL`       | web     | API base URL (`/api`, proxied to the API)             |
| `VITE_NEON_AUTH_URL` | web     | Neon Auth URL for the branch (Console → Auth)         |

That's all the app needs. Everything else in `.env.example` has a default or switches on an optional extra: worker tuning (`WORKER_CONCURRENCY`, `MIN_SEND_DELAY_MS`, `MAX_EMAILS_PER_HOUR_PER_SENDER`), `BULL_BOARD_PASSWORD`, `SLACK_CLIENT_ID`/`SLACK_CLIENT_SECRET` and `ELASTICSEARCH_URL`. See [Optional extras](#optional-extras).

Tables are created automatically: the API applies pending migrations when it starts.

The API validates its env with zod at startup and exits with a list of the missing or invalid keys.

> ⚠️ `VITE_*` values are compiled into public JavaScript. Never give a secret a `VITE_` prefix.

### 3a. Run with Docker (recommended)

Requires Docker with Compose v2.22+ (Docker Desktop, or Docker Engine with the compose plugin).

```bash
docker compose build
docker compose watch          # start api + worker + web with live reload
```

- Web: <http://localhost:5173> · API: <http://localhost:4000/api/health>
- `watch` syncs your edits into the containers. The API restarts and Vite hot-reloads. Changing `package.json` or `bun.lock` rebuilds the image automatically.
- Prefer plain logs without file sync? `docker compose up`.
- Stop with `Ctrl+C`, or run `docker compose down`.

Other commands run inside the container the same way:

```bash
docker compose run --rm api bun run db:generate   # new migration (written to packages/database/drizzle on your machine)
docker compose run --rm api bun run lint
docker compose run --rm api bun run typecheck
```

How it works: `Dockerfile.dev` installs dependencies once into a shared dev image. `compose.yaml` runs three services from that image: `api` and `worker` (`bun --watch`) and `web` (Vite). Inside the Compose network, Vite proxies `/api` to `http://api:4000`, so the browser only ever talks to `localhost:5173`.

### 3b. Run with Bun (without Docker)

Requires [Bun](https://bun.sh) ≥ 1.4.

```bash
bun install
bun run dev           # api on :4000, the worker, and web on :5173 (or dev:api / dev:worker / dev:web)
```

### 4. Sign in

Open <http://localhost:5173>, then sign up with Google or with an email and password. Neon Auth trusts `localhost` by default. If you see `invalid domain`, add the origin under **Neon Auth → Trusted domains**.

### Ethereal Email setup

Ethereal is a fake SMTP service. Mail is accepted but never delivered, and you can view each message in the Ethereal web UI.

1. Go to <https://ethereal.email/create> and click **Create Ethereal Account**. Do this once for each sender you want; the scheduler supports multiple senders.
2. Add the credentials to `.env`:

   ```bash
   SMTP_HOST=smtp.ethereal.email
   SMTP_PORT=587
   # comma-separated user:pass pairs, one per sender
   SMTP_SENDERS=alice@ethereal.email:pass1,bob@ethereal.email:pass2
   ```

3. Once emails are sent, open them at <https://ethereal.email/messages> (log in as the sender) or follow the preview URL the worker logs.

### BullMQ worker

The worker is a second entry point in the API package (`apps/api/src/worker.ts`). It shares the repository and env code but runs as its own process: `bun run dev:worker` locally, the `worker` service in `compose.yaml`, and `bun dist/worker.js` from the production image. So the API and worker scale independently.

### Scripts

| Command               | Description                               |
| --------------------- | ----------------------------------------- |
| `bun run dev`         | Run api, worker and web in watch mode     |
| `bun run dev:worker`  | Run the send worker in watch mode         |
| `bun run build`       | Build every app                           |
| `bun run typecheck`   | Type-check every workspace (TypeScript 7) |
| `bun run lint`        | oxlint                                    |
| `bun run format`      | oxfmt (write); `format:check` to verify   |
| `bun run db:generate` | Generate Drizzle migrations               |
| `bun run db:migrate`  | Apply migrations (the API also does this) |

---

## Deployment

The frontend is static files on **Firebase Hosting** (global CDN). The backend runs on **Cloud Run**. Firebase forwards `/api/**` to the Cloud Run service, so the app has a single origin: no CORS, and `VITE_API_URL=/api` works unchanged.

```
browser ──▶ Firebase Hosting ──┬── /assets/*, /*  → apps/web/dist (CDN)
                               └── /api/**        → Cloud Run: reachbox-api
```

### Backend → Cloud Run

`apps/api/Dockerfile` is a multi-stage production build. `bun build` bundles the API, the workspace packages and their dependencies into one file, and the final image is `oven/bun:1.4-slim` plus that file, running as a non-root user on port 8080.

```bash
REGION=asia-south1    # keep in sync with firebase.json; pick one near your Neon + Redis regions
gcloud artifacts repositories create reachbox --repository-format=docker --location=$REGION

# secrets live in Secret Manager, never in the image
printf '%s' "postgresql://..." | gcloud secrets create database-url --data-file=-
printf '%s' "rediss://..."     | gcloud secrets create redis-url --data-file=-

IMG=$REGION-docker.pkg.dev/$PROJECT_ID/reachbox/api
docker build -f apps/api/Dockerfile -t $IMG . && docker push $IMG

gcloud run deploy reachbox-api --image $IMG --region $REGION --allow-unauthenticated \
  --min-instances=1 --no-cpu-throttling \
  --set-secrets DATABASE_URL=database-url:latest,REDIS_URL=redis-url:latest,SMTP_SENDERS=smtp-senders:latest \
  --set-env-vars NEON_AUTH_JWKS_URL=...,WEB_ORIGIN=https://<project>.web.app
```

- The service account needs **Secret Manager Secret Accessor**.
- `--min-instances=1 --no-cpu-throttling` keeps the BullMQ worker running between requests. Without it, Cloud Run pauses the CPU when idle and delayed jobs stall. Better: deploy the same image as a **Cloud Run worker pool** with the command `bun dist/worker.js`, and the API can scale to zero.
- `--allow-unauthenticated` is required for Firebase Hosting rewrites. The API enforces auth itself with the Neon JWT.
- The API applies migrations on startup, so a schema change ships with the image.

To test the production image locally:

```bash
docker build -f apps/api/Dockerfile -t reachbox-api .
docker run --env-file .env -p 8080:8080 -e PORT=8080 reachbox-api
```

### Frontend → Firebase Hosting

```bash
npm i -g firebase-tools && firebase login
firebase use --add                    # pick your GCP project
firebase deploy --only hosting        # predeploy runs the web build
```

- Set `VITE_NEON_AUTH_URL` (and `VITE_API_URL=/api`) in `.env` **before** building. Vite compiles them into the bundle.
- `firebase.json` rewrites `/api/**` to `reachbox-api` in `asia-south1`. Change `region` if you deployed elsewhere.
- Hashed `/assets/*` are cached for a year. `index.html` is `no-cache`, so new deploys take effect immediately. API responses send `Cache-Control: no-store`, so the CDN never caches user data.
- Preview a branch: `firebase hosting:channel:deploy my-branch`.
- Add `https://<project>.web.app`, `https://<project>.firebaseapp.com` and any preview URLs to **Neon Auth → Trusted domains**. Production should use your own Google OAuth credentials.

**Deploy order:** when the API contract changes, deploy the backend first, then the frontend.

---

## Architecture

```
┌──────────┐  JWT   ┌──────────────┐  INSERT rows   ┌──────────────┐
│  web     │──────▶ │  api         │──────────────▶ │  Postgres    │
│ (React)  │ axios  │ (Express)    │                │  (Neon)      │
└──────────┘        └──────┬───────┘                └──────▲───────┘
     │ Google OAuth        │ queue.add(delay, jobId)       │ status updates
     ▼                     ▼                               │
┌──────────┐        ┌──────────────┐  delayed → wait ┌─────┴────────┐  SMTP  ┌──────────┐
│ Neon Auth│        │ Redis        │ ──────────────▶ │  worker      │──────▶ │ Ethereal │
└──────────┘        │ (BullMQ)     │ ◀────────────── │  (BullMQ)    │        └──────────┘
                    └──────────────┘  rate counters  └──────────────┘
```

- **Postgres is the source of truth** for every email and its status (`scheduled → sending → sent | failed`).
- **Redis holds the timing**: BullMQ delayed jobs plus the rate-limit counters.
- **Auth**: the browser signs in with Neon Auth (Google). Each API request carries the Neon JWT as a bearer token. The API verifies it against Neon's JWKS (`jose`), and every query is scoped to `req.user.id`.
- **End-to-end type safety**: request bodies are zod schemas in `@reachbox/shared`. The web form and the API validation middleware use the same schema, and TypeScript types are inferred from it.

### How scheduling works

1. `POST /api/emails/schedule` validates the body (subject, body, recipients, start time, delay between emails, hourly limit).
2. The service computes each recipient's send time with `sendTimeAt` from `@reachbox/shared` (`startAt + i × delayBetweenMs`, spilling into the next hour once the hourly limit is used). The compose form's estimate uses the same function.
3. It inserts one `emails` row per recipient with `status = 'scheduled'`, all in a single transaction.
4. It enqueues one BullMQ job per row with `delay = scheduledAt − now` and **`jobId = email.id`**.
5. When a job's delay expires, BullMQ moves it to the wait list and a worker picks it up.
6. Editing a scheduled email (`PATCH`) updates the row and moves its delayed job with `changeDelay`. The row is what counts: if a job fires before its row is due, the worker re-delays it to the row's `scheduledAt`.

No cron is involved anywhere. Timing is driven entirely by BullMQ delayed jobs, which are stored in a Redis sorted set keyed by run time.

### Persistence across restarts

- **Jobs live in Redis, not in process memory.** Restarting the API or worker loses nothing. Delayed jobs stay in Redis and run at their original time once a worker reconnects, and jobs that came due during the downtime run immediately.
- **Redis Cloud persistence** (AOF/snapshots) protects against a Redis restart.
- **Startup reconciliation**: on boot, the worker re-enqueues any unfinished (`scheduled` or `sending`) row whose job is missing from Redis. Because `jobId = email.id`, re-enqueueing an existing job is a no-op, so this is safe to run every time.

### Idempotency: no email is sent twice

Two layers:

1. **Queue level**: `jobId = email.id`. BullMQ ignores `add()` for a job id that already exists, so retries, double submits and reconciliation can't create duplicate jobs.
2. **Database level**: before sending, the worker claims the row atomically:
   ```sql
   UPDATE emails SET status = 'sending', attempts = attempts + 1, "claimedAt" = now()
   WHERE id = $1 AND "scheduledAt" <= now()
     AND (status = 'scheduled' OR (status = 'sending' AND "claimedAt" <= now() - interval '15 minutes'))
   RETURNING *;
   ```
   If no row comes back, the email was already sent, moved later, or another worker is sending it. In that last case the job checks back once the claim is 15 minutes old: if the worker crashed mid-send, the row is taken over then (at-least-once for that one email); if it finished, nothing happens.

### Rate limiting & concurrency

| Control                      | Config (env)                                   | Mechanism                                                                                                                        |
| ---------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Worker concurrency           | `WORKER_CONCURRENCY` (default 5)               | BullMQ `Worker({ concurrency })`; each job is safe in parallel thanks to the atomic DB claim                                     |
| Min delay between sends      | `MIN_SEND_DELAY_MS` (default 2000)             | BullMQ `limiter: { max: 1, duration: MIN_SEND_DELAY_MS }`. The limiter lives in Redis, so it applies across all worker instances |
| Emails per hour (per sender) | `MAX_EMAILS_PER_HOUR_PER_SENDER` (default 200) | Redis counter `rate:{sender}:{hourWindow}` using `INCR` + `EXPIRE 7200`                                                          |

**Chosen delay: at least 2 seconds between sends**, configurable via `MIN_SEND_DELAY_MS`.

**When the hourly limit is reached**, the worker `INCR`s the sender's counter for the current hour window before sending. If the result is over the limit:

- the job is **not dropped or failed**. It is moved back to delayed with `job.moveToDelayed(startOfNextHour)` and BullMQ's `DelayedError`;
- the email row goes back to `scheduled`, with its `scheduledAt` updated to the new time;
- if the user connected Slack, one alert per sender and hour window (`SET notified:… NX EX 3600`).

**Failures**: an SMTP error releases the row and rethrows, so BullMQ retries with exponential backoff (3 attempts). After the last attempt the row is marked `failed` with the error. A sender with no SMTP credentials fails at once (`UnrecoverableError`).

The counters live in Redis and are atomic (`INCR`), so the limit holds across any number of workers and instances. Nothing is counted in memory.

**Trade-offs**

- Fixed hourly windows are simple and exact per hour, but they allow a burst at a window boundary. A sliding-window log is smoother but costs more Redis memory per send.
- Moving a job to the next hour keeps it in the queue rather than re-inserting it. Order is preserved approximately because jobs keep their relative delays; strict FIFO would require a single concurrency-1 worker per sender.

### Behaviour under load (1000+ emails at the same time)

- The API bulk-inserts rows and uses `queue.addBulk()`, so a 1000-recipient campaign is one transaction plus one Redis round-trip per chunk.
- Due jobs drain at most one send every `MIN_SEND_DELAY_MS`, at most `WORKER_CONCURRENCY` in flight, and at most the hourly cap per sender.
- The overflow above the hourly cap moves to the next hour window, then the one after, until every job is sent. Nothing is dropped.

### Attachments

Files upload one per request to `POST /api/attachments` (raw bytes, name in `X-File-Name`, 10 MB max) and are stored in a Postgres `bytea` column, so there's no object storage to set up. An email keeps only the metadata (`id`, name, size, type); the worker loads the bytes at send time. One upload is shared by every recipient's row.

### Optional extras

| Extra         | Switch on with                                              | What it does                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bull Board    | nothing in development; `BULL_BOARD_PASSWORD` in production | Live queue view at `/api/admin/queues` (basic auth, any username)                                                                                                                                                                                                                                                                                                                                 |
| Slack alerts  | `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET`                    | A **Connect Slack** button appears in the sidebar. OAuth v2 with the `incoming-webhook` scope; set the Slack app's redirect URL to `{WEB_ORIGIN}/api/slack/callback`. The worker posts once per sender and hour window when the cap is hit.                                                                                                                                                       |
| Elasticsearch | `ELASTICSEARCH_URL`                                         | Search by recipient or subject with prefix matching and typo tolerance. The index holds only that text and returns ids; Postgres still applies status, stars and paging. On first start the API creates the index and backfills it. If Elasticsearch is down, search falls back to Postgres. Locally: `docker compose --profile search watch` with `ELASTICSEARCH_URL=http://elasticsearch:9200`. |

### Known limits

- Retry attempts count against the sender's hourly cap.
- The minimum delay spaces out job starts, so the gap at the SMTP server can be a few tens of ms shorter.
- Uploads that never get attached to an email are kept; nothing cleans them up yet.
- If the Elasticsearch backfill is interrupted, the index stays partial; delete the `emails` index and restart the API to rebuild it.
- The JWT check verifies signature and expiry against the JWKS, not the issuer.

---

## Features

### Backend

| Feature                                                                 | Status |
| ----------------------------------------------------------------------- | ------ |
| Express API with controller → service → repository layers               | ✅     |
| Env validation with zod at startup                                      | ✅     |
| Postgres schema and migrations (Drizzle, Neon)                          | ✅     |
| Auth middleware: verifies Neon Auth JWT via JWKS                        | ✅     |
| Request validation with shared zod schemas                              | ✅     |
| `GET /api/emails?status=scheduled\|sent` (scoped to user)               | ✅     |
| `GET /api/health`                                                       | ✅     |
| `GET /api/senders`, `GET /api/emails/counts`, `GET /api/emails/:id`     | ✅     |
| `PATCH /api/emails/:id` (409 once sending), `PUT /api/emails/:id/star`  | ✅     |
| BullMQ queue on Bun's Redis client, `jobId` dedupe                      | ✅     |
| Dockerfile (multi-stage, non-root)                                      | ✅     |
| Docker-only local dev (`compose.yaml` + `docker compose watch`)         | ✅     |
| Cloud Run + Firebase Hosting deploy config (`/api` rewrite, `no-store`) | ✅     |
| `POST /api/emails/schedule` (persist + delayed jobs)                    | ✅     |
| Worker service with configurable concurrency                            | ✅     |
| Ethereal SMTP sending from multiple senders                             | ✅     |
| Min delay between sends (BullMQ limiter)                                | ✅     |
| Per-sender hourly rate limit with Redis counters                        | ✅     |
| Reschedule into next hour window when limit is hit                      | ✅     |
| Restart reconciliation, takeover of sends abandoned by a crashed worker | ✅     |
| Attachments stored in Postgres and sent with each email                 | ✅     |
| Migrations applied automatically on API startup                         | ✅     |
| Slack OAuth connect + notification on limit hit                         | ✅     |
| Elasticsearch indexing and search                                       | ✅     |
| Live BullMQ dashboard (Bull Board)                                      | ✅     |

### Frontend

| Feature                                                                                                                                                                                                | Status |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Landing page: nav pill, hero with scroll tilt, proof strip, sticky "how it works", feature bento, integrations, testimonials (placeholders), pricing, scroll-driven FAQ chat ending in the contact CTA | ✅     |
| Sign in / sign up with Google or email and password (Neon Auth); dashboard routes require a session                                                                                                    | ✅     |
| Dashboard layout: sidebar (Compose, Scheduled, Sent, profile + logout), top bar                                                                                                                        | ✅     |
| Scheduled / Sent tables: rows with bottom borders only, send time, status                                                                                                                              | ✅     |
| Star / unstar emails (optimistic update with rollback)                                                                                                                                                 | ✅     |
| Open an email (`/scheduled/:id`, `/sent/:id`): sender, recipient, time, body, attachments                                                                                                              | ✅     |
| Search with 300 ms debounce, stored in the URL (`?q=`), match highlighting, `/` to focus                                                                                                               | ✅     |
| Filters next to search: starred (both lists), sent / failed (Sent list), shown as chips                                                                                                                | ✅     |
| Pagination: 5 per page by default, 5 / 10 / 20 / 50 selectable, kept in the URL                                                                                                                        | ✅     |
| Sticky table header; only the rows scroll, pagination stays at the bottom                                                                                                                              | ✅     |
| Edit an email while it's still scheduled (subject, body, send time, attachments)                                                                                                                       | ✅     |
| Loading skeletons, empty states (no emails, no search results), error state with retry                                                                                                                 | ✅     |
| Compose: From mailbox, To chips + CSV/text list upload, subject, delay, hourly limit                                                                                                                   | ✅     |
| Rich-text editor (bold, italic, underline, size, alignment, lists, indent, quote, strikethrough)                                                                                                       | ✅     |
| Attachments with image thumbnails (10 MB each, up to 10); send-time picker with presets                                                                                                                | ✅     |
| Live pacing hint (email count, estimated last send)                                                                                                                                                    | ✅     |
| Form validation with the shared zod schema, success/error toasts                                                                                                                                       | ✅     |
| Responsive layout with mobile drawer                                                                                                                                                                   | ✅     |
| Logo generated with boring-avatars; icons from Hugeicons                                                                                                                                               | ✅     |
| Connect Slack button (shown when the server has a Slack app)                                                                                                                                           | ✅     |
