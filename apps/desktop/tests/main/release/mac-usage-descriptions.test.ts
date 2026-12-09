import { createRequire } from 'node:module';

import { afterEach, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const configPath = require.resolve('../../../electron-builder.config.cjs');

afterEach(() => {
  delete require.cache[configPath];
});

function usageKeys(): string[] {
  const config = require(configPath) as { mac: { extendInfo: Record<string, string> } };
  return Object.keys(config.mac.extendInfo).filter((key) => key.endsWith('UsageDescription')).sort();
}

describe('macOS usage descriptions', () => {
  it('declares the macOS keys for browser media, location and local network access', () => {
    expect(usageKeys()).toEqual(expect.arrayContaining([
      'NSCameraUsageDescription',
      'NSLocalNetworkUsageDescription',
      'NSLocationUsageDescription',
      'NSMicrophoneUsageDescription',
    ]));
    expect(usageKeys()).not.toContain('NSLocationWhenInUseUsageDescription');
  });

});
