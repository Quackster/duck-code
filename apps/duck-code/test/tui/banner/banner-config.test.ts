import { createKimiServices } from '@moonshot-ai/testkit/services';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ANNOUNCEMENTS_BASE_URL_ENV,
  announcementsBaseUrl,
  getBannerConfig,
} from '#/tui/banner/banner-config';

describe('announcementsBaseUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns undefined when the announcements domain is not configured', () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, '');
    expect(announcementsBaseUrl()).toBeUndefined();
  });

  it('trims whitespace and trailing slashes', () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, '  https://announcements.example.test/  ');
    expect(announcementsBaseUrl()).toBe('https://announcements.example.test');
  });

  it('falls back to the client configs base URL', () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, '');
    vi.stubEnv('DUCK_CODE_CLIENT_CONFIGS_BASE_URL', 'https://configs.example.test');
    expect(announcementsBaseUrl()).toBe('https://configs.example.test');
  });

  it('prefers the announcements base URL over the client configs base URL', () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, 'https://announcements.example.test');
    vi.stubEnv('DUCK_CODE_CLIENT_CONFIGS_BASE_URL', 'https://configs.example.test');
    expect(announcementsBaseUrl()).toBe('https://announcements.example.test');
  });
});

describe('getBannerConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns undefined without contacting a service when no domain is configured', async () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, '');
    await expect(getBannerConfig({ cacheFile: null })).resolves.toBeUndefined();
  });

  it('reads the banner config from the configured announcements domain', async () => {
    vi.stubEnv(ANNOUNCEMENTS_BASE_URL_ENV, 'https://announcements.example.test/');
    const services = createKimiServices();
    services.resourceConfig('client_banner', {
      banner_tips: [{ banner_id: 'duck', banner_maintext: 'Hello' }],
    });
    const urls: string[] = [];
    const config = await getBannerConfig({
      cacheFile: null,
      fetchImpl: (input, init) => {
        urls.push(
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url,
        );
        return services.fetch(input, init);
      },
    });
    expect(config).toEqual({
      banner_tips: [{ banner_id: 'duck', banner_maintext: 'Hello' }],
    });
    expect(urls).toHaveLength(1);
    expect(urls[0]?.startsWith('https://announcements.example.test/')).toBe(true);
    services.verify();
  });
});
