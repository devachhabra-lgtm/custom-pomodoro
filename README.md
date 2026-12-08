# Focus Loop

A customizable Pomodoro / study planner built with HTML, CSS and vanilla JavaScript. It can run locally with browser storage and optionally use Firebase Authentication + Cloud Firestore for Google sign-in and cross-device task sync.

## Features

- **Focus page:** task selector, total-time plan, endless cycle, countdown, progress ring, session counts, pause/skip/stop.
- **Total-time plan:** the total duration includes the breaks between focus sessions. There is no extra break after the final focus session.
- **Tasks page:** create, edit, complete, delete, search and filter study tasks.
- **Settings page:** timer defaults, separate focus/break sounds, theme and study mood.
- **Alarm:** repeating audio pattern for at least 30 seconds, or until dismissed.
- **Local-first:** tasks and preferences are saved in `localStorage`.
- **Optional cloud sync:** Firebase Google Authentication and Firestore.

## Run locally

Because this project uses JavaScript ES modules, serve it from a local web server instead of opening `index.html` directly.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

You can also use VS Code's Live Server extension.

## Deploy with GitHub Pages

1. Create a GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, and this README.
3. Open **Settings → Pages** in the repository.
4. Select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site.

Firebase setup is required only if you want Google sign-in and cross-device cloud sync.

## Enable Google sign-in and cloud task sync

### 1. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Add a **Web app** to the project.
3. Copy its Firebase web configuration.
4. In `app.js`, replace the placeholder values in `FIREBASE_CONFIG` with your config.

Example shape (use your own values):

```js
const FIREBASE_CONFIG = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  appId: "your-app-id"
};
```

The Firebase web config is intended to be used by client-side apps. Do not put service-account private keys or Admin SDK credentials in this repository.

### 2. Enable Google provider

1. Firebase Console → **Authentication** → **Get started**.
2. Open **Sign-in method**.
3. Enable **Google** and save.
4. Under **Authentication → Settings → Authorized domains**, add your GitHub Pages hostname (for example `yourname.github.io`). Also add `localhost` for local testing if needed.

### 3. Create Firestore

1. Firebase Console → **Firestore Database** → **Create database**.
2. Choose a region.
3. For production, use the rules below rather than leaving the database in test mode.

Suggested rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

These rules ensure each signed-in user can read and write only their own `/users/{uid}` document. Review and test security rules before using this for real user data.

### 4. Test

- Open the deployed site.
- Sign in with Google from the Settings page or top-right button.
- Add or edit a task.
- Sign in on another browser/device with the same Google account to load the synced tasks and preferences.

## Data and privacy

- When signed out or Firebase is not configured, data stays in the current browser's local storage.
- When signed in with Firebase configured, tasks and preferences are saved in the user's Firestore document.
- Export a JSON backup from **Settings → Export my tasks and settings**.
- Clearing browser site data can remove the local-only copy. Export backups periodically.

## Notes / limitations

- Keep the tab open and prevent the device from sleeping for reliable browser timer alarms. Browsers can throttle background tabs and cannot guarantee alarms while the device is asleep or the browser is closed.
- The app uses Firebase's browser SDK from Google's CDN, so Firebase-enabled mode requires an internet connection.
- This is a static client-side project. Do not add private server credentials to frontend files.
