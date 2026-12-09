import { join } from 'node:path';

import { ClientConfigClient } from '@moonshot-ai/duck-code-product/client-configs/node';

import { getCacheDir } from '#/utils/paths';
import { currentKimiRegion } from '#/utils/region';

export const CLIENT_CONFIGS_BASE_URL_ENV = 'DUCK_CODE_CLIENT_CONFIGS_BASE_URL';

export const clientConfigs = new ClientConfigClient({
  region: currentKimiRegion,
  baseUrlOverride: () =>
    process.env[CLIENT_CONFIGS_BASE_URL_ENV] ?? process.env['DUCK_CODE_BASE_URL'],
  cacheDir: () => join(getCacheDir(), 'client-configs'),
});
