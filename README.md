# Farmers

A complete platform for farming and aquaculture communities in Bangladesh: one Expo
(React Native) codebase for Android, iOS and the web, plus its own Node server.
Bangla is the default language everywhere; English is one switch away in Settings.

Three apps share one backend and one database:

| App | Who it's for | Web | Android package |
|---|---|---|---|
| **Farmers** | farmers, buyers, sellers | `/` | `com.farmers.app` |
| **Farmers Admin** | admins (role-checked on the server) | `/admin` | `com.farmers.admin` |
| Farmers Seller | shop owners | `/seller` | `com.farmers.seller` |

## What's inside

- `src/`: the apps (screens, components, theme, hooks; `src/admin/` is Farmers Admin)
- `server/`: the API (logins, feed, chats, calls, market, AI, bKash, admin), which also serves the web app
- `shared/`: database schema and selling-unit rules shared by app and server
- `tests/`: server checks that boot a throwaway server + database and exercise real flows
- `.env.example`: every setting the server reads, explained
- `PROGRESS.md`, `ADMIN_PROGRESS.md`, `VOICE_ROOMS_PROGRESS.md`: build history

## Run it on your computer

You need Node.js 22 or newer.

```bash
npm ci
cp .env.example .env      # then fill in what you need (everything optional to start)
npm run web:export        # builds the web app into dist/
npm run server            # server + web app on http://localhost:5000
```

Open http://localhost:5000 for Farmers, http://localhost:5000/admin for Farmers Admin.
Without `DATABASE_URL`, data is saved to local files in `.data/` (PGlite) — fine for
trying it out. Set `FIREBASE_PROJECT_ID=` (empty) in `.env` to use the built-in
email/password signup instead of Firebase sign-in.

Checks: `npm run typecheck`, then any of `node tests/check-*.mjs`
(e.g. `node tests/check-shop-follow.mjs`), `npx tsx tests/feed-mix-calc.test.ts`.

## Run it on your phone (testing)

1. Install Expo Go from the Play Store or App Store.
2. Set `EXPO_PUBLIC_API_URL` in `.env` to your server's address.
3. Run `npx expo start` and scan the QR code with Expo Go.
   `npm run start:admin` / `npm run start:seller` start the other two apps.

Note: voice/video calls and some native features need a real build (below), not Expo Go.

## Build the Android APKs

The variant is chosen by `EXPO_PUBLIC_APP_VARIANT` (see `app.config.js`); profiles for
both APKs are in `eas.json`.

- **With Expo's cloud (EAS):** log in with the Expo account that owns the project
  (`owner` in `app.json`), then
  `npm run eas:apk` (Farmers) and `npm run eas:apk:admin` (Farmers Admin).
  Free builds queue; EAS manages the signing keystore.
- **On your own computer:** needs a JDK 17 and the Android SDK (Android Studio).
  `npm run android:apk` builds Farmers, `npm run android:apk:admin` builds Farmers Admin;
  the APK lands in `android/app/build/outputs/apk/release/`.
  Local release builds are signed with the debug key unless you add your own
  keystore to `android/app/build.gradle` — fine for direct installs, not for Play Store.

Push notifications in the Admin/Seller APKs also need their packages
(`com.farmers.admin`, `com.farmers.seller`) added to the Firebase project and a
matching `google-services.json`; the Farmers APK already has one.

## Put it online

- **Server + web app:** Render. `render.yaml` is a ready blueprint (free web service,
  Singapore). The web app is the committed `dist/` folder, so after changing app code
  run `npm run web:export` and commit `dist/` before deploying.
- **Database:** the blueprint creates a free Render Postgres in Singapore. For Neon
  instead, create a free Neon project in Singapore (AWS ap-southeast-1), remove the
  `databases:` section from `render.yaml`, and set `DATABASE_URL` to Neon's
  connection string in the Render dashboard. Without a database URL, data lives in
  files and resets when a free server restarts.
- **Uploaded images:** set the `STORAGE_S3_*` variables (any S3-compatible storage,
  e.g. Cloudflare R2's free tier) or uploads live on the server's disk and vanish
  when a free host restarts. They never go into the database.
- The free plan sleeps when idle; the first visit after a sleep takes a while to wake.
  Data in Postgres and object storage is not lost.

## What needs keys (everything else works without)

All of these are entered in the Admin dashboard or as environment variables —
never hard-coded. `.env.example` explains each one.

- **AI chat, disease detection, AI voice calls, news agents:** add provider keys
  (OmniRoute, OpenRouter, OpenAI, Gemini, or any OpenAI-compatible gateway) in
  Admin → AI settings and pick a model per feature. `GOOGLE_API_KEY` in the
  environment works as a backup. Without keys the AI screens show a clear notice.
  Set `AI_KEYS_SECRET` in production so saved keys are encrypted at rest.
- **AI voices / HeyGen:** voice providers and the HeyGen key + voice ID are also in
  Admin → AI settings (Bangla and English voices separately).
- **Voice/video calls:** set a TURN relay (`TURN_URLS`/`TURN_USERNAME`/`TURN_CREDENTIAL`,
  or Cloudflare TURN's `CLOUDFLARE_TURN_KEY_ID`/`CLOUDFLARE_TURN_API_TOKEN`) so calls
  connect across mobile networks. `/api/health` shows `callRelay: "none"` until then.
- **Push notifications:** Expo's push service relays to FCM/APNs; the Farmers APK's
  `google-services.json` is committed. `EXPO_ACCESS_TOKEN` only if push security is on.
- **bKash payments:** all four merchant values (`BKASH_USERNAME`, `BKASH_PASSWORD`,
  `BKASH_APP_KEY`, `BKASH_APP_SECRET`) are required — without them bKash buttons say
  "not set up yet". `BKASH_SANDBOX=true` uses the sandbox host with your sandbox keys;
  set `BKASH_SANDBOX=false` only with live merchant keys. Amounts are fixed on the
  server per payment type; the client never chooses the amount.
- **Admin dashboard:** set `ADMIN_EMAIL`; a new verified account with that email
  becomes super admin. Super admins can set a user's role to `moderator`/`admin`
  (Admin → Users): moderators handle post reports, warnings, account limits and
  support replies, but cannot change settings, keys, roles or bans. The legacy
  web admin panel's first setup needs `ADMIN_SETUP_TOKEN` set on the server.
- **Logins in production:** `JWT_SECRET` (the Render blueprint generates one).

## Calculator records

Saved calculations stay in the encrypted on-phone database and work offline.
They are **not** uploaded unless the user turns on "Back up records to my
account" in Calculate → Settings (off by default).

## Testing tools

- `tests/check-*.mjs`: self-contained server checks (throwaway database each).
- `tests/check-live.mjs` / `check-live-call.mjs`: against the deployed server
  (`LIVE_URL=...`, needs `FB_ADMIN_TOKEN`); creates and deletes throwaway accounts.
- `scripts/audit.py` etc. (kept locally, not in git): Playwright screen audits.

## Layout on tablets and desktop

In a browser wider than 640px the app shows as a centred column (see `src/lib/webFrame.ts`), so phone layouts never stretch or overflow. Change `MAX_APP_WIDTH` there to adjust.
