import { type Carrier, type CarrierContext, NAME, secret } from './types.js';

const API = 'https://api.telnyx.com/v2';
const DESTINATIONS = ['US', 'CA', 'IN'];

type Envelope<T> = { data: T; errors?: { title?: string; detail?: string }[] };
type Connection = { id: string; connection_name: string };
type Fqdn = { id: string; fqdn: string };
type Profile = { id: string; name: string };
type OwnedNumber = { id: string; phone_number: string; status: string; connection_id: string | null };

export function telnyx(apiKey: string) {
  async function call<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => ({}))) as Envelope<T>;
    if (!res.ok) {
      const reason = json.errors?.map((e) => e.detail ?? e.title).join('; ') || res.statusText;
      throw new Error(`Telnyx ${method} ${path} failed (${res.status}): ${reason}`);
    }
    return json.data;
  }

  const query = (params: Record<string, string>) => `?${new URLSearchParams(params).toString()}`;

  async function saveProfile(existing: Profile | undefined, destinations: string[]) {
    const body = { name: NAME, traffic_type: 'conversational', service_plan: 'global', whitelisted_destinations: destinations };
    if (existing) return call<Profile>('PATCH', `/outbound_voice_profiles/${existing.id}`, body);
    return call<Profile>('POST', '/outbound_voice_profiles', body);
  }

  async function ensureProfile() {
    const profiles = await call<Profile[]>('GET', `/outbound_voice_profiles${query({ 'filter[name][contains]': NAME })}`);
    const existing = profiles.find((p) => p.name === NAME);
    try {
      return await saveProfile(existing, DESTINATIONS);
    } catch (err) {
      if (!(err instanceof Error) || !err.message.includes('upgrade')) throw err;
      console.warn('This Telnyx account must be upgraded before it can call India. Allowing the US and Canada only; run the setup again after upgrading.');
      return saveProfile(existing, ['US', 'CA']);
    }
  }

  async function ensureConnection(profileId: string, username: string, password: string) {
    const connections = await call<Connection[]>('GET', `/fqdn_connections${query({ 'filter[connection_name][contains]': NAME })}`);
    const body = {
      active: true,
      connection_name: NAME,
      anchorsite_override: 'Latency',
      transport_protocol: 'TCP',
      user_name: username,
      password,
      inbound: { ani_number_format: '+E.164', dnis_number_format: '+e164' },
      outbound: { outbound_voice_profile_id: profileId },
    };
    const existing = connections.find((c) => c.connection_name === NAME);
    if (existing) return call<Connection>('PATCH', `/fqdn_connections/${existing.id}`, body);
    return call<Connection>('POST', '/fqdn_connections', body);
  }

  async function ensureFqdn(connectionId: string, sipHost: string) {
    const records = await call<Fqdn[]>('GET', `/fqdns${query({ 'filter[connection_id]': connectionId })}`);
    if (records.some((r) => r.fqdn === sipHost)) return;
    await call('POST', '/fqdns', { connection_id: connectionId, fqdn: sipHost, port: 5060, dns_record_type: 'a' });
  }

  async function findNumber(filter: Record<string, string>) {
    const numbers = await call<OwnedNumber[]>('GET', `/phone_numbers${query(filter)}`);
    return numbers[0];
  }

  async function waitUntilActive(phoneNumber: string) {
    for (let i = 0; i < 30; i++) {
      const number = await findNumber({ 'filter[phone_number]': phoneNumber });
      if (number?.status === 'active') return number;
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error(`${phoneNumber} was ordered but isn't active yet. Run the setup again in a minute.`);
  }

  async function ensureNumber(connectionId: string, ctx: CarrierContext) {
    if (ctx.phoneNumber) {
      const owned = await findNumber({ 'filter[phone_number]': ctx.phoneNumber });
      if (!owned) throw new Error(`${ctx.phoneNumber} is not a number on this Telnyx account.`);
      return owned;
    }
    const assigned = await findNumber({ 'filter[connection_id]': connectionId });
    if (assigned) return assigned;
    const available = await call<{ phone_number: string }[]>(
      'GET',
      `/available_phone_numbers${query({
        'filter[country_code]': 'US',
        'filter[national_destination_code]': ctx.areaCode,
        'filter[features][]': 'voice',
        'filter[limit]': '1',
      })}`,
    );
    const pick = available[0];
    if (!pick) throw new Error(`No voice numbers available in area code ${ctx.areaCode}. Set PHONE_AREA_CODE to another US area code.`);
    await call('POST', '/number_orders', { phone_numbers: [{ phone_number: pick.phone_number }], connection_id: connectionId });
    return waitUntilActive(pick.phone_number);
  }

  return {
    async provision(ctx: CarrierContext): Promise<Carrier> {
      const username = `crmai${secret(6)}`;
      const password = secret(16);
      const profile = await ensureProfile();
      const connection = await ensureConnection(profile.id, username, password);
      await ensureFqdn(connection.id, ctx.sipHost);
      const number = await ensureNumber(connection.id, ctx);
      if (number.connection_id !== connection.id) await call('PATCH', `/phone_numbers/${number.id}`, { connection_id: connection.id });
      return { phoneNumber: number.phone_number, address: 'sip.telnyx.com', username, password, headers: { 'X-Telnyx-Username': username } };
    },
  };
}
