# Mouth Expression Selfie + Firebase Gallery

Plain HTML, CSS and JavaScript. The page requests camera permission only after a clear consent notice. It keeps the camera preview hidden but shows a persistent camera-active notice. At playback time 00:08 it captures one low-quality JPEG, uploads its Base64 data URL to the signed-in user's Firebase Realtime Database path, and shows the selfie after the guide video ends.

## 1. Add the guide video

Place your own short video in this folder and name it `mouth-expression.mp4`. It should demonstrate left, middle, then right mouth expressions and be long enough to reach 8 seconds.

## 2. Configure Firebase

1. Create a Firebase project and register a Web App.
2. Enable **Authentication > Sign-in method > Anonymous**.
3. Create a **Realtime Database**.
4. Copy the web app config into `firebase-config.js`.
5. Publish `database.rules.json` as your Realtime Database rules.

The gallery is private per anonymous Firebase UID: each browser profile sees only photos uploaded under its own UID. Clearing browser site data may create a new anonymous UID, so old photos won't appear in that new profile. Do not change the rules to public read/write.

## 3. Run on HTTPS

Camera and Firebase auth need a secure context. Use HTTPS hosting (for example GitHub Pages) or localhost for development.

## Data format

Each photo is stored at `users/{uid}/photos/{pushId}` with `image` (Base64 JPEG data URL), `createdAt`, and `mimeType`. The client resizes to at most 480px wide and encodes at JPEG quality 0.38.

## Notes

Realtime Database is being used because you requested Base64 data URLs in Firebase. For a large gallery, Firebase Storage is a better place for image bytes, with only download URLs and metadata in Realtime Database. Anonymous authentication protects each user's path from other users under the included rules, but users who clear site data may lose access to their previous anonymous account.


## Project configuration note

The supplied Firebase Web App values are already inserted in `firebase-config.js`.
The supplied config did not include `databaseURL`. Copy the exact Realtime Database URL
from Firebase Console > Realtime Database into `databaseURL` before running. Do not guess
the URL because regional databases can use different hostnames.


Realtime Database URL has now been filled in: `https://photo-965c5-default-rtdb.firebaseio.com/`.
