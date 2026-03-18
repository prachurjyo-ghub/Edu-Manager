# Fix "Student login blocked by database rules"

Student login needs **read access** on the `students` collection for users who are not signed in (so the login page can look up a student by email). Apply one of the options below.

---

## Option A: Paste rules in Firebase Console (recommended)

1. Open **[Firebase Console](https://console.firebase.google.com)** → select your project.
2. Go to **Firestore Database** → **Rules** tab.
3. Replace the entire rules with the contents of **`firestore.rules`** in this folder (or copy the snippet below).
4. Click **Publish**.

**Minimal change** (if you already have other rules): add or update the `students` block so it looks like this:

```
match /students/{studentId} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

So **unauthenticated users can read** `students` (for login), and **only signed-in admins** can create/update/delete students.

---

## Option B: Deploy with Firebase CLI

1. Install CLI: `npm install -g firebase-tools`
2. Log in: `firebase login`
3. From this project folder: `firebase use <your-project-id>` (if not already set)
4. Deploy only Firestore rules:  
   `firebase deploy --only firestore:rules`

`firebase.json` in this project already points to `firestore.rules`.

---

After publishing, try student login again; the "blocked by database rules" message should go away.
