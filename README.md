# WorthIT? — Expo / React Native + Firebase

## 1. Set up Firebase (once)
1. Go to https://console.firebase.google.com → Add project (Google Analytics not needed).
2. On the project page click the Web icon (</>), register an app, and copy the `firebaseConfig` values.
3. Paste them into `src/firebase.js`.
4. Left menu: Build → Firestore Database → Create database → Start in **test mode** → pick a location (e.g. europe-west).
   Test mode allows reads/writes for 30 days; extend the date in the Rules tab if you need longer.

## 2. Run it
1. Open this folder (the one with package.json) in VS Code.
2. `npm install`
3. `npx expo start` and scan the QR code with Expo Go (same Wi-Fi, or use `npx expo start --tunnel`).

## Where things are
- `App.js` – bottom tabs, check flow, Buy / Wait / Skip actions
- `src/firebase.js` – Firebase config
- `src/data.js` – all Firestore reads (live listeners) and writes
- `src/score.js` – questions and WorthIT Score points
- `src/theme.js` – style-guide colours and categories
- `src/screens/` – Home, Quick Check, Score, Wishlist, Insights, Profile

## Firestore data
users/{userId}                 → profile (name, hourlyWage, defaultCoolOff)
users/{userId}/checks/{checkId} → name, price, category, answers, score, reasons,
                                  status: checked | waiting | bought | skipped,
                                  endsAt (cool-off end), decidedAt
