# Connecting a real phone number

Phone calling is optional. Without it, everything works in the browser through LiveKit WebRTC, and outbound rent calls are queued but not dialed. With it, residents can call a real number and the agent can dial residents.

The path is Twilio Elastic SIP Trunking into LiveKit SIP. The voice worker doesn't change: a phone caller is just another participant in a LiveKit room.

## 1. Buy a number and create a trunk in Twilio

1. Buy a voice-capable number in the Twilio console.
2. Go to Elastic SIP Trunking and create a trunk.
3. **Origination** (calls coming in): add an origination URI pointing at your LiveKit SIP endpoint, `sip:<your-project-sip-host>;transport=tcp`. The host is shown in LiveKit Cloud under Telephony.
4. **Termination** (calls going out): set a termination SIP URI such as `oakwood.pstn.twilio.com` and add a credential list with a username and password.
5. Attach the phone number to the trunk.

## 2. Configure LiveKit SIP

In LiveKit Cloud (or with the `lk` CLI):

**Inbound trunk.** Accept calls to your Twilio number.

```json
{
  "trunk": {
    "name": "Twilio inbound",
    "numbers": ["+15125550100"]
  }
}
```

**Dispatch rule.** Put each caller in their own room and dispatch the agent by name. Leave the job metadata empty: the worker treats a call without metadata as an inbound phone call and reads the caller's number from the `sip.phoneNumber` participant attribute.

```json
{
  "rule": { "dispatchRuleIndividual": { "roomPrefix": "call-" } },
  "roomConfig": { "agents": [{ "agentName": "oakwood-agent" }] }
}
```

**Outbound trunk.** Let the API dial out through Twilio.

```json
{
  "trunk": {
    "name": "Twilio outbound",
    "address": "oakwood.pstn.twilio.com",
    "numbers": ["+15125550100"],
    "authUsername": "<twilio credential username>",
    "authPassword": "<twilio credential password>"
  }
}
```

Copy the outbound trunk ID it returns.

## 3. Set the environment

In `apps/api/.env`:

```
LIVEKIT_SIP_OUTBOUND_TRUNK_ID=ST_xxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+15125550100
```

`agentName` in the dispatch rule must match `LIVEKIT_AGENT_NAME` (default `oakwood-agent`).

Restart the API and the worker. `GET /api/voice/status` now reports `phoneConfigured: true`, and **Run rent calls** dials every queued resident: the API creates a room with the call metadata, dispatches the agent, then adds the resident with `createSipParticipant`.

## Things to know

- Every outbound call still passes the same rules as the browser simulation: live balance re-check, opt-out list, 8 AM to 9 PM in the resident's time zone, at most 3 attempts.
- If the agent reaches voicemail it leaves a short message without any account details and ends the call.
- US calling rules (TCPA and state collection laws) apply to real rent reminder calls. Get legal review before dialing real residents.
