# LiftLog for iPhone

The iPhone app is the same LiftLog web app inside a native shell
([Capacitor](https://capacitorjs.com)). It adds what a website can't do:

- **Steps straight from Apple Health.** No Shortcut needed. LiftLog reads
  your daily steps every time you open it (Settings › Data & Sync shows the
  status and a Read Steps Now button).
- Runs fully offline from the phone, with its own app icon and launch screen.

The website keeps working exactly as before. If GitHub sync is set up in the
app, new step days are saved to the same `zz-steps-history.csv` file, so the
website sees them too.

## What you need

- A Mac with **Xcode 26** or later (free from the Mac App Store).
- **Node.js 24** or later (`brew install node` or nodejs.org).
- Your iPhone and its USB cable.
- An Apple Account. A free one is enough to put the app on your own phone;
  see "Free vs paid" below.

## First install

1. Get the code and build it:

   ```sh
   git clone https://github.com/BergerKing025/liftlog.git
   cd liftlog
   npm install
   npm run ios:sync
   npm run ios:open
   ```

   `ios:open` opens the project in Xcode.

2. In Xcode, click **App** at the top of the left sidebar, then the
   **Signing & Capabilities** tab:
   - **Team:** choose your Apple Account (Add an Account… if it isn't listed).
   - **Bundle Identifier:** if Xcode says it's taken, change it to something
     unique, such as `com.yourname.liftlog`.
   - **HealthKit** should already be listed. If not, click **+ Capability**
     and add HealthKit.

3. On the iPhone, turn on **Settings › Privacy & Security › Developer Mode**
   (the phone restarts). Plug it into the Mac and tap **Trust**.

4. In Xcode's toolbar, pick your iPhone as the destination and press **Run**
   (▶︎ or ⌘R).

5. The first time, iOS blocks apps from a new developer. On the phone open
   **Settings › General › VPN & Device Management**, tap your Apple Account
   and tap **Trust**. Then open LiftLog.

6. LiftLog asks for Apple Health access. Turn on **Steps** and tap **Allow**.

## Getting your data into the app

The app keeps its own storage, separate from the website in Safari. To bring
everything over, open **Settings › Data & Sync** in the app and enter the same
GitHub repository and token you use on the website. The first sync pulls your
workouts, settings and step history.

Once steps show up in the app, you can turn off the Shortcut automation in
the Shortcuts app.

## Updating the app

After new changes are pushed:

```sh
git pull
npm install
npm run ios:sync
```

Then press **Run** in Xcode with the phone connected.

## Free vs paid Apple Account

| | Free Apple Account | Apple Developer Program (99 USD/year) |
|---|---|---|
| Install on your own phone | Yes, from Xcode | Yes |
| How long it lasts | 7 days, then press Run again | 1 year |
| TestFlight (install without the cable, share with testers) | No | Yes |
| App Store | No | Yes |

Start free. Join the program when you want it to stop expiring or are ready
to publish.

## Troubleshooting

- **No steps in the app:** Settings app › Health › Data Access & Devices ›
  LiftLog › turn on Steps, then reopen LiftLog.
- **Xcode can't find packages:** run `npm install` and `npm run ios:sync`
  again, then in Xcode choose File › Packages › Reset Package Caches.
- **"Untrusted Developer" on the phone:** step 5 above.

## Accounts (Supabase)

LiftLog accounts and sync run on Supabase. Setup, once:

1. Create a project at supabase.com and run `supabase/schema.sql` in the SQL Editor.
2. Authentication > URL Configuration: Site URL `https://bergerking025.github.io/liftlog/`; add redirect URLs `https://bergerking025.github.io/liftlog/` and `io.github.bergerking025.liftlog://login-callback`.
3. Authentication > Emails: put `{{ .Token }}` in the Magic Link and Confirm signup templates so they send a 6-digit code.
4. Put the Project URL and publishable key in `src/config.js`. Never the secret / service_role key.

The first time a device that used GitHub sync signs in, its GitHub data is copied into the account and the GitHub token is removed from the device.
