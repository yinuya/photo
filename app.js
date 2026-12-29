(() => {
  const $ = id => document.getElementById(id);
  const consent = $("consent"), start = $("start");
  const camera = $("camera"), guide = $("guide"), canvas = $("canvas");
  let stream = null, captured = false, dataUrl = null, capturePromise = null;

  consent.addEventListener("change", () => start.disabled = !consent.checked);

  start.addEventListener("click", async () => {
    if (!consent.checked) return;
    start.disabled = true;
    $("setupStatus").textContent = "Requesting camera permission…";
    try {
      if (!window.FIREBASE_CONFIG || window.FIREBASE_CONFIG.apiKey.startsWith("YOUR_")) {
        throw new Error("Add your Firebase Web App configuration in firebase-config.js first.");
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera requires HTTPS or localhost and a supported browser.");
      }
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      await firebase.auth().signInAnonymously();

      stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
      camera.srcObject = stream;
      await camera.play();
      $("intro").classList.add("hidden");
      $("playerPanel").classList.remove("hidden");
      guide.currentTime = 0;
      await guide.play();
      $("captureStatus").textContent = "Camera is active. One photo will be captured at 00:08.";
    } catch (e) {
      $("setupStatus").textContent = e.message || "Could not start. Check Firebase setup and camera permission.";
      start.disabled = false;
      stopCamera();
    }
  });

  guide.addEventListener("timeupdate", () => {
    if (!captured && guide.currentTime >= 8) {
      captured = true;
      capturePromise = captureAndUpload();
    }
  });

  async function captureAndUpload() {
    try {
      if (!stream || camera.readyState < 2) throw new Error("Camera frame is not ready.");
      const w = camera.videoWidth || 640, h = camera.videoHeight || 480;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d", {alpha:false});
      ctx.translate(w, 0); ctx.scale(-1, 1);
      ctx.drawImage(camera, 0, 0, w, h);
      // Low JPEG quality and reduced dimensions keep the Base64 payload small.
      const maxW = 480, scale = Math.min(1, maxW / w);
      const out = document.createElement("canvas");
      out.width = Math.round(w * scale); out.height = Math.round(h * scale);
      out.getContext("2d").drawImage(canvas, 0, 0, out.width, out.height);
      dataUrl = out.toDataURL("image/jpeg", 0.38);
      $("captureStatus").textContent = "Selfie captured. Uploading securely to your Firebase gallery…";
      $("selfie").src = dataUrl;
      $("download").href = dataUrl;

      const uid = firebase.auth().currentUser.uid;
      const ref = firebase.database().ref(`users/${uid}/photos`).push();
      await ref.set({ image:dataUrl, createdAt:firebase.database.ServerValue.TIMESTAMP, mimeType:"image/jpeg" });
      $("captureStatus").textContent = "Upload complete. Your photo is saved in your private gallery.";
      $("uploadStatus").textContent = "Saved to your Firebase account.";
    } catch (e) {
      $("captureStatus").textContent = `Photo/upload error: ${e.message}`;
      $("uploadStatus").textContent = "The photo could not be uploaded. Check Firebase setup and database rules.";
    }
  }

  guide.addEventListener("ended", async () => {
    if (capturePromise) await capturePromise;
    $("playerPanel").classList.add("hidden");
    $("resultPanel").classList.remove("hidden");
    if (!dataUrl) {
      $("resultTitle").textContent = "No photo available";
      $("selfie").removeAttribute("src");
      $("download").removeAttribute("href");
    }
    stopCamera();
  });

  $("restart").addEventListener("click", () => {
    stopCamera();
    guide.pause(); guide.currentTime = 0;
    dataUrl = null; captured = false; capturePromise = null;
    $("selfie").removeAttribute("src");
    $("resultPanel").classList.add("hidden");
    $("intro").classList.remove("hidden");
    consent.checked = false; start.disabled = true;
    $("setupStatus").textContent = "";
  });

  function stopCamera() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; camera.srcObject = null;
  }
  window.addEventListener("pagehide", stopCamera);
})();
