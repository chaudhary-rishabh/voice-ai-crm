import { type Carrier, type CarrierContext, NAME, secret } from './types.js';

const API = 'https://api.twilio.com/2010-04-01';
const TRUNKING = 'https://trunking.twilio.com/v1';

type Page<K extends string, T> = Record<K, T[]>;
type PhoneNumber = { sid: string; phone_number: string };
type Trunk = { sid: string; friendly_name: string; domain_name: string };
type Named = { sid: string; friendly_name: string };

export function twilio(accountSid: string, authToken: string) {
  const auth = `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`;
  const account = `${API}/Accounts/${accountSid}`;

  async function call<T>(method: 'GET' | 'POST' | 'DELETE', url: string, form?: Record<string, string>): Promise<T> {
    const res = await fetch(url, {
      method,
      headers: { Authorization: auth, ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
      body: form ? new URLSearchParams(form).toString() : undefined,
    });
    if (res.status === 204) return undefined as T;
    const body = (await res.json()) as T & { message?: string };
    if (!res.ok) throw new Error(`Twilio ${method} ${url} failed (${res.status}): ${body.message ?? JSON.stringify(body)}`);
    return body;
  }

  async function ensureNumber(ctx: CarrierContext) {
    if (ctx.phoneNumber) {
      const owned = await call<Page<'incoming_phone_numbers', PhoneNumber>>('GET', `${account}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(ctx.phoneNumber)}`);
      if (!owned.incoming_phone_numbers[0]) throw new Error(`${ctx.phoneNumber} is not a number on this Twilio account.`);
      return owned.incoming_phone_numbers[0];
    }
    const mine = await call<Page<'incoming_phone_numbers', PhoneNumber>>('GET', `${account}/IncomingPhoneNumbers.json?FriendlyName=${NAME}`);
    if (mine.incoming_phone_numbers[0]) return mine.incoming_phone_numbers[0];
    const available = await call<Page<'available_phone_numbers', { phone_number: string }>>(
      'GET',
      `${account}/AvailablePhoneNumbers/US/Local.json?AreaCode=${ctx.areaCode}&VoiceEnabled=true&PageSize=1`,
    );
    const pick = available.available_phone_numbers[0];
    if (!pick) throw new Error(`No voice numbers available in area code ${ctx.areaCode}. Set PHONE_AREA_CODE to another US area code.`);
    return call<PhoneNumber>('POST', `${account}/IncomingPhoneNumbers.json`, { PhoneNumber: pick.phone_number, FriendlyName: NAME });
  }

  async function ensureTrunk() {
    const trunks = await call<Page<'trunks', Trunk>>('GET', `${TRUNKING}/Trunks?PageSize=100`);
    const existing = trunks.trunks.find((t) => t.friendly_name === NAME);
    if (existing) return existing;
    return call<Trunk>('POST', `${TRUNKING}/Trunks`, { FriendlyName: NAME, DomainName: `${NAME}-${secret(3)}.pstn.twilio.com` });
  }

  async function ensureOrigination(trunk: Trunk, sipHost: string) {
    const sipUrl = `sip:${sipHost};transport=tcp`;
    const urls = await call<Page<'origination_urls', { sip_url: string }>>('GET', `${TRUNKING}/Trunks/${trunk.sid}/OriginationUrls`);
    if (urls.origination_urls.some((u) => u.sip_url === sipUrl)) return;
    await call('POST', `${TRUNKING}/Trunks/${trunk.sid}/OriginationUrls`, { FriendlyName: 'LiveKit', SipUrl: sipUrl, Priority: '1', Weight: '1', Enabled: 'true' });
  }

  async function resetCredentials(trunk: Trunk) {
    const lists = `${account}/SIP/CredentialLists`;
    const attached = await call<Page<'credential_lists', Named>>('GET', `${TRUNKING}/Trunks/${trunk.sid}/CredentialLists`);
    for (const list of attached.credential_lists.filter((l) => l.friendly_name === NAME)) {
      await call('DELETE', `${TRUNKING}/Trunks/${trunk.sid}/CredentialLists/${list.sid}`);
    }
    const all = await call<Page<'credential_lists', Named>>('GET', `${lists}.json`);
    for (const list of all.credential_lists.filter((l) => l.friendly_name === NAME)) await call('DELETE', `${lists}/${list.sid}.json`);

    const username = `${NAME}-livekit`;
    const password = `${secret(12)}Aa1`;
    const list = await call<{ sid: string }>('POST', `${lists}.json`, { FriendlyName: NAME });
    await call('POST', `${lists}/${list.sid}/Credentials.json`, { Username: username, Password: password });
    await call('POST', `${TRUNKING}/Trunks/${trunk.sid}/CredentialLists`, { CredentialListSid: list.sid });
    return { username, password };
  }

  async function attachNumber(trunk: Trunk, number: PhoneNumber) {
    const attached = await call<Page<'phone_numbers', { sid: string }>>('GET', `${TRUNKING}/Trunks/${trunk.sid}/PhoneNumbers`);
    if (attached.phone_numbers.some((n) => n.sid === number.sid)) return;
    await call('POST', `${TRUNKING}/Trunks/${trunk.sid}/PhoneNumbers`, { PhoneNumberSid: number.sid });
  }

  return {
    async provision(ctx: CarrierContext): Promise<Carrier> {
      const number = await ensureNumber(ctx);
      const trunk = await ensureTrunk();
      await ensureOrigination(trunk, ctx.sipHost);
      const credentials = await resetCredentials(trunk);
      await attachNumber(trunk, number);
      return { phoneNumber: number.phone_number, address: trunk.domain_name, ...credentials };
    },
  };
}
