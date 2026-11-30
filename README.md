# Eventora

Eventora is a Dhaka-focused event venue discovery and booking platform built with HTML, CSS, vanilla JavaScript, Firebase Authentication, Cloud Firestore and Firebase Storage.

## Run locally

Serve the project through a local HTTP server. Do not open the pages using `file://`, because ES modules and Firebase require HTTP.

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Firebase setup

1. Create a Firebase project.
2. Enable Email/Password, Google, Cloud Firestore and Firebase Storage.
3. Copy the Web App configuration into `js/firebase/config.js`.
4. Add `localhost` and the deployed hosting domain to Firebase Authentication authorized domains.
5. Deploy the rules and indexes:

```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage
```

6. Create the first administrator using Firebase Console or trusted backend administration. The public registration form only creates `organizer` or `owner` roles.

## Google Maps

To enable interactive venue maps, add a restricted Google Maps JavaScript API key through the public configuration you choose for this project. Restrict the key by HTTP referrer and required APIs. The application will not treat Google Places results as verified bookable listings.

## Structure

- `index.html`, public and discovery pages
- `css/` shared design system and responsive styles
- `js/app.js` sample data and common interactions
- `js/firebase/` Firebase configuration, authentication and dashboard protection
- `organizer/`, `owner/` and `admin/` dashboards
- `firestore.rules`, `storage.rules`, and Firestore indexes
