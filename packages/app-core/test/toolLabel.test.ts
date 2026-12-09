import { describe, expect, it } from 'vitest';
import { createKimiI18n } from '@moonshot-ai/app-i18n';
import type { Translator } from '../src/contracts';
import { toolLabel } from '../src/lib/toolText';

const t = ((key: string) => key) as Translator;

describe('toolLabel', () => {
  it('localizes FetchURL through the web fetch alias', () => {
    expect(toolLabel(t, 'FetchURL')).toBe('tools.label.web_fetch');
  });

  it('localizes background task tools', () => {
    expect(toolLabel(t, 'TaskList')).toBe('tools.label.task_list');
    expect(toolLabel(t, 'TaskOutput')).toBe('tools.label.task_output');
    expect(toolLabel(t, 'TaskStop')).toBe('tools.label.task_stop');
    expect(toolLabel(t, 'task_output')).toBe('tools.label.task_output');
  });

  it('localizes cron tools', () => {
    expect(toolLabel(t, 'CronCreate')).toBe('tools.label.cron_create');
    expect(toolLabel(t, 'CronList')).toBe('tools.label.cron_list');
    expect(toolLabel(t, 'CronDelete')).toBe('tools.label.cron_delete');
  });

  it('varies the CronCreate label by the recurring arg', () => {
    expect(toolLabel(t, 'CronCreate', '{"cron":"0 9 * * *","recurring":false}')).toBe('tools.label.cron_create_once');
    expect(toolLabel(t, 'CronCreate', '{"cron":"0 9 * * *","recurring":true}')).toBe('tools.label.cron_create');
    expect(toolLabel(t, 'CronCreate', '{"cron":"0 9 * * *"}')).toBe('tools.label.cron_create');
  });

  it.each([
    ['CronCreate', undefined, 'Schedule Job'],
    ['CronCreate', '{"recurring":false}', 'Schedule One-Shot Job'],
    ['CronList', undefined, 'Cron Jobs'],
    ['CronDelete', undefined, 'Delete Cron Job'],
  ])('renders %s', (name, arg, en) => {
    const i18n = createKimiI18n({ locale: 'en' });
    const translate: Translator = (key, params) =>
      params === undefined ? i18n.global.t(key) : i18n.global.t(key, params);
    expect(toolLabel(translate, name, arg)).toBe(en);
  });

  it('keeps unknown tool names as-is', () => {
    expect(toolLabel(t, 'CustomThing')).toBe('CustomThing');
  });
});

describe('toolLabel computer use tools', () => {
  const PREFIXES = ['kimi-cu', 'plugin-kimi-cu_mac', 'plugin-kimi-cu-win_win'];
  const locale = (name: 'en'): Translator => {
    const i18n = createKimiI18n({ locale: name });
    return (key, params) => (params === undefined ? i18n.global.t(key) : i18n.global.t(key, params));
  };

  it.each([
    ['get_app_state', '{"mode":"image"}', 'Screenshot app'],
    ['get_app_state', '{"mode":"ax"}', 'Read app UI'],
    ['get_app_state', '{"mode":"full"}', 'Inspect app'],
    ['get_app_state', '{"app":"Notes"}', 'Inspect app'],
    ['get_app_state', undefined, 'Inspect app'],
    ['click', undefined, 'Click'],
    ['press_key', undefined, 'Press key'],
    ['type_text', undefined, 'Type text'],
    ['list_apps', undefined, 'List apps'],
    ['set_value', undefined, 'Set value'],
    ['scroll', undefined, 'Scroll'],
    ['perform_secondary_action', undefined, 'Element action'],
    ['drag', undefined, 'Drag'],
    ['select_text', undefined, 'Select text'],
    ['paste', undefined, 'Paste'],
    ['drag_paths', undefined, 'Drag paths'],
    ['js', undefined, 'Run script'],
    ['js_reset', undefined, 'Reset script runtime'],
    ['js_add_node_module_dir', undefined, 'Add module directory'],
  ])('renders %s (%s) under every prefix', (tool, arg, enLabel) => {
    for (const prefix of PREFIXES) {
      expect(toolLabel(locale('en'), `mcp__${prefix}__${tool}`, arg)).toBe(enLabel);
    }
  });

  it('humanizes unknown tools under the computer use prefixes', () => {
    for (const prefix of PREFIXES) {
      expect(toolLabel(t, `mcp__${prefix}__wait_for_window`)).toBe('Wait for window');
    }
  });

  it('leaves other MCP tools raw', () => {
    expect(toolLabel(t, 'mcp__other__click')).toBe('mcp__other__click');
    expect(toolLabel(t, 'mcp__kimi_cu__click')).toBe('mcp__kimi_cu__click');
    expect(toolLabel(t, 'mcp__plugin-kimi-cu_win__click')).toBe('mcp__plugin-kimi-cu_win__click');
    expect(toolLabel(t, 'mcp__kimi-cu__')).toBe('mcp__kimi-cu__');
  });
});
