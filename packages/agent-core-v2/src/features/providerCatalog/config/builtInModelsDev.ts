declare const __DUCK_CODE_BUILT_IN_CATALOG__: string | undefined;

export const BUILT_IN_MODELS_DEV_JSON: string | undefined =
  typeof __DUCK_CODE_BUILT_IN_CATALOG__ === 'string'
    ? __DUCK_CODE_BUILT_IN_CATALOG__
    : undefined;
