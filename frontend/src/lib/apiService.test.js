import { it, expect, vi, afterEach } from 'vitest';
import { createApiService } from './apiService';
afterEach(() => vi.unstubAllGlobals());
it('does not turn an unknown or contradictory decision into an allowed result', async () => {
  for (const body of [{status: 'ALLOWED', policy_decision: {decision: 'DENY'}}, {decision:'UNRECOGNIZED'}, null]) {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok:true, json:async () => body}));
    await expect(createApiService('/api').execute({prompt:'test'})).rejects.toThrow();
  }
});
