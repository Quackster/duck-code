import type { OAuthFlowConfig } from './types';

export const DEFAULT_DUCK_CODE_OAUTH_HOST = 'https://auth.kimi.com';

function envOverride(key: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[key];
}

export const DUCK_CODE_FLOW_CONFIG: OAuthFlowConfig = {
  name: 'duck-code',
  oauthHost:
    envOverride('DUCK_CODE_OAUTH_HOST') ??
    envOverride('KIMI_OAUTH_HOST') ??
    DEFAULT_DUCK_CODE_OAUTH_HOST,
  clientId: '17e5f671-d194-4dfb-9706-5516cb48c098',
};
