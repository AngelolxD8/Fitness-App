# Gym Log

A phone-friendly workout logger you can host for free and share with friends. Each person signs in with their own email. Their program, in-progress workout, and history stay in their own private Supabase row.

Until you paste your Supabase keys into `js/config.js`, the app still works on the phone that has it open. Nothing is uploaded.

The published homepage is `index.html`. `gym_workout_logger.html` is the same app, so either file is fine to edit as long as you copy the change into the other before you publish.

## What you need

Two free accounts:

1. [Supabase](https://supabase.com) stores the workouts.
2. [GitHub](https://github.com) hosts the website.

Friends never need either account. You send them the website link. They tap **Create an account**.

## 1. Create the database

1. In Supabase, create a new project. Pick a database password and save it somewhere. You will not paste that password into this app.
2. Wait until the project finishes setting up.
3. Open **SQL Editor → New query**.
4. Paste the whole file `supabase/schema.sql` and press **Run**.
5. You should see success, and a `user_data` table under **Table Editor**.

That SQL turns on row security. A signed-in person can read and write only the row whose id matches their account. The public website key cannot read anyone else's workouts.

## 2. Let friends sign up without a confirmation email

1. In Supabase, open **Authentication → Sign In / Providers → Email**.
2. Turn **Confirm email** off if you want friends to start logging as soon as they create an account.
3. Leave **Email** provider enabled.

If you leave confirmation on, they must open the email link before the first sign-in.

## 3. Paste the public keys into the app

1. Open **Project Settings → API**.
2. Copy the **Project URL**.
3. Copy the **anon public** key. Do not copy the `service_role` key. That key bypasses the privacy rules and must never go in the website or in GitHub.
4. Open `js/config.js` and paste them:

```javascript
window.GYMLOG_CONFIG = {
  url: 'https://YOUR-PROJECT.supabase.co',
  anonKey: 'YOUR_ANON_KEY'
};
```

5. Save the file. `js/config.js` is already in this folder, which is where the site loads it from.

The anon key is designed to be visible in the browser. Privacy comes from the SQL rules, not from hiding that key.

## 4. Try it on your computer

From this folder:

```powershell
python -m http.server 5173
```

Open `http://localhost:5173`. Create an account with your email. Log a set and submit it. In Supabase **Table Editor → user_data** you should see one row. Sign in on another browser with the same email and the workout should be there.

Workouts already saved in this browser are copied up the first time you create an account here. A second person's new account on the same browser does not receive that copy.

## 5. Put it on GitHub Pages

The code can be public. The workouts are not in the repository. They stay in Supabase.

1. Create a new **public** repository on GitHub. GitHub Pages on the free plan needs a public repo. Private repos do not get free Pages.
2. Upload this folder, or from the project folder:

```powershell
git init
git add .
git commit -m "Publish Gym Log"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/gym-log.git
git push -u origin main
```

3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Branch: **main**, folder: **/ (root)**. Save.
6. Wait a minute. The site will be `https://YOUR-NAME.github.io/gym-log/`.

## 6. Tell Supabase the site address

1. Supabase → **Authentication → URL Configuration**.
2. Set **Site URL** to your GitHub Pages address, including the trailing path, for example `https://YOUR-NAME.github.io/gym-log/`.
3. Add that same address under **Redirect URLs**.

Send that link to friends. Each person creates their own account. They only see their own log.

On a phone, use the browser menu and **Add to Home Screen**. It opens like an app.

## Notes

- The header says **Saved** when the last change reached your account, **Saving…** while it is uploading, and **This phone** before Supabase is connected.
- Edits are stored on the phone immediately, then uploaded. If you are offline, they upload the next time the phone is online and you open the app.
- Use one phone at a time for the same account while a workout is in progress. The latest save is the one that sticks.
- CSV and JSON export are still in History and Settings.
- Supabase's free project pauses after about a week with no visits. Open the Supabase dashboard and restore the project if the site suddenly cannot sign in. Visiting the site keeps it awake.
- Google Sheets sync was removed. Export CSV if you still want a spreadsheet.

## What your friends do

1. Open the link.
2. Tap **Create an account**.
3. Log workouts.

They do not install anything and they do not see your history.
