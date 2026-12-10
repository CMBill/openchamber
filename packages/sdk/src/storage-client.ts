import type { JsonValue } from './contract.ts';
import { HostRequestError } from './host-errors.ts';
import type { GuestStorageOptions, GuestStorageRequest, GuestStorageResult } from './workspace.ts';

export const deviceStorageScope = (options: GuestStorageOptions | undefined): 'device' | undefined => {
  if (options === undefined) return undefined;
  if (Object(options) !== options || Array.isArray(options)
    || (options.scope !== undefined && options.scope !== 'instance' && options.scope !== 'device')) {
    throw new HostRequestError('HOST_REJECTED', 'Storage scope must be "instance" or "device".');
  }
  return options.scope === 'device' ? 'device' : undefined;
};

export const guestStorageClient = (
  call: (payload: GuestStorageRequest) => Promise<GuestStorageResult>,
) => ({
  get: async (key: string, options?: GuestStorageOptions) => {
    const scope = deviceStorageScope(options);
    const payload: GuestStorageRequest = { op: 'get', key };
    if (scope) payload.scope = scope;
    const result = await call(payload);
    return result.op === 'get' && result.found ? result.value : undefined;
  },
  set: async (key: string, value: JsonValue, options?: GuestStorageOptions) => {
    const scope = deviceStorageScope(options);
    const payload: GuestStorageRequest = { op: 'set', key, value };
    if (scope) payload.scope = scope;
    await call(payload);
  },
  delete: async (key: string, options?: GuestStorageOptions) => {
    const scope = deviceStorageScope(options);
    const payload: GuestStorageRequest = { op: 'delete', key };
    if (scope) payload.scope = scope;
    await call(payload);
  },
  keys: async (options?: GuestStorageOptions) => {
    const scope = deviceStorageScope(options);
    const payload: GuestStorageRequest = { op: 'keys' };
    if (scope) payload.scope = scope;
    const result = await call(payload);
    if (result.op !== 'keys') throw new HostRequestError('HOST_REJECTED', 'Expected storage keys.');
    return result.keys;
  },
});
