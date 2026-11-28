(function () {
  const config = {
    apiKey: "AIzaSyAF1I-gqvSYR84G9CTfiQ6oHcjVjPqt5wY",
    authDomain: "mr-bhajiiwalla.firebaseapp.com",
    projectId: "mr-bhajiiwalla",
    storageBucket: "mr-bhajiiwalla.firebasestorage.app",
    messagingSenderId: "702670193573",
    appId: "1:702670193573:web:370d2f0acc330a5b0f1e4c"
  };

  const load = src => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });

  async function start() {
    try {
      await load("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
      await load("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js");

      if (!firebase.apps.length) firebase.initializeApp(config);

      firebase.firestore().collection("products").onSnapshot(snapshot => {
        const container = document.querySelector("#products .cards");
        if (!container) return;

        if (snapshot.empty) {
          container.innerHTML = "<p>सध्या Products उपलब्ध नाहीत.</p>";
          return;
        }

        container.innerHTML = "";

        snapshot.forEach(doc => {
          const p = doc.data();
          const card = document.createElement("article");
          card.className = "card";

          const title = document.createElement("h3");
          title.textContent = p.nameMarathi || p.name || "Product";

          const tag = document.createElement("span");
          tag.className = "tag";
          tag.textContent = p.stock === false ? "Out of Stock" : "उपलब्ध";

          const price = document.createElement("p");
          price.textContent = "₹" + (p.price || 0) + " / " + (p.unit || "kg");

          const description = document.createElement("p");
          description.textContent = p.stock === false
            ? "सध्या उपलब्ध नाही."
            : "ताजे उत्पादन — रोजच्या वापरासाठी.";

          const button = document.createElement("a");
          button.className = "btn";
          button.href = "#order";
          button.textContent = p.stock === false ? "उपलब्ध नाही" : "ऑर्डर चौकशी";

          const emoji = document.createElement("div");
          emoji.className = "emoji";
          emoji.textContent = "🥬";

          card.append(emoji, tag, title, description, price, button);
          container.appendChild(card);
        });
      });
    } catch (error) {
      console.error("Firebase Error:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
