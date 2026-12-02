# Real phone calls

Phone calling is optional. Without it, everything works in the browser through LiveKit WebRTC, and rent calls are queued but not dialed. With it, residents can ring a real number and the agent can dial residents, both ways through the same voice worker, voice and rules as the browser.

The path is a SIP trunk into LiveKit SIP. A phone caller is just another participant in a LiveKit room. Telnyx is the default carrier because it's about half Twilio's per-minute price; Twilio is supported too.

```
Inbound   phone ─▶ carrier number ─▶ SIP trunk ─▶ LiveKit SIP ─▶ room "call-…" ─▶ agent
Outbound  API createSipParticipant ─▶ LiveKit outbound trunk ─▶ carrier ─▶ resident's phone
```

## What you need

| Variable | Where to find it |
| --- | --- |
| `TELNYX_API_KEY` | Telnyx portal, Account settings, Keys & credentials, API keys. Create a v2 key. |
| `LIVEKIT_SIP_URI` | LiveKit Cloud, Settings, Project, SIP URI. Looks like `sip:abc123xyz.sip.livekit.cloud`. |
| `PHONE_AREA_CODE` | Optional. US area code for the number the script buys. Default `512` (Austin). |
| `PHONE_NUMBER` | Optional before setup. Set it to use a number you already own instead of buying one. |

To use Twilio instead, set `TELEPHONY_PROVIDER=twilio` with `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` in place of `TELNYX_API_KEY`.

A Telnyx trial account can only call and receive calls from your own verified number, caps calls at 10 minutes, and plays a short notice before machine-generated speech. Add funds to upgrade the account for natural-sounding calls to anyone.

## Run the setup

Put the variables above in `apps/api/.env`, then:

```
pnpm --filter api telephony:setup
```

On the server, run it inside the API container:

```
docker compose -f docker-compose.prod.yml exec api node dist/scripts/telephony-setup.js
```

The script is safe to run again. With Telnyx it:

1. Creates or updates an outbound voice profile named `crm-ai` for conversational traffic, allowed to dial the US, Canada and India.
2. Creates or updates an FQDN connection named `crm-ai` pointing at `LIVEKIT_SIP_URI` over TCP, with fresh outbound credentials and numbers in `+E.164` format.
3. Uses `PHONE_NUMBER`, reuses the number already on the connection, or orders a voice number in `PHONE_AREA_CODE`, and assigns it to the connection.

With Twilio it creates an Elastic SIP trunk named `crm-ai` with origination to LiveKit, a credential list and the number.

Then, for either carrier, it replaces any `crm-ai` trunks and dispatch rule in LiveKit with an inbound trunk (Krisp noise cancellation on), a dispatch rule that puts each caller in their own `call-` room with the agent named `LIVEKIT_AGENT_NAME`, and an outbound trunk using the carrier credentials.

It prints two lines. Add them to `apps/api/.env` and redeploy:

```
PHONE_NUMBER=+15125550123
LIVEKIT_SIP_OUTBOUND_TRUNK_ID=ST_xxxxxxxxxxxx
```

`GET /api/voice/status` now reports `phoneConfigured: true` and the number.

## Trying it

- **Inbound.** Ring the number. Callers are matched to residents by their number. To be recognised as one, open Residents, edit a resident's phone and put your own number on them. An unknown number is treated as a prospect.
- **Outbound.** Live agent, Phone tab. Pick a resident and a reason: **Check in** or **Rent reminder** (only for residents who owe). The agent dials the resident's number. If it's outside 8 AM to 9 PM in the resident's time zone, the API refuses and the page offers **Call anyway, I'm testing**.
- **Rent calls page.** **Run rent calls** dials every queued resident within calling hours.

Calls show up under Calls with the transcript and tool calls, the same as browser calls.

## Cost

Published pay-as-you-go list prices for US calls:

| | Number | Outbound | Inbound |
| --- | --- | --- | --- |
| Telnyx | $1.00 / month | $0.005 / min | $0.0032 / min |
| Twilio | $1.15 / month | about $0.01 / min | $0.0034 / min |

International minutes, including India, are priced per destination. LiveKit Cloud bills SIP and agent minutes on top.

LiveKit also includes one free US number with 50 free inbound minutes on its free plan, but it only takes incoming calls for now, so it can't be used for rent calls.

## Things to know

- Outbound calls pass the same rules as the browser: live balance re-check for rent calls, the opt-out list, calling hours in the resident's time zone, at most 3 attempts per balance.
- The worker waits up to 45 seconds for an answer. An unanswered call is logged as `no_answer` and the room is closed.
- If the agent reaches voicemail it leaves a short message without account details and hangs up.
- US calling rules (TCPA and state collection laws) apply to real rent reminder calls. Get legal review before dialing real residents.
