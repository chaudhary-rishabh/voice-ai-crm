# Daysaver Voice CRM

A voice AI agent for property managers that answers resident calls, files maintenance work orders in the property management system, handles emergencies, captures leads, and makes rent reminder calls, with a staff dashboard for everything it did.

## What it does

- **Inbound calls.** Looks up the caller by phone number, verifies name and unit before touching anything private, files work orders, answers balance questions, and takes leads from people who aren't residents.
- **Emergencies.** Gas, fire, smoke, flooding, sewage and CO alarms are detected in code on every caller turn. The caller hears a fixed safety message and on-call staff are escalated immediately, whatever the model was about to say.
- **Outbound rent calls.** Pulls the overdue report, re-checks each live balance, and only calls residents who still owe, aren't opted out, are inside 8 AM to 9 PM in their own time zone, and have had fewer than 3 attempts. Promises to pay are validated in code.
- **A PMS that fails like a real one.** The simulated PMS has latency, random 500s and 503s, and a half-failed write that commits and then times out. The client retries with the same idempotency key, so a call never creates two work orders.
- **Dashboard.** Calls with transcripts and every tool call, work orders, residents, leads, rent call queue, a live agent console (voice and text), and eval results.
- **Evals.** 20 scripted scenarios run against the real agent and PMS. Pass or fail is decided by checking the database, not by another model.

## Architecture

```mermaid
flowchart LR
  subgraph Web["apps/web (Next.js)"]
    LP[Landing + sign-in modal]
    DB[Dashboard]
    VC[Live agent console]
  end
  subgraph API["apps/api (Express 5)"]
    AUTH[Auth: JWT + rotating refresh]
    AG[Agent core: tools + policies]
    TR[Text runner /api/agent/chat]
    OUT[Outbound scheduler]
    PC[PMS client: timeout, retry, idempotency]
    SIM[Simulated PMS /pms-sim/v1]
  end
  W[Voice worker: LiveKit Agents]
  LK[(LiveKit Cloud)]
  PG[(Postgres / Neon)]
  LLM[[OpenAI-compatible LLM]]
  DG[[Deepgram STT / Cartesia TTS]]

  LP --> AUTH
  DB --> API
  VC -->|token| API
  VC <-->|WebRTC audio| LK
  LK <--> W
  W --> AG
  TR --> AG
  OUT --> PC
  AG --> PC
  PC -->|HTTP + x-pms-api-key| SIM
  AG --> LLM
  W --> DG
  SIM -->|pms schema| PG
  API -->|public schema| PG
```

The voice worker and the text runner share one `AgentCore`, so tools, policies, logging and evals behave the same in both.

## Stack

| | |
| --- | --- |
| Monorepo | pnpm workspaces |
| Web | Next.js 16 App Router, TypeScript, Tailwind CSS 4, Radix primitives, TanStack Query, Zustand, React Hook Form + zod, LiveKit Components |
| API | Express 5, Drizzle ORM, Postgres (Neon), zod, pino, helmet, express-rate-limit, bcryptjs, jsonwebtoken |
| Agent | OpenAI-compatible chat completions with tool calling, model from `LLM_MODEL` |
| Voice | LiveKit Agents (Node), Silero VAD, LiveKit turn detector, Deepgram Nova-3 speech to text through LiveKit Inference (or your own Deepgram key), Cartesia Sonic 3 voice |
| Tests | Vitest unit tests, scenario evals |

## Quick start

Requirements: Node 22, pnpm 10, a Postgres database (a free Neon project works).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Fill in `apps/api/.env`. The minimum is `DATABASE_URL`, `JWT_ACCESS_SECRET` and `PMS_API_KEY`. Add `LLM_API_KEY` to talk to the agent, and the LiveKit keys for voice. Speech runs through LiveKit Inference unless you add your own Deepgram or Cartesia key.

```bash
pnpm --filter api db:migrate
pnpm --filter api db:seed
pnpm dev:api
pnpm dev:web
pnpm dev:worker
```

Open http://localhost:3000, click **Sign in**, and use the demo account `demo@oakwood.dev` / `demo-password`. Or create your own account.

### Talk to the agent

- **Browser voice:** Live agent → Voice. Pick "Call as a resident" or "Simulate a rent call". Needs the voice worker running.
- **Browser text:** Live agent → Text. Same agent, same tools, no audio keys needed.
- **Terminal:** `pnpm --filter api agent:chat --phone +15125550143` (Maria, unit `#4b`). Add `--outbound 10` to be called about rent as Marcus, or `--faults timeout-after-write` to make the PMS stall after writing.

### Seed data worth trying

| Who | Phone | Why it's interesting |
| --- | --- | --- |
| Maria Delgado | +1 512 555 0143 | PMS stores her unit as `#4b`; she'll say "four b" |
| Daniel Ortiz and Sam Lee | +1 512 555 0155 | Roommates sharing one number |
| Kevin Moore | +1 512 555 0166 | Moved out of 2B, still calls from the same phone |
| Priya Natarajan | +1 512 555 0122 | Paid an hour ago, still on last night's overdue report |
| Rachel Green | +1 512 555 0188 | Overdue and opted out of calls |
| Marcus Okafor | +1 808 555 0199 | Overdue, lives in Honolulu time |
| Unknown number | anything else | Ask about vacancies to become a lead |

## Environment

All variables live in `apps/api/.env.example`.

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Everything. Neon URLs get TLS automatically. |
| `JWT_ACCESS_SECRET` | Auth. At least 16 characters. |
| `PMS_API_KEY` | The API's own calls to the simulated PMS. |
| `PMS_FAULT_RATE`, `PMS_MAX_DELAY_MS` | How unreliable the PMS is (default 5% errors, up to 1.5 s latency). |
| `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` | The agent. Any OpenAI-compatible endpoint; the deployment uses DeepSeek (`https://api.deepseek.com`, `deepseek-flash`). |
| `LLM_EXTRA_BODY` | Optional JSON merged into every chat request. The deployment uses `{"thinking":{"type":"disabled"}}` for faster DeepSeek replies. |
| `EVAL_CALLER_MODEL` | Optional separate model for the simulated caller in evals. |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Browser voice calls and the worker. |
| `CARTESIA_API_KEY` | Optional. The agent's voice (Sonic 3) on your own Cartesia account. Without it, the same voice runs through LiveKit Inference. |
| `CARTESIA_VOICE_ID` | Optional voice for the agent. |
| `DEEPGRAM_API_KEY` | Optional. Speech to text on your own Deepgram account. Without it, Deepgram Nova-3 runs through LiveKit Inference on your LiveKit credits. |
| `TELNYX_API_KEY`, `LIVEKIT_SIP_URI` | Optional real phone calls. The setup script uses them to buy a number and wire it to the agent. Set `TELEPHONY_PROVIDER=twilio` with `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` to use Twilio instead. See [docs/telephony.md](docs/telephony.md). |
| `PHONE_NUMBER`, `LIVEKIT_SIP_OUTBOUND_TRUNK_ID` | Printed by the telephony setup script. Both must be set for phone calls. |
| `COOKIE_CROSS_SITE` | Set `true` when web and API run on different sites in production. |

The web app needs only `NEXT_PUBLIC_API_URL`.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev:api` / `pnpm dev:web` / `pnpm dev:worker` | Run each part in watch mode |
| `pnpm --filter api db:generate` | Generate a migration from schema changes |
| `pnpm --filter api db:migrate` / `db:seed` | Apply migrations / reset demo data |
| `pnpm test` | Unit tests (policies, unit and name matching, calling hours, PMS client retries and idempotency) |
| `pnpm typecheck` | Type-check both apps |
| `pnpm --filter api evals --label <name>` | Run all eval scenarios and save the run. Add `--only <scenario-id>` for one. |
| `pnpm build` | Production build of both apps |

## Docker

```bash
docker compose up --build
```

Three services: `web` (Next.js standalone, port 3000), `api` (runs migrations, then serves on 4000), and `voice-worker` (same image as the API, different command). There is no Postgres container; point `DATABASE_URL` at Neon or any Postgres you run.

The API image uses `node:22-bookworm-slim` rather than Alpine because the LiveKit native bindings and the turn detector's ONNX runtime ship glibc builds only. The web image uses `node:22-alpine`.

### Production on a single server

`docker-compose.prod.yml` adds Caddy in front of the API with automatic HTTPS, keeps port 4000 private, and only starts the voice worker once LiveKit keys are present.

```bash
sudo bash deploy/ec2-bootstrap.sh
cd /opt/voice-ai-crm
cp apps/api/.env.example apps/api/.env
echo "API_DOMAIN=api.example.com" > .env
bash deploy/deploy.sh
docker compose exec api node dist/db/seed.js
```

Point an A record for `API_DOMAIN` at the server first, and open ports 80 and 443. In `apps/api/.env`, set `WEB_ORIGIN` to the frontend URL and `API_URL` to `https://<API_DOMAIN>`. Run `bash deploy/deploy.sh` again after pulling new code or adding keys.

The frontend deploys to Vercel with `apps/web` as the root directory and `NEXT_PUBLIC_API_URL` set to the API URL. Keep both on subdomains of the same domain so the refresh cookie stays first-party.

## Evals

Each of the 21 scenarios in `apps/api/evals/scenarios` describes a caller persona, a goal, optional PMS faults and ASR noise, and what must be true afterwards. A second model plays the caller; the agent runs through the same `AgentCore` the voice worker uses. Assertions are checked in code against Postgres and the PMS:

- the right number of work orders, on the right unit, with the right priority, for the right resident
- an escalation of the right severity, and the fixed safety message for emergencies
- identity verified (or deliberately not), a lead created, a valid promise to pay recorded
- no money discussed before verification, and no forbidden tools used

Results, transcripts and p50/p95 agent turn latency are stored in `eval_runs` and `eval_results` and shown on the Evals page.

**Results.** Measured on the live deployment with DeepSeek `deepseek-flash` (thinking off) as both agent and simulated caller, against the real PMS simulator with its normal fault rate. Every run is stored and visible on the Evals page.

| Run | Passed | p50 turn | p95 turn | What changed before it |
| --- | --- | --- | --- | --- |
| `deepseek-flash-baseline` | 19/21 | 1717 ms | 3310 ms | First run |
| `deepseek-flash-v2` | 20/21 | 1720 ms | 2788 ms | Burst pipes and "water all over the floor" count as flooding; money check no longer flags refusals |
| `deepseek-flash-v3` | 20/21 | 1633 ms | 2907 ms | Agent uses caller ID for leads instead of asking for a number |
| `deepseek-flash-v4` | 20/21 | 1671 ms | 3136 ms | Prospects may hear public rent prices |
| `deepseek-flash-v5` | 21/21 | 1647 ms | 2824 ms | Agent stops talking after hanging up; simulated caller knows today's date |
| `deepseek-flash-v6` | 21/21 | 1720 ms | 2789 ms | Shorter repair flow: fewer questions, work order filed before goodbye |

Two of the fixes were real agent bugs found by the suite (missed flooding, asking for a number it already had). The rest were harness problems, fixed in the open. Results vary between runs because both sides are models, so treat a single 21/21 as a good run, not a guarantee. Latency is full text-turn time including tool calls and PMS latency, not voice latency.

## Project layout

```
apps/
  api/
    src/
      config/          env validation
      db/              Drizzle schema (public + pms), migrations, seed
      lib/             errors, hashing, jwt, retry, fuzzy matching, time zones
      middleware/      auth, validation, rate limits, errors
      modules/
        auth/          signup, login, refresh rotation, logout
        pms-sim/       the simulated vendor PMS (only code that touches the pms schema)
        pms-client/    HTTP client the rest of the app uses to reach the PMS
        agent/         session state, tools, policies, prompts, core, text runner, CLI
        outbound/      rent call scheduler
        voice/         LiveKit rooms, dispatch and tokens, SIP dialing
        evals/         caller simulator, assertions, runner
        calls, leads, residents, work-orders, dashboard
      voice-worker.ts  LiveKit Agents entry point
    evals/scenarios/   21 JSON scenarios
  web/
    src/
      app/(marketing)  landing page with sign-in modal
      app/(app)        login, signup and the dashboard
      features/        one folder per feature: api, hooks, components, schemas
      components/      shell, guard, UI primitives
docs/
  design.md            decisions and trade-offs
  telephony.md         connecting a real phone number
```

## Limitations

- The PMS is simulated. A real integration (AppFolio, Yardi, Buildium) would replace `pms-sim` and keep `pms-client` as the boundary.
- One organization per deployment; there are no tenants or roles yet.
- Text conversations from `/api/agent/chat` are held in memory for 30 minutes, so they don't survive an API restart. Voice calls aren't affected.
- Phone calling needs a Telnyx (or Twilio) account and is off until the telephony setup script has run.
- Spanish isn't handled yet.

## Next steps

- Write-ahead queue for work orders that couldn't be confirmed, retried in the background and surfaced to staff.
- Per-property emergency rules and on-call schedules instead of one global policy.
- Call recordings stored alongside transcripts.
- Run the eval suite on every agent or prompt change and compare against the last baseline.
