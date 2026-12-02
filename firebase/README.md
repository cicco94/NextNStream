# Firebase Hosting

`https://nextnstream.web.app` is served by **Firebase Hosting**, which forwards every request to the
Cloud Run service `nextnstream-frontend` (see `../firebase.json`). Nothing is uploaded to Firebase:
`public/` is intentionally empty (an `index.html` here would be served instead of the app).
