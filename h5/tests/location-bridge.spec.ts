import { test, expect } from '@playwright/test';
import { bridgeCall, guardBusinessRequest } from '../src/services/bridge';
import qa from './fixtures/platform.json' with { type: 'json' };

async function setup(pending: string, malformed = false) {
  let dispatched = false;
  const cancelled: any[] = [];
  (globalThis as any).window = { webkit: { messageHandlers: { wemua: {
    postMessage: (request: any) => {
      if (request.method === 'location.cancel') cancelled.push(request.params);
      if (request.method === pending) {
        dispatched = true;
        return malformed ? Promise.resolve({ id: 'wrong', ok: true, data: {} }) : new Promise(() => {});
      }
      return Promise.resolve({ id: request.id, ok: true, data: {} });
    },
  } } } };
  await bridgeCall('storage.read', {}, null);
  return { dispatched: () => dispatched, cancelled };
}

test('aborting a dispatched location read does not mark business commits uncertain', async () => {
  const state = await setup('location.request'), abort = new AbortController();
  const ids = { contextID: qa.locationPlatform.contextID, operationID: qa.locationPlatform.operationID };
  const pending = bridgeCall('location.request', { action: 'current', ...ids }, null, abort.signal);
  await Promise.resolve(); expect(state.dispatched()).toBe(true); abort.abort();
  await expect(pending).rejects.toThrow('Aborted');
  expect(state.cancelled).toEqual([ids]);
  expect(() => guardBusinessRequest('room.text.send')).not.toThrow();
  await bridgeCall('location.cancel', {}, null);
  await bridgeCall('storage.commit', {}, null);
});

test('location timeout is retryable and does not lock unrelated business', async () => {
  await setup('location.request');
  const original = globalThis.setTimeout;
  globalThis.setTimeout = ((callback: any, duration: number, ...args: any[]) =>
    original(callback, duration === 35000 ? 2 : duration, ...args)) as any;
  try {
    const error = await bridgeCall('location.request', { action: 'map' }, null).catch(e => e);
    expect(error.key).toBe('location.timeout'); expect(error.uncertain).toBe(false);
    expect(() => guardBusinessRequest('moment.like')).not.toThrow();
    await bridgeCall('storage.commit', {}, null);
  } finally { globalThis.setTimeout = original; }
});

test('malformed ephemeral reply is rejected without accepting data or poisoning writes', async () => {
  await setup('location.request', true);
  const error = await bridgeCall('location.request', { action: 'map' }, null).catch(e => e);
  expect(error.key).toBe('h5.invalidResponse'); expect(error.uncertain).toBe(false);
  expect(() => guardBusinessRequest('weather.save')).not.toThrow();
});
