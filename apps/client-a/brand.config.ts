import type { Theme } from '@app/ui';

// TS can't type-check imports from JS precisely; require + explicit types keeps it safe.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const raw = require('./brand.expo');

export const theme: Theme = raw.theme as Theme;

export const config: {
  appName: string;
  apiBaseUrl: string;
  tenantId: string;
  features: Record<string, boolean>;
  logo: any;
} = {
  ...(raw.config as {
    appName: string;
    apiBaseUrl: string;
    tenantId: string;
    features: Record<string, boolean>;
  }),
  logo: require('./assets/icon.png')
};

export type BrandConfig = typeof config;

