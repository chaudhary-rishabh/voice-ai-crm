import crypto from 'node:crypto';
import { SIPTransport } from '@livekit/protocol';
import { RoomAgentDispatch, RoomConfiguration, SipClient } from 'livekit-server-sdk';
import { env } from '../config/env.js';

const NAME = 'crm-ai';
const TWILIO_API = 'https://api.twilio.com/2010-04-01';
const TRUNKING_API = 'https://trunking.twilio.com/v1';

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Set ${name} in apps/api/.env before running telephony setup.`);
  return value;
}

const accountSid = required('TWILIO_ACCOUNT_SID', env.TWILIO_ACCOUNT_SID);
const authToken = required('TWILIO_AUTH_TOKEN', env.TWILIO_AUTH_TOKEN);
const sipHost = required('LIVEKIT_SIP_URI', env.LIVEKIT_SIP_URI).replace(/^sip:/, '').replace(/;.*$/, '');
const livekitUrl = required('LIVEKIT_URL', env.LIVEKIT_URL).replace(/^ws(s?):\/\//, 'http$1://');
const auth = `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`;

type Page<K extends string, T> = Record<K, T[]>;

async function twilio<T>(method: 'GET' | 'POST' | 'DELETE', url: string, form?: Record<string, string>): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { Authorization: auth, ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: form ? new URLSearchParams(form).toString() : undefined,
  });
  if (res.status === 204) return undefined as T;
  const body = (await res.json()) as T & { message?: string; code?: number };
  if (!res.ok) throw new Error(`Twilio ${method} ${url} failed (${res.status}): ${body.message ?? JSON.stringify(body)}`);
  return body;
}

type PhoneNumber = { sid: string; phone_number: string };

async function ensureNumber(): Promise<PhoneNumber> {
  const base = `${TWILIO_API}/Accounts/${accountSid}`;
  if (env.TWILIO_PHONE_NUMBER) {
    const owned = await twilio<Page<'incoming_phone_numbers', PhoneNumber>>('GET', `${base}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(env.TWILIO_PHONE_NUMBER)}`);
    const match = owned.incoming_phone_numbers[0];
    if (!match) throw new Error(`${env.TWILIO_PHONE_NUMBER} is not a number on this Twilio account.`);
    return match;
  }
  const mine = await twilio<Page<'incoming_phone_numbers', PhoneNumber>>('GET', `${base}/IncomingPhoneNumbers.json?FriendlyName=${NAME}`);
  if (mine.incoming_phone_numbers[0]) return mine.incoming_phone_numbers[0];
  const available = await twilio<Page<'available_phone_numbers', { phone_number: string }>>(
    'GET',
    `${base}/AvailablePhoneNumbers/US/Local.json?AreaCode=${env.TWILIO_AREA_CODE}&VoiceEnabled=true&PageSize=1`,
  );
  const pick = available.available_phone_numbers[0];
  if (!pick) throw new Error(`No voice numbers available in area code ${env.TWILIO_AREA_CODE}. Set TWILIO_AREA_CODE to another US area code.`);
  return twilio<PhoneNumber>('POST', `${base}/IncomingPhoneNumbers.json`, { PhoneNumber: pick.phone_number, FriendlyName: NAME });
}

type Trunk = { sid: string; friendly_name: string; domain_name: string };

async function ensureTrunk(): Promise<Trunk> {
  const trunks = await twilio<Page<'trunks', Trunk>>('GET', `${TRUNKING_API}/Trunks?PageSize=100`);
  const existing = trunks.trunks.find((t) => t.friendly_name === NAME);
  if (existing) return existing;
  const domain = `${NAME}-${crypto.randomBytes(3).toString('hex')}.pstn.twilio.com`;
  return twilio<Trunk>('POST', `${TRUNKING_API}/Trunks`, { FriendlyName: NAME, DomainName: domain });
}

async function ensureOrigination(trunk: Trunk) {
  const sipUrl = `sip:${sipHost};transport=tcp`;
  const urls = await twilio<Page<'origination_urls', { sip_url: string }>>('GET', `${TRUNKING_API}/Trunks/${trunk.sid}/OriginationUrls`);
  if (urls.origination_urls.some((u) => u.sip_url === sipUrl)) return;
  await twilio('POST', `${TRUNKING_API}/Trunks/${trunk.sid}/OriginationUrls`, { FriendlyName: 'LiveKit', SipUrl: sipUrl, Priority: '1', Weight: '1', Enabled: 'true' });
}

async function resetCredentials(trunk: Trunk) {
  const base = `${TWILIO_API}/Accounts/${accountSid}/SIP/CredentialLists`;
  const attached = await twilio<Page<'credential_lists', { sid: string; friendly_name: string }>>('GET', `${TRUNKING_API}/Trunks/${trunk.sid}/CredentialLists`);
  for (const list of attached.credential_lists.filter((l) => l.friendly_name === NAME)) {
    await twilio('DELETE', `${TRUNKING_API}/Trunks/${trunk.sid}/CredentialLists/${list.sid}`);
  }
  const lists = await twilio<Page<'credential_lists', { sid: string; friendly_name: string }>>('GET', `${base}.json`);
  for (const list of lists.credential_lists.filter((l) => l.friendly_name === NAME)) await twilio('DELETE', `${base}/${list.sid}.json`);

  const username = `${NAME}-livekit`;
  const password = `${crypto.randomBytes(18).toString('base64url')}Aa1`;
  const list = await twilio<{ sid: string }>('POST', `${base}.json`, { FriendlyName: NAME });
  await twilio('POST', `${base}/${list.sid}/Credentials.json`, { Username: username, Password: password });
  await twilio('POST', `${TRUNKING_API}/Trunks/${trunk.sid}/CredentialLists`, { CredentialListSid: list.sid });
  return { username, password };
}

async function attachNumber(trunk: Trunk, number: PhoneNumber) {
  const attached = await twilio<Page<'phone_numbers', { sid: string }>>('GET', `${TRUNKING_API}/Trunks/${trunk.sid}/PhoneNumbers`);
  if (attached.phone_numbers.some((n) => n.sid === number.sid)) return;
  await twilio('POST', `${TRUNKING_API}/Trunks/${trunk.sid}/PhoneNumbers`, { PhoneNumberSid: number.sid });
}

async function configureLiveKit(trunk: Trunk, number: string, credentials: { username: string; password: string }) {
  const sip = new SipClient(livekitUrl, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET);
  for (const rule of await sip.listSipDispatchRule()) if (rule.name === NAME) await sip.deleteSipDispatchRule(rule.sipDispatchRuleId);
  for (const t of await sip.listSipInboundTrunk()) if (t.name === NAME) await sip.deleteSipTrunk(t.sipTrunkId);
  for (const t of await sip.listSipOutboundTrunk()) if (t.name === NAME) await sip.deleteSipTrunk(t.sipTrunkId);

  const inbound = await sip.createSipInboundTrunk(NAME, [number], { krispEnabled: true });
  await sip.createSipDispatchRule(
    { type: 'individual', roomPrefix: 'call-' },
    {
      name: NAME,
      trunkIds: [inbound.sipTrunkId],
      roomConfig: new RoomConfiguration({ agents: [new RoomAgentDispatch({ agentName: env.LIVEKIT_AGENT_NAME })] }),
    },
  );
  const outbound = await sip.createSipOutboundTrunk(NAME, trunk.domain_name, [number], {
    transport: SIPTransport.SIP_TRANSPORT_AUTO,
    authUsername: credentials.username,
    authPassword: credentials.password,
  });
  return outbound.sipTrunkId;
}

async function main() {
  const number = await ensureNumber();
  console.log(`Phone number: ${number.phone_number}`);
  const trunk = await ensureTrunk();
  console.log(`Twilio trunk: ${trunk.domain_name}`);
  await ensureOrigination(trunk);
  const credentials = await resetCredentials(trunk);
  await attachNumber(trunk, number);
  const outboundTrunkId = await configureLiveKit(trunk, number.phone_number, credentials);
  console.log('\nAdd these to apps/api/.env, then run deploy/deploy.sh:\n');
  console.log(`TWILIO_PHONE_NUMBER=${number.phone_number}`);
  console.log(`LIVEKIT_SIP_OUTBOUND_TRUNK_ID=${outboundTrunkId}`);
}

main().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
