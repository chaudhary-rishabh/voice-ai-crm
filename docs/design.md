# Design notes

The decisions behind the agent, the PMS boundary and the evals, and what each one costs.

## The model understands, code decides

The LLM is good at understanding a messy caller and phrasing a reply. It is not trusted with anything that has to be right every time, so those parts live in code:

| Concern | Where it lives | Why |
| --- | --- | --- |
| Emergency detection | `detectEmergency`, run on every caller turn before the model sees it | A gas leak must get the safety message even if the model is mid-thought about a dishwasher. The message is fixed text, and the escalation is written before the model replies. |
| Identity before privacy | `verifyIdentity` tool plus guards in `getBalance`, `createWorkOrder`, `recordPromiseToPay` | The model can call any tool, but the tool refuses until the session state says the caller was verified. |
| Money only on the number on file | `getBalance` and `recordPromiseToPay` | Name and unit are easy to know. A caller from an unknown number can report a repair, but balances and promises need the phone on file, or an outbound call to it. |
| Unit read-back | `createWorkOrder` requires `unitReadBackConfirmed` | "Four b" heard as "four d" is the classic failure. The agent must read the unit back and get a yes. |
| Work order priority | `classifyPriority` | The model's opinion of urgency is ignored. Emergencies come from the detector, and urgent keywords from a list. |
| Outbound eligibility | `outboundEligibility` | Opt-outs, attempts, live balance and calling hours are rules, not judgment. |
| Promise to pay | `validatePromise` | No more than the balance, no later than 14 days out. |
| Voicemail | `detectVoicemail` on outbound calls | Leave a message with no account details, then hang up. |
| Emergency without a work order | `AgentCore.finish` | If a verified caller reported an emergency and the call ended before a work order existed, one is created anyway. |

The prompt is rebuilt every turn from the session state (`buildInstructions`), so the model always sees what is verified, what was created and what is still missing.

## The PMS boundary

The PMS is a separate system the agent doesn't own. To keep that honest in a single codebase:

- It lives under its own base path (`/pms-sim/v1`), its own auth (`x-pms-api-key`), and its own Postgres schema (`pms`).
- `modules/pms-sim` is the only code that imports the `pms` schema. Everything else goes through `pms-client` over HTTP.
- Its data is deliberately messy: a unit stored as `#4b`, roommates sharing a phone, a past resident calling from an old number, an overdue report built from a nightly snapshot.

Swapping in a real PMS means rewriting `pms-sim` as an adapter, not touching the agent.

## Failure handling and idempotency

The simulated PMS adds random latency and a configurable rate of 500s and 503s. It also has a half-failed write: `timeout-after-write` commits the work order, then stalls past the client's timeout.

The client:

- times out after 3 seconds
- retries up to 2 times on timeouts, network errors and 5xx, with exponential backoff and jitter
- never retries 4xx
- sends the same `Idempotency-Key` on every retry of a write

The server takes a Postgres advisory lock on the key, checks `idempotency_keys`, and either replays the stored response (`Idempotent-Replayed: true`) or creates the record and stores the response in the same transaction. The key is `<callId>:work_order`, so one call can't create two work orders no matter how many times the model or the network retries.

If the PMS stays down, the tool returns a soft failure, the session records `workOrderPending`, and the agent tells the caller the request is noted and staff will confirm. The call summary says so.

## Outbound rent calls

The overdue report lags by a nightly snapshot, which is how real systems behave. A resident who paid an hour ago is still on it. So the scheduler re-reads the live balance for every resident before deciding, and skips with a reason (`already_paid`, `opted_out`, `max_attempts`, `outside_calling_hours`). A resident already queued or called in the last 24 hours isn't queued again. Skips are kept so staff can see why someone wasn't called.

Calling hours are checked in the resident's property time zone, which is why Marcus in Honolulu has a different window from everyone in Austin.

## Voice pipeline

LiveKit Agents runs Silero VAD, the LiveKit turn detector, Deepgram Nova-3 for speech to text, the LLM with tools, and Cartesia Sonic 3 for speech. Speech to text goes through LiveKit Inference unless a Deepgram key is set, and the voice uses the Cartesia key when there is one, so LiveKit keys alone are enough for voice calls. Interruptions are on, so a caller can talk over the agent.

The worker and the text runner both wrap `AgentCore`. The text runner (`/api/agent/chat`, the Text tab and the CLI) makes the agent testable without audio keys, and it is what the evals drive.

Latency per turn is recorded: end of utterance delay, time to first LLM token, and time to first TTS byte from LiveKit's metrics on voice calls, and full turn time on text calls. Those land on `call_turns.latency_ms` and in eval p50/p95.

## Auth

- Access tokens are 15-minute HS256 JWTs held in memory only (Zustand), never in storage.
- Refresh tokens are 64 random bytes in an httpOnly cookie scoped to `/api/auth`. Only their SHA-256 is stored.
- Every refresh rotates the token. Presenting a revoked token revokes every session for that user, which stops a stolen token from being replayed.
- The web client runs a single in-flight refresh, so ten parallel 401s cause one refresh, not ten.
- Login takes the same time for unknown emails as for wrong passwords.

## Evals

A second model plays the caller with a persona and a goal, optionally through simulated ASR noise (word swaps such as "four b" to "four d", and dropped words). The agent side is the real system: real tools, real PMS, real database, optional PMS faults.

Pass and fail are decided by code reading the database: work orders by count, unit, priority and resident; escalations by severity; verification; leads; promises; whether money was mentioned before verification; whether a forbidden tool was used. An LLM judge would be easier to write and harder to trust.

Scenarios cover the cases that break naive agents: roommates on one phone, a past resident, a wrong unit heard, an impostor asking for a balance, "not an emergency" phrasing, a resident with a new phone, a promise too far out, voicemail, the wrong person answering, and PMS timeouts mid-write.

## Trade-offs

- **One API process serves both the app and the simulated PMS.** Simpler to run; the HTTP boundary and separate schema keep the separation real.
- **In-memory text sessions.** Fine for a demo console and evals; a production chat channel would persist session state.
- **No roles or multi-tenancy.** Every signed-in user sees the one demo workspace.
- **Rules are global.** Emergency keywords, calling hours and attempt limits would be per property in production.
