import type { AddressInfo } from 'node:net';
import { createApp } from '../app.js';

export async function startEmbeddedServer() {
  const server = createApp().listen(0);
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const { port } = server.address() as AddressInfo;
  return { pmsBaseUrl: `http://127.0.0.1:${port}/pms-sim/v1`, close: () => new Promise<void>((r) => server.close(() => r())) };
}
