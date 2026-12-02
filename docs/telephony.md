# Real phone calls

Phone calling is optional. Without it, everything works in the browser through LiveKit WebRTC, and rent calls are queued but not dialed. With it, residents can ring a real number and the agent can dial residents, both ways through the same voice worker, voice and rules as the browser.

The path is a Twilio Elastic SIP trunk into LiveKit SIP. A phone caller is just another participant in a LiveKit room.

```
Inbound   phone ─▶ Twilio number ─▶ SIP trunk (origination) ─▶ LiveKit SIP ─▶ room "call-…" ─▶ agent
Outbound  API createSipParticipant ─▶ LiveKit outbound trunk ─▶ Twilio termination ─▶ resident's phone
```

## What you need

| Variable | Where to find it |
| --- | --- |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio console, Account info on the home page. |
| `LIVEKIT_SIP_URI` | LiveKit Cloud, Settings, Project, SIP URI. Looks like `sip:abc123xyz.sip.livekit.cloud`. |
| `TWILIO_AREA_CODE` | Optional. US area code for the number the script buys. Default `512` (Austin). |
| `TWILIO_PHONE_NUMBER` | Optional before setup. Set it to use a number you already own instead of buying one. |

A Twilio trial account can only call numbers you've verified in the console, and plays a short trial notice at the start of every call. Upgrade the account for natural-sounding calls to anyone.

## Run the setup

Put the variables above in `apps/api/.env`, then:

```
pnpm --filter api telephony:setup
```

On the server, run it inside the API container:

```
docker compose -f docker-compose.prod.yml exec api node dist/scripts/telephony-setup.js
```

The script is safe to run again. It:

1. Uses `TWILIO_PHONE_NUMBER`, reuses a number it bought before, or buys a voice number in `TWILIO_AREA_CODE`.
2. Creates or reuses an Elastic SIP trunk named `crm-ai` with a `*.pstn.twilio.com` termination domain.
3. Points the trunk's origination at `LIVEKIT_SIP_URI` over TCP, so incoming calls reach LiveKit.
4. Replaces the trunk's credential list with a fresh username and password.
5. Attaches the number to the trunk.
6. In LiveKit, replaces any `crm-ai` trunks and dispatch rule with an inbound trunk (Krisp noise cancellation on), a dispatch rule that puts each caller in their own `call-` room with the agent named `LIVEKIT_AGENT_NAME`, and an outbound trunk using those credentials.

It prints two lines. Add them to `apps/api/.env` and redeploy:

```
TWILIO_PHONE_NUMBER=+15125550123
LIVEKIT_SIP_OUTBOUND_TRUNK_ID=ST_xxxxxxxxxxxx
```

`GET /api/voice/status` now reports `phoneConfigured: true` and the number.

## Trying it

- **Inbound.** Ring the number. Callers are matched to residents by their number. To be recognised as one, open Residents, edit a resident's phone and put your own number on them. An unknown number is treated as a prospect.
- **Outbound.** Live agent, Phone tab. Pick a resident and a reason: **Check in** or **Rent reminder** (only for residents who owe). The agent dials the resident's number. If it's outside 8 AM to 9 PM in the resident's time zone, the API refuses and the page offers **Call anyway, I'm testing**.
- **Rent calls page.** **Run rent calls** dials every queued resident within calling hours.

Calls show up under Calls with the transcript and tool calls, the same as browser calls.

## Calling numbers outside the US

Twilio blocks international destinations until you allow them. In the Twilio console open Elastic SIP Trunking, Settings, Geo permissions, and tick each country you'll dial, for example India for `+91` numbers.

## Cost

Roughly, on Twilio pay-as-you-go: a US local number is about $1.15 a month, and US minutes are around a cent each. International minutes vary by country. LiveKit Cloud bills SIP minutes and agent minutes on top. Telnyx is a cheaper drop-in for the trunk if volume grows.

## Things to know

- Outbound calls pass the same rules as the browser: live balance re-check for rent calls, the opt-out list, calling hours in the resident's time zone, at most 3 attempts per balance.
- The worker waits up to 45 seconds for an answer. An unanswered call is logged as `no_answer` and the room is closed.
- If the agent reaches voicemail it leaves a short message without account details and hangs up.
- US calling rules (TCPA and state collection laws) apply to real rent reminder calls. Get legal review before dialing real residents.
