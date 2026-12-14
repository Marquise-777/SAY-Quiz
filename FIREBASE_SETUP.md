# SAY Quiz – Setup Guide

Firebase setup, running the app locally, and deploying it to Vercel. Plan about 15 minutes.

---

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. Click **Create a project** (or **Add project**) and name it, e.g. `say-zonuam-quiz`.
3. Google Analytics is not needed, so you can turn it **off**. Click **Create project**.

You stay on the free **Spark** plan, so no credit card is needed.

## 2. Create the Firestore database

1. In the left menu: **Build → Firestore Database → Create database**.
2. Location: choose one close to you (e.g. `asia-south1 (Mumbai)`). You can't change it later.
3. Choose **Start in production mode** → **Create**.

## 3. Turn on admin login (Authentication)

1. Left menu: **Build → Authentication → Get started**.
2. **Sign-in method** tab → **Email/Password** → **Enable** the first switch → **Save**.
3. **Users** tab → **Add user** → enter the admin email and a strong password → **Add user**.
   (Add one user for each person who will manage the quiz.)

## 4. Set the security rules

These rules let everyone *read* questions and members, but only your admin email(s) can *change* them.

1. Open `firestore.rules` in this project and replace `admin@example.com` with the admin email(s) from step 3:
   ```
   request.auth.token.email in ['youradmin@gmail.com', 'secondadmin@gmail.com'];
   ```
2. In Firebase: **Firestore Database → Rules** tab. Delete what is there, paste the whole content of `firestore.rules`, and click **Publish**.

> Why the email check? Firebase's web key is public, so anyone could create an account. The rule makes sure only *your* listed emails can edit.

## 5. Get the web config keys

1. Click the ⚙️ gear (top left) → **Project settings**.
2. Under **Your apps**, click the **`</>`** (Web) icon. Give it a nickname (e.g. `say-quiz-web`). Leave Hosting unticked. Click **Register app**.
3. You'll see a `firebaseConfig = { apiKey: ..., authDomain: ..., ... }` block. Keep this page open.

## 6. Run the app locally

```bash
cp .env.local.example .env.local
```

Open `.env.local` and copy each value from the `firebaseConfig` block:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=say-zonuam-quiz.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=say-zonuam-quiz
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=say-zonuam-quiz.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abc123
```

Then:

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, go to **Admin**, log in with the user from step 3, and add questions and members.

**Logo:** save your SAY logo as `public/logo.png` and it appears in the sidebar.

## 7. Deploy to Vercel (free)

Yes, the Vercel **Hobby (free)** plan is enough for this app. Firebase Spark (free) covers the database:
50,000 reads per day is plenty for a youth night.

1. Push this folder to a GitHub repository (`.env.local` is git-ignored, so your keys are not uploaded).
2. Go to <https://vercel.com> → sign in with GitHub → **Add New… → Project** → import the repository.
3. Framework is detected as **Next.js**. Open **Environment Variables** and add the **same 6 variables**
   from your `.env.local` (name and value).
4. Click **Deploy**. After about 1 minute you'll get a URL like `https://say-quiz.vercel.app`.
5. **Firebase → Authentication → Settings → Authorized domains → Add domain** → paste your Vercel
   domain (e.g. `say-quiz.vercel.app`). Without this, admin login won't work on the live site.

If you change environment variables later, redeploy from Vercel (**Deployments → ⋯ → Redeploy**).

## How to use it on the night

| Page | Controls |
|---|---|
| **Quiz** | Click an option or press `A`–`D` to select it · `Space` reveals the answer · `←` `→` move between questions · **Shuffle** randomizes the order |
| **Animal Slot** | Press `S` (or the button) to spin |
| **Lucky Member** | Press `S` / `Space` to pick. With "Don't pick the same person twice" ticked, winners are left out of the next draws. The winners list survives a page refresh. |

Tips: press `F11` for fullscreen on the projector, and use the `«` button to hide the left menu.

To change the animals, edit `src/lib/animals.ts`.
