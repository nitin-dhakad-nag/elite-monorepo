---
name: add-client-b
description: >
  Checklist to scaffold a new white-label client app (client-b) in this monorepo.
  Copy the existing client-a app, update branding + Expo identity, and keep EAS isolated.
---

## Goal

Add a new Expo app at `apps/client-b` that reuses `@app/core` + `@app/ui` but has its own:

- Theme + brand config
- Assets (icon/splash/favicon/etc)
- Bundle identifiers / Android package
- EAS projectId and update channels

## Step 0 — Copy template

From repo root:

```bash
cp -R apps/client-a apps/client-b
rm -rf apps/client-b/node_modules
```

## Step 1 — Update app identity (`apps/client-b/app.config.ts`)

Edit these fields (they must be unique per client):

- `slug`
- `scheme`
- `ios.bundleIdentifier`
- `android.package`
- `extra.eas.projectId` (**must be unique; never share between clients**)

Also ensure icons/splash paths match `apps/client-b/assets/*`.

## Step 2 — Update brand values (`apps/client-b/brand.expo.js`)

Update:

- `config.appName`
- `config.apiBaseUrl`
- `config.tenantId` (used for remote config / analytics)
- `config.features.*`
- `theme.*` (colors/typography/spacing)

## Step 3 — Runtime wrapper (`apps/client-b/brand.config.ts`)

Usually you only need to ensure the `logo` require points at the right asset:

- `logo: require('./assets/icon.png')` (or your actual logo file)

## Step 4 — Assets

Replace assets under:

`apps/client-b/assets/`

At minimum (keep names consistent with `app.config.ts`):

- `icon.png`
- `splash.png`
- `favicon.png`
- `android-icon-foreground.png` (if used)

## Step 5 — Update package name (`apps/client-b/package.json`)

- `"name": "client-b"`

Dependencies can stay the same (`@app/core`, `@app/ui`, `expo`, `react`, `react-native`).

## Step 6 — EAS isolation (`apps/client-b/eas.json`)

Keep a separate `eas.json` per client. Then:

- Create a new EAS project for client-b
- Paste its `projectId` into `apps/client-b/app.config.ts`

## Step 7 — Run

Add a root script (optional) or run directly:

```bash
npm --workspace apps/client-b run start
```

## Optional — client-specific screens without forking `packages/core`

Put client-only code in:

`apps/client-b/custom/*`

Then pass extensions from `apps/client-b/App.tsx` into `CoreApp` (extra tabs/widgets/etc).

