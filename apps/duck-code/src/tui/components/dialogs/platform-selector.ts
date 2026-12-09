import { OPEN_PLATFORMS } from '@moonshot-ai/duck-code-oauth';

import { DUCK_CODE_GLOBAL_PLATFORM_VALUE } from '#/utils/region';

import { ChoicePickerComponent, type ChoiceOption } from './choice-picker';

const DUCK_CODE_MAINLAND_CN_OPTION: ChoiceOption = {
  value: 'duck-code',
  label: 'Duck Code (kimi.com/code)',
};
const DUCK_CODE_GLOBAL_OPTION: ChoiceOption = {
  value: DUCK_CODE_GLOBAL_PLATFORM_VALUE,
  label: 'Duck Code (kimi.ai/code)',
};

function platformOptions(): readonly ChoiceOption[] {
  return [
    DUCK_CODE_MAINLAND_CN_OPTION,
    DUCK_CODE_GLOBAL_OPTION,
    ...OPEN_PLATFORMS.map((platform) => ({ value: platform.id, label: platform.name })),
  ];
}

export interface PlatformSelectorOptions {
  readonly onSelect: (platformId: string) => void;
  readonly onCancel: () => void;
}

export class PlatformSelectorComponent extends ChoicePickerComponent {
  constructor(opts: PlatformSelectorOptions) {
    super({
      title: 'Select a platform',
      options: [...platformOptions()],
      onSelect: opts.onSelect,
      onCancel: opts.onCancel,
    });
  }
}
