import crypto from 'node:crypto';
import { AccessToken, AgentDispatchClient, RoomServiceClient, SipClient } from 'livekit-server-sdk';
import { env, phoneConfigured, voiceConfigured } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';

export type CallMetadata = {
  direction: 'inbound' | 'outbound';
  purpose?: 'rent' | 'callback';
  mode: 'browser' | 'phone';
  callerPhone?: string | null;
  residentId?: number | null;
  jobId?: number | null;
  phone?: string | null;
};

function requireVoice() {
  if (!voiceConfigured) throw new AppError(503, 'VOICE_NOT_CONFIGURED', 'Set LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET to use voice.');
  const host = env.LIVEKIT_URL!.replace(/^ws(s?):\/\//, 'http$1://');
  return {
    host,
    rooms: new RoomServiceClient(host, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET),
    dispatch: new AgentDispatchClient(host, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET),
  };
}

async function createRoomWithAgent(meta: CallMetadata) {
  const { rooms, dispatch } = requireVoice();
  const roomName = `call-${crypto.randomUUID()}`;
  const metadata = JSON.stringify(meta);
  await rooms.createRoom({ name: roomName, metadata, emptyTimeout: 60, departureTimeout: 10 });
  await dispatch.createDispatch(roomName, env.LIVEKIT_AGENT_NAME, { metadata });
  return roomName;
}

export async function createBrowserCall(user: { id: string; name: string }, meta: Omit<CallMetadata, 'mode'>) {
  const roomName = await createRoomWithAgent({ ...meta, mode: 'browser' });
  const at = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, { identity: `staff-${user.id}-${Date.now()}`, name: user.name, ttl: '15m' });
  at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true, canPublishData: true });
  return { serverUrl: env.LIVEKIT_URL!, roomName, token: await at.toJwt() };
}

export async function dialOutbound(input: { residentId: number; phone: string; purpose: 'rent' | 'callback'; jobId?: number | null }) {
  if (!phoneConfigured) throw new AppError(503, 'PHONE_NOT_CONFIGURED', 'Phone calling is not set up. See docs/telephony.md.');
  const { host } = requireVoice();
  const roomName = await createRoomWithAgent({
    direction: 'outbound',
    purpose: input.purpose,
    mode: 'phone',
    residentId: input.residentId,
    jobId: input.jobId ?? null,
    phone: input.phone,
  });
  const sip = new SipClient(host, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET);
  await sip.createSipParticipant(env.LIVEKIT_SIP_OUTBOUND_TRUNK_ID!, input.phone, roomName, {
    participantIdentity: `phone-${input.residentId}-${Date.now()}`,
    participantName: 'Resident',
    fromNumber: env.TWILIO_PHONE_NUMBER,
    ringingTimeout: 30,
    maxCallDuration: 900,
    krispEnabled: true,
  });
  return roomName;
}
