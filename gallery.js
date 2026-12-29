(() => {
  const status = document.getElementById("galleryStatus");
  const gallery = document.getElementById("gallery");
  try {
    if (!window.FIREBASE_CONFIG || window.FIREBASE_CONFIG.apiKey.startsWith("YOUR_")) {
      throw new Error("Add your Firebase Web App configuration in firebase-config.js.");
    }
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    firebase.auth().signInAnonymously().then(user => {
      const ref = firebase.database().ref(`users/${user.user.uid}/photos`).orderByChild("createdAt").limitToLast(50);
      ref.on("value", snap => {
        gallery.replaceChildren();
        const items = [];
        snap.forEach(child => items.push({id:child.key, ...child.val()}));
        items.reverse();
        if (!items.length) status.textContent = "No photos saved yet.";
        else status.textContent = `${items.length} recent photo(s).`;
        for (const item of items) {
          if (!item.image) continue;
          const card = document.createElement("article");
          card.className = "photo-card";
          const img = document.createElement("img");
          img.src = item.image; img.alt = "Saved selfie"; img.loading = "lazy";
          const date = document.createElement("p");
          date.textContent = item.createdAt ? new Date(item.createdAt).toLocaleString() : "Date unavailable";
          card.append(img, date);
          gallery.append(card);
        }
      }, err => status.textContent = `Gallery error: ${err.message}`);
    }).catch(err => status.textContent = `Firebase sign-in error: ${err.message}`);
  } catch (e) { status.textContent = e.message; }
})();
