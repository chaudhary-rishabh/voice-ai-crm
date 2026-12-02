import { SIPTransport } from '@livekit/protocol';
import { RoomAgentDispatch, RoomConfiguration, SipClient } from 'livekit-server-sdk';
import { env } from '../config/env.js';
import { telnyx } from './telephony/telnyx.js';
import { twilio } from './telephony/twilio.js';
import { type Carrier, NAME, required } from './telephony/types.js';

function carrier() {
  if (env.TELEPHONY_PROVIDER === 'twilio') {
    return twilio(required('TWILIO_ACCOUNT_SID', env.TWILIO_ACCOUNT_SID), required('TWILIO_AUTH_TOKEN', env.TWILIO_AUTH_TOKEN));
  }
  return telnyx(required('TELNYX_API_KEY', env.TELNYX_API_KEY));
}

async function configureLiveKit(line: Carrier) {
  const host = required('LIVEKIT_URL', env.LIVEKIT_URL).replace(/^ws(s?):\/\//, 'http$1://');
  const sip = new SipClient(host, required('LIVEKIT_API_KEY', env.LIVEKIT_API_KEY), required('LIVEKIT_API_SECRET', env.LIVEKIT_API_SECRET));

  for (const rule of await sip.listSipDispatchRule()) if (rule.name === NAME) await sip.deleteSipDispatchRule(rule.sipDispatchRuleId);
  for (const t of await sip.listSipInboundTrunk()) if (t.name === NAME) await sip.deleteSipTrunk(t.sipTrunkId);
  for (const t of await sip.listSipOutboundTrunk()) if (t.name === NAME) await sip.deleteSipTrunk(t.sipTrunkId);

  const inbound = await sip.createSipInboundTrunk(NAME, [line.phoneNumber], { krispEnabled: true });
  await sip.createSipDispatchRule(
    { type: 'individual', roomPrefix: 'call-' },
    {
      name: NAME,
      trunkIds: [inbound.sipTrunkId],
      roomConfig: new RoomConfiguration({ agents: [new RoomAgentDispatch({ agentName: env.LIVEKIT_AGENT_NAME })] }),
    },
  );
  const outbound = await sip.createSipOutboundTrunk(NAME, line.address, [line.phoneNumber], {
    transport: SIPTransport.SIP_TRANSPORT_AUTO,
    authUsername: line.username,
    authPassword: line.password,
    headers: line.headers,
  });
  return outbound.sipTrunkId;
}

async function main() {
  const sipHost = required('LIVEKIT_SIP_URI', env.LIVEKIT_SIP_URI).replace(/^sip:/, '').replace(/;.*$/, '');
  console.log(`Setting up ${env.TELEPHONY_PROVIDER} for ${sipHost}`);
  const line = await carrier().provision({ sipHost, phoneNumber: env.PHONE_NUMBER, areaCode: env.PHONE_AREA_CODE });
  console.log(`Phone number: ${line.phoneNumber}`);
  const outboundTrunkId = await configureLiveKit(line);
  console.log('\nAdd these to apps/api/.env, then run deploy/deploy.sh:\n');
  console.log(`PHONE_NUMBER=${line.phoneNumber}`);
  console.log(`LIVEKIT_SIP_OUTBOUND_TRUNK_ID=${outboundTrunkId}`);
}

main().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
