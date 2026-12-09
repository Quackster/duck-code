import { describe, expect, it } from 'vitest';
import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';
import { createKimiI18n, KimiI18nKey, useKimiI18n } from '../src';

describe('createKimiI18n', () => {
  it('returns the English message', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('filePreview.copyCode')).toBe('Copy code');
  });

  it('names the conversation being submitted and reports rating and attachment failures', () => {
    const { t } = createKimiI18n({ locale: 'en' }).global;
    expect(t('feedback.uploadConversation')).toBe('Also submit this conversation');
    expect(t('feedback.undoFailed')).toBe('Couldn’t remove your rating');
    expect(t('feedback.uploadFailed', { names: 'diagnostic logs' })).toBe('Couldn’t submit diagnostic logs');
    expect(t('feedback.retryUpload')).toBe('Retry submission');
  });

  it('provides paste-image auto-mention settings copy', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('settings.composerSection')).toBe('Composer');
    expect(i18n.global.t('settings.pasteImageAutoMention')).toBe('Auto-mention pasted images');
    expect(i18n.global.t('settings.pasteImageAutoMentionHint')).toBe('Add an @ mention when you paste an image into the composer');
  });

  it('provides inline slash trigger settings copy', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('settings.inlineSlashTrigger')).toBe('Use / for skills in drafts');
    expect(i18n.global.t('settings.inlineSlashTriggerHint')).toBe(
      'Type / in a draft to open the skills list and insert a skill tag',
    );
  });

  it('renders effort switch confirmation titles', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('model.switchEffortConfirmTitle', { from: 'high', to: 'max' })).toBe(
      'Confirm effort switch from high to max?',
    );
  });

  it('renders the /goal description in full (pipe chars are escaped literals, not plural separators)', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('commands.goal.desc')).toBe(
      'Create/control a goal: /goal <objective>, /goal pause|resume|cancel',
    );
  });

  it('renders cron field labels', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('tools.cron.field.id')).toBe('ID');
    expect(i18n.global.t('tools.cron.field.cron')).toBe('Cron expression');
  });

  it('renders the worktree base row copy', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('worktreeSession.createdFrom', { ref: 'origin/main' })).toBe('Worktree from origin/main');
  });

  it('renders workspace section heading and unnamed workspace fallback', () => {
    const i18n = createKimiI18n({ locale: 'en' });
    expect(i18n.global.t('account.workspaceSection')).toBe('Workspace');
    expect(i18n.global.t('account.unnamedWorkspace')).toBe('Not set');
  });
});

describe('useKimiI18n', () => {
  it('prefers the app-provided KimiI18nKey over the global vue-i18n', () => {
    const globalI18n = createI18n({
      legacy: false,
      locale: 'en',
      messages: { en: { filePreview: { copyCode: 'GLOBAL' } } },
    });
    const app = createApp({});
    app.use(globalI18n);
    app.provide(KimiI18nKey, { t: (key: string) => `INJECTED:${key}` });

    let resolved = '';
    app.runWithContext(() => {
      resolved = useKimiI18n().t('filePreview.copyCode');
    });
    expect(resolved).toBe('INJECTED:filePreview.copyCode');
  });
});
