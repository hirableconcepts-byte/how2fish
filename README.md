# How2Fish

**From nothing to something. Fish don't follow hooks. They follow bait.**

How2Fish helps someone who feels they have nothing (no value, no skills, no money) to:

1. **Discover yourself:** answer 9 questions and get a personal discovery report (strengths and possible directions).
2. **Skill discovery:** digital, practical, business and knowledge-based skills. Each shows what it means, why people pay, what you need, how long it takes, free resources, a practical assignment and how to get your first customer.
3. **Business discovery:** ideas that fit your money (from ₦0), location, time, interests and resources.
4. **Startup capital calculator:** how to divide your money, work out profit and reinvest.
5. **Find a problem, build a business:** problems around you and the businesses that solve them.
6. **The 30-day action plan:** 30 daily steps from discovering yourself to your first customers.
7. **Schools:** Confidence builder, Money school, Marketing school, First customer challenge, Business mistakes, Real-life stories, Resource library, Business growth.

Progress is saved on each phone. The aim is that everyone finishes knowing: what I can do, what I need to learn, what problem I can solve, what business I can start, what resources I need, who my first customers could be, and what I should do tomorrow.

The personal AI parts (discovery report, extra business idea, problem-to-business idea) work inside Claude. On this website they need Firebase AI Logic (steps below); without it, the app still gives a report from the answers.

## What's in this folder

| File | What it is |
|---|---|
| `index.html` | The whole app: Home, Sea, Search, Value, Me, the menu, and the owner page |
| `web.js` | Connects the app to its free services (accounts, database, AI checks, photos and videos) |
| `config.js` | Your settings. **Fill this in** (steps below) |
| `firestore.rules` | Who can read and change what in the database |
| `logo.png`, `logo-h.png`, `logo-light.png`, `val.svg` | Logo and the worm value sign |

Until `config.js` is filled in, the site still opens, but everything stays on each person's phone. Accounts, Search and the Sea need the steps below.

## Setup (about 30 minutes, all free, no card needed)

### 1. Put the site online
This repository is private. GitHub only hosts free sites from **public** repositories:
1. Repository **Settings → General → Danger zone → Change visibility → Public**.
2. **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, then **Save**.
3. After about a minute the site is at **https://hirableconcepts-byte.github.io/how2fish/**

### 2. Firebase (accounts, database, AI checks)
1. Go to **console.firebase.google.com**, then **Create a project** named `how2fish`. You can skip Google Analytics.
2. **Build → Authentication → Get started → Email/Password → Enable → Save.**
   People log in with a username and password. The app turns the username into an email address behind the scenes, so nobody needs an email.
3. **Authentication → Settings → Authorized domains → Add domain:** `hirableconcepts-byte.github.io`
4. **Build → Firestore Database → Create database.** Choose a location (for example `europe-west1`), then **production mode**.
5. In Firestore, open the **Rules** tab, delete what's there, paste everything from `firestore.rules`, then **Publish**.
6. **Build → AI Logic → Get started → Gemini Developer API** (the free one).
7. **Project settings (gear icon) → General → Your apps → Web (`</>`)**. Register an app named `how2fish`. Copy the values in `firebaseConfig` into the `firebase` part of `config.js`.

### 3. Cloudinary (photos and videos)
1. Sign up free at **cloudinary.com**. Your **Cloud name** is on the dashboard.
2. **Settings → Upload → Upload presets → Add upload preset.**
   - Signing mode: **Unsigned**
   - Folder: leave empty
   - Max file size: 100 MB
   - Allowed formats: `jpg,jpeg,png,webp,heic,mp4,mov,webm`
   - Save, and copy the preset name.
3. Put the cloud name and preset name in the `cloudinary` part of `config.js`.

Cloudinary turns iPhone `.MOV` videos into normal MP4s, so they play on every phone.

### 4. Make yourself the owner
1. Open the site and create your account (Me → Create profile).
2. Open **Me → ☰**. At the bottom it shows **Your account ID**. Copy it.
3. In Firebase: **Firestore → Start collection**. Collection ID `admins`, Document ID = your account ID, add a field `owner` (boolean) = `true`, then Save.
4. Reload the site. Tap the Home logo 8 times quickly to open the owner page.

## Free limits to know
- **Firestore:** 50,000 reads and 20,000 writes per day, 1 GB stored.
- **Cloudinary:** 25 credits a month. One credit is about 1 GB stored or 1 GB of video watched. Video uses this fastest.
- **Gemini (AI checks):** free, with a limit on checks per minute.

## Notes
- Profiles from the version inside Claude don't move over by themselves. People create their account again here.
- Deleting a post or an account removes it from How2Fish. The photo or video file stays in Cloudinary until you delete it there.
- The same `index.html` still works inside Claude. There, `config.js` and `web.js` simply aren't used.
