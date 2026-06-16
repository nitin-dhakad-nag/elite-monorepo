---
name: white-label-rn
description: >
  Architecture and scaffolding guide for building a white-label React Native (Expo) app
  using a monorepo structure — one shared codebase with per-client branding, theming,
  feature flags, and extension points. Use this skill whenever the user asks about
  white-labeling a React Native app, building the same app for multiple clients/brands,
  setting up multi-tenant Expo projects, building a shared component library across
  client apps, per-brand theming with @shopify/restyle, feature flagging in React Native,
  adding custom client-specific screens without forking the codebase, or scaffolding new
  clients into an existing white-label Expo setup. Triggers on phrases like "white label",
  "same app for multiple clients", "brand config", "multi-client expo", "per-client theme",
  "client-specific feature", or "add a new brand".
---

# White-Label React Native — Monorepo Skill

## Mental model

One repository. One shared `packages/core` (screens, navigation, API, business logic)
and `packages/ui` (design system). Each client is a thin `apps/client-x` folder that
supplies three things: a **theme object** (colors, fonts, spacing), a **brand config**
(feature flags, API URL, assets), and **store identity** (bundle ID, EAS project ID,
icon, splash). Nothing else differs. The shared packages never import anything from
`apps/`; data flows one way — downward through props and context.

---

## Step 1 — Repo & workspace setup

```
white-label-app/
├── packages/
│   ├── core/          # screens, navigation, API, business logic
│   └── ui/            # ThemeProvider, theme.types.ts, primitives
├── apps/
│   ├── client-a/      # brand.config.ts + assets + app.config.ts
│   ├── client-b/
│   └── ...
├── package.json       # workspaces: ["packages/*", "apps/*"]
└── turbo.json         # optional — build caching
```

Root `package.json`:
```json
{
  "private": true,
  "workspaces": ["packages/*", "apps/*"],
  "scripts": {
    "build": "turbo run build",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check"
  }
}
```

Each `apps/client-x/package.json` references the shared packages as workspace deps:
```json
{
  "dependencies": {
    "@app/core": "*",
    "@app/ui": "*"
  }
}
```

> **Tooling choices**: Yarn Classic (v1) workspaces are most Expo-compatible. Turbo is
> optional but worthwhile once you have 3+ clients. Avoid pnpm unless the team is
> already familiar — Expo's Metro bundler has occasional pnpm quirks.

---

## Step 2 — Theme type & design system (`packages/ui`)

Use **`@shopify/restyle`** as the theming engine. It is:
- Type-safe — clients get compile errors if their theme object is malformed
- Zero runtime overhead — component variants are resolved at render from context
- Purpose-built for "swap one object, get a fully re-skinned app"

```ts
// packages/ui/src/theme/theme.types.ts
export type Theme = {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
    error: string;
    success: string;
  };
  spacing: { xs: number; s: number; m: number; l: number; xl: number; xxl: number };
  borderRadii: { s: number; m: number; l: number; full: number };
  textVariants: {
    display: TextStyle;
    header: TextStyle;
    subheader: TextStyle;
    body: TextStyle;
    caption: TextStyle;
    button: TextStyle;
  };
};
```

Build primitives from this theme — `Box`, `Text`, `Pressable` — using restyle's
`createBox` / `createText` helpers. These are the ONLY components that should ever
reference colors, spacing, or font sizes directly. Every other component in `packages/ui`
is composed from these primitives.

```ts
// packages/ui/src/components/primitives.ts
import { createBox, createText } from '@shopify/restyle';
import { Theme } from '../theme/theme.types';

export const Box = createBox<Theme>();
export const Text = createText<Theme>();
```

Export the `Theme` type from the package root so client repos import it from one place:
```ts
// packages/ui/index.ts
export type { Theme } from './src/theme/theme.types';
export { ThemeProvider, useTheme } from '@shopify/restyle';
export { Box, Text } from './src/components/primitives';
// ...all other components
```

**Alternative libraries** — only consider switching if:
- **NativeWind**: team is strongly Tailwind-oriented and prefers utility classes; note
  that per-brand theming requires CSS custom properties or Tailwind config overrides.
- **Tamagui**: the product is growing well beyond 5 brands, needs sub-themes or
  compiler-optimised styles, or needs native animations tied to the theme. Heavier
  setup cost.

---

## Step 3 — Brand configuration (`apps/client-x/brand.config.ts`)

Every per-client difference lives in one file. Two exports: `theme` and `config`.

```ts
// apps/client-a/brand.config.ts
import { Theme } from '@app/ui';

export const theme: Theme = {
  colors: {
    primary: '#1E40AF',
    secondary: '#F59E0B',
    background: '#FFFFFF',
    surface: '#F8F9FB',
    text: '#111111',
    textMuted: '#6B7280',
    border: '#E5E7EB',
    error: '#DC2626',
    success: '#16A34A',
  },
  spacing: { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48 },
  borderRadii: { s: 4, m: 8, l: 16, full: 9999 },
  textVariants: {
    display:   { fontSize: 36, fontFamily: 'ClientA-Bold',    lineHeight: 44 },
    header:    { fontSize: 24, fontFamily: 'ClientA-Bold',    lineHeight: 32 },
    subheader: { fontSize: 18, fontFamily: 'ClientA-SemiBold',lineHeight: 26 },
    body:      { fontSize: 14, fontFamily: 'ClientA-Regular', lineHeight: 22 },
    caption:   { fontSize: 12, fontFamily: 'ClientA-Regular', lineHeight: 18 },
    button:    { fontSize: 14, fontFamily: 'ClientA-SemiBold',lineHeight: 20 },
  },
};

export const config = {
  appName: 'Client A',
  logo: require('./assets/logo.png'),
  apiBaseUrl: 'https://clienta.api.example.com',
  tenantId: 'client-a',                   // used for remote config & analytics
  features: {
    loyaltyProgram: true,
    chatSupport: false,
    referralFlow: true,
    darkMode: true,
  },
};

export type BrandConfig = typeof config;
```

> **Keep `brand.config.ts` the single source of truth.** `app.config.ts` (Expo) and
> any environment variables should derive from it, not duplicate it.

---

## Step 4 — Feature flags

Two layers. Both should always be present.

### Build-time flags (in `brand.config.ts`)

Checked in `packages/core` with tree-shaking friendly conditionals:

```tsx
// packages/core/src/navigation/BottomTabs.tsx
import { config } from '../context/BrandContext';

const tabs = [
  { name: 'Home', component: HomeScreen },
  config.features.loyaltyProgram && { name: 'Rewards', component: RewardsScreen },
  config.features.referralFlow   && { name: 'Refer',   component: ReferralScreen },
].filter(Boolean);
```

Use build-time flags for:
- Enabling/disabling whole screens or nav tabs
- Feature sets requiring heavy dependencies (don't pay the bundle cost for all clients)
- Permanent structural differences between brands

### Runtime flags (remote config, merged at launch)

```ts
// packages/core/src/hooks/useFeatures.ts
import { useEffect, useState } from 'react';
import { getBrandConfig } from '../context/BrandContext';

export function useFeatures() {
  const buildFlags = getBrandConfig().features;
  const [flags, setFlags] = useState(buildFlags);

  useEffect(() => {
    fetchRemoteFlags(getBrandConfig().tenantId)
      .then(remote => setFlags({ ...buildFlags, ...remote }))
      .catch(() => {/* fall through to build-time defaults */});
  }, []);

  return flags;
}
```

Use runtime flags for:
- Promotional features (turn on/off without a build)
- A/B tests
- Kill-switches for buggy flows
- Gradual rollouts

**Remote config services** (pick one):
- Firebase Remote Config — free, battle-tested, good React Native SDK
- LaunchDarkly — best if you need targeting rules per user segment
- Unleash — open-source, self-hosted, good for privacy-sensitive clients

---

## Step 5 — Extension points for custom client features

**Rule**: if a feature is bespoke to exactly one client, it belongs in that client's
`apps/client-x/custom/` folder — not in `packages/core`. The extension pattern
lets custom screens slot into the shared navigation without forking shared code.

### Define extension types in `packages/core`

```ts
// packages/core/src/types/extensions.ts
export type TabExtension = {
  name: string;
  icon: string;         // icon name from your icon set
  component: React.ComponentType;
  position?: 'start' | 'end';  // where to insert in tab bar
};

export type AppExtensions = {
  extraTabs?:         TabExtension[];
  homeWidgets?:       React.ComponentType[];
  screenOverrides?:   Partial<Record<ScreenName, React.ComponentType>>;
  settingsItems?:     { label: string; onPress: () => void }[];
  onAppLaunch?:       () => void;   // custom initialisation (analytics, SDKs, etc.)
};
```

### Wire extensions in `packages/core`'s root `CoreApp`

```tsx
// packages/core/src/App.tsx
import { AppExtensions } from './types/extensions';
import { BrandConfig } from './types/brand';

type Props = { config: BrandConfig; extensions?: AppExtensions };

export function CoreApp({ config, extensions }: Props) {
  // Pass extensions down via context — navigation and screens read from it
  return (
    <BrandProvider config={config}>
      <ExtensionProvider extensions={extensions}>
        <Navigation />
      </ExtensionProvider>
    </BrandProvider>
  );
}
```

### Use the extension point in a client

```tsx
// apps/client-a/App.tsx
import { ThemeProvider } from '@app/ui';
import { CoreApp } from '@app/core';
import { theme, config } from './brand.config';
import { ReferralScreen } from './custom/ReferralScreen';
import { LoyaltyWidget } from './custom/LoyaltyWidget';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CoreApp
        config={config}
        extensions={{
          extraTabs: [
            { name: 'Referrals', icon: 'gift-outline', component: ReferralScreen },
          ],
          homeWidgets: [LoyaltyWidget],
          onAppLaunch: () => ClientAAnalytics.init(),
        }}
      />
    </ThemeProvider>
  );
}
```

`ReferralScreen` and `LoyaltyWidget` live **only** in `apps/client-a/custom/` but can
import anything from `@app/ui` and `@app/core` (hooks, API client, shared context).

### Decision rule: core vs. local

| Signals that it belongs in `packages/core` | Signals it belongs in `apps/client-x/custom/` |
|---|---|
| Another client will likely want this | Bespoke business logic / third-party integration |
| It touches navigation structure broadly | One-off screen or widget |
| It needs to interact with core state | Purely additive (extra tab, extra widget) |
| You'd build it for 3+ clients anyway | Client-specific API contract |

**When unsure: default to local.** Promoting a custom screen into core later is a
one-PR refactor. Ripping client-specific logic back out of a shared package is
painful once other clients depend on surrounding code.

> **Tip — build extension points proactively.** Add `extraTabs`, `homeWidgets`,
> `screenOverrides`, and `settingsItems` to `CoreApp` from day one, even before any
> client needs them. Retrofitting an extension system after the codebase is live is
> always harder than building it in upfront.

---

## Step 6 — App identity & EAS config

```ts
// apps/client-a/app.config.ts
import { config, theme } from './brand.config';

export default {
  expo: {
    name: config.appName,
    slug: 'client-a',
    scheme: 'clienta',
    version: '1.0.0',
    icon: './assets/icon.png',
    splash: {
      image: './assets/splash.png',
      backgroundColor: theme.colors.background,
    },
    ios: { bundleIdentifier: 'com.yourco.clienta', supportsTablet: true },
    android: { package: 'com.yourco.clienta', adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png' } },
    plugins: ['expo-font', 'expo-notifications'],
    extra: { eas: { projectId: 'CLIENT_A_EAS_PROJECT_ID' } },
  },
};
```

Each client has its own `eas.json`, its own EAS project ID, its own push notification
credentials, and its own deep-link scheme. Builds and OTA updates are fully isolated.

```bash
cd apps/client-a
eas build --platform all --profile production
eas submit --platform all
```

For detailed reference on EAS build profiles and OTA update channels, see
`references/eas-setup.md`.

---

## Step 7 — Adding a new client (checklist)

1. Copy an existing `apps/client-x` folder.
2. Update `brand.config.ts` — colors, fonts, API URL, feature flags, `tenantId`.
3. Replace `assets/` — `icon.png`, `splash.png`, `adaptive-icon.png`, logo, fonts.
4. Update `app.config.ts` — `name`, `slug`, `scheme`, `bundleIdentifier` / `package`.
5. Create a new EAS project (on expo.dev) and paste the `projectId` into `app.config.ts`.
6. Register push credentials: `eas credentials`.
7. If the client needs a custom screen: create `apps/client-x/custom/MyScreen.tsx` and
   pass it via `extensions` in `App.tsx`.
8. `eas build --platform all --profile production`

---

## Common pitfalls

- **Metro bundle resolution**: Metro doesn't understand workspaces natively. Add
  `watchFolders` pointing at `packages/` in each client's `metro.config.js`, and make
  sure `@app/core` and `@app/ui` are in `extraNodeModules` if Metro can't resolve them.
- **Font loading**: each client's custom fonts must be loaded in its own `App.tsx` via
  `expo-font`. Don't assume shared packages will load fonts — they can't know which
  font files the client has bundled.
- **Peer dependencies**: `@shopify/restyle`, `react-native`, and `react` must be
  declared as `peerDependencies` in `packages/ui` and resolved from the client app,
  not from inside the package — otherwise React will be bundled twice.
- **EAS project isolation**: never share an EAS `projectId` between clients. Doing so
  merges their OTA update channels and can push client-A's update to client-B's users.

---

## Reference files

- `references/eas-setup.md` — EAS build profiles, OTA update channels, credentials per client
- `references/metro-config.md` — Metro workspace resolution configuration for Expo
- `references/theming-examples.md` — Additional restyle theme examples and dark-mode pattern
