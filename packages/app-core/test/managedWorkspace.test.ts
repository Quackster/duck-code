import { createKimiI18n } from '@moonshot-ai/app-i18n';
import { describe, expect, it } from 'vitest';

import { managedWorkspaceDisplayName } from '../src/lib/managedWorkspace';

describe('managedWorkspaceDisplayName', () => {
  it('falls back to "Not set" for empty and whitespace-only business names', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    const translate = (key: string) => i18n.global.t(key);

    for (const name of ['', '   ']) {
      expect(managedWorkspaceDisplayName({ kind: 'business', name }, translate)).toBe('Not set');
    }
  });

  it('keeps non-empty business names and personal names unchanged', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    const translate = (key: string) => i18n.global.t(key);

    expect(managedWorkspaceDisplayName({ kind: 'business', name: 'Acme Studio' }, translate)).toBe(
      'Acme Studio',
    );
    expect(managedWorkspaceDisplayName({ kind: 'personal', name: 'Alice' }, translate)).toBe(
      'Alice',
    );
  });
});
