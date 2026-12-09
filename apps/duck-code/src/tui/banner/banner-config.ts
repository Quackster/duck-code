import { join } from 'node:path';

import { ClientConfigClient, RESOURCE_CONFIGS_PATH, type ClientConfigFetchOptions } from '@moonshot-ai/duck-code-product/client-configs/node';
import { z } from 'zod';

import { getCacheDir } from '#/utils/paths';
import { currentKimiRegion } from '#/utils/region';

const CONFIG_NAME = 'client_banner';

export const ANNOUNCEMENTS_BASE_URL_ENV = 'DUCK_CODE_ANNOUNCEMENTS_BASE_URL';

const bannerConfigSchema = z.looseObject({});

export type BannerConfig = z.infer<typeof bannerConfigSchema>;
export type BannerConfigFetchOptions = ClientConfigFetchOptions;

export function announcementsBaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const primary = env[ANNOUNCEMENTS_BASE_URL_ENV]?.trim();
  if (primary !== undefined && primary.length > 0) return primary.replace(/\/+$/, '');
  const fallback = env['DUCK_CODE_CLIENT_CONFIGS_BASE_URL']?.trim();
  if (fallback === undefined || fallback.length === 0) return undefined;
  return fallback.replace(/\/+$/, '');
}

export function hasAnnouncementSource(env: NodeJS.ProcessEnv = process.env): boolean {
  return announcementsBaseUrl(env) !== undefined;
}

const announcementsClient = new ClientConfigClient({
  region: currentKimiRegion,
  baseUrlOverride: () => announcementsBaseUrl(),
  cacheDir: () => join(getCacheDir(), 'announcements'),
});

export async function getBannerConfig(
  options: BannerConfigFetchOptions = {},
): Promise<BannerConfig | undefined> {
  if (announcementsBaseUrl() === undefined) return undefined;
  return announcementsClient.get(CONFIG_NAME, bannerConfigSchema, {
    ...options,
    path: RESOURCE_CONFIGS_PATH,
  });
}
