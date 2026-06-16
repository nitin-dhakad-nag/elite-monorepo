# monorepo-elite (white-label Expo)

One repo. Shared app logic in `packages/` and per-client Expo apps in `apps/`.

## Repo structure

```
apps/
  client-a/                 # one client app (branding + Expo identity)
packages/
  core/                     # shared screens/navigation/business logic (CoreApp)
  ui/                       # shared design system + theming (Restyle)
```

## Prereqs

- Node.js (repo currently works with Node 20+)
- iOS/Android tooling if you want device/simulator builds

## Install

From repo root:

```bash
npm install
```

## Run (Client A)

From repo root:

```bash
npm run start:client-a
```

Platform shortcuts:

```bash
npm run ios:client-a
npm run android:client-a
npm run web:client-a
```

## Type-check

```bash
npm run type-check
```

## Branding / configuration

Client-specific values live in:

- `apps/client-a/brand.expo.js`: **raw brand data** (safe for Expo config evaluation)
- `apps/client-a/brand.config.ts`: runtime typed wrapper for the app
- `apps/client-a/app.config.ts`: Expo app identity (name/slug/scheme/bundle IDs/assets), derived from `brand.expo.js`

## Adding a new client

Follow `ADD-CLIENT-B-SKILL.md` (copy `client-a` → `client-b`, update branding, bundle IDs, and EAS project).

