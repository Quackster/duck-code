import { createKimiUserAgent, type KimiHostIdentity } from '@moonshot-ai/duck-code-oauth';

import { CLI_MSH_PLATFORM, CLI_USER_AGENT_PRODUCT } from '#/constant/app';

import { getVersion } from './version';

export function createDuckCodeHostIdentity(version = getVersion()): KimiHostIdentity {
  return {
    productName: CLI_USER_AGENT_PRODUCT,
    version,
    platform: CLI_MSH_PLATFORM,
  };
}

export function createDuckCodeUserAgent(version = getVersion()): string {
  return createKimiUserAgent(createDuckCodeHostIdentity(version));
}
