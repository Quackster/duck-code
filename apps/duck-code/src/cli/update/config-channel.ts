import { createKimiHarness, resolveKimiHome } from '@moonshot-ai/duck-code-sdk';

import { createDuckCodeHostIdentity } from '#/cli/host-identity';

import type { UpdateChannel } from './types';

export async function loadConfiguredUpdateChannel(version: string): Promise<UpdateChannel | null | undefined> {
  const harness = createKimiHarness({
    homeDir: resolveKimiHome(),
    identity: createDuckCodeHostIdentity(version),
  });
  try {
    const config = await harness.getConfig();
    return config.updateChannel;
  } catch {
    return null;
  } finally {
    await harness.close().catch(() => {});
  }
}
