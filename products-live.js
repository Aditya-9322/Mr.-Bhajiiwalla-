
(function () {
  const config = {
    apiKey: "AIzaSyAF1I-gqvSYR84G9CTfiQ6OqHcjVjPqt5wY",
    authDomain: "mr-bhajiiwalla.firebaseapp.com",
    projectId: "mr-bhajiiwalla",
    storageBucket: "mr-bhajiiwalla.firebasestorage.app",
    messagingSenderId: "702670193573",
    appId: "1:702670193573:web:370d2f0acc330a5b0f1e4c"
  };

  const WHATSAPP_NUMBER = "919322106072";

  function load(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function start() {
    try {
      if (!window.firebase) {
        await load("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
      }

      if (!firebase.apps.length) {
        firebase.initializeApp(config);
      }

      await load("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js");
      await load("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js");

      const auth = firebase.auth();
      const db = firebase.firestore();

      // LIVE PRODUCTS
      db.collection("products").onSnapshot(snapshot => {
        const container = document.querySelector("#products .cards");
        if (!container) return;

        container.innerHTML = "";

        if (snapshot.empty) {
          container.textContent = "सध्या Products उपलब्ध नाहीत.";
          return;
        }

        snapshot.forEach(doc => {
          const p = doc.data();

          const card = document.createElement("article");
          card.className = "card";

          const emoji = document.createElement("div");
          emoji.className = "emoji";
          emoji.textContent = "🥬";

          const title = document.createElement("h3");
          title.textContent = p.nameMarathi || p.name || "Product";

          const tag = document.createElement("span");
          tag.className = "tag";
          tag.textContent = p.stock === false ? "Out of Stock" : "उपलब्ध";

          const description = document.createElement("p");
          description.textContent = p.stock === false
            ? "सध्या उपलब्ध नाही."
            : "ताजे उत्पादन — रोजच्या वापरासाठी.";

          const price = document.createElement("p");
          price.textContent = "₹" + (p.price || 0) + " / " + (p.unit || "kg");

          const button = document.createElement("a");
          button.className = "btn";
          button.href = "#order";
          button.textContent = p.stock === false ? "उपलब्ध नाही" : "ऑर्डर चौकशी";

          card.append(emoji, tag, title, description, price, button);
          container.appendChild(card);
        });
      }, error => {
        console.error("Products Error:", error);
      });

      // CUSTOMER ORDER
      const form = document.getElementById("order");

      if (form) {
        form.addEventListener("submit", async function (e) {
          e.preventDefault();

          const submitButton = form.querySelector('button[type="submit"]');

          try {
            submitButton.disabled = true;
            submitButton.textContent = "तपासणी सुरू आहे...";

            // Firebase Auth Session तपासा
            const user = await new Promise(resolve => {
              const unsubscribe = auth.onAuthStateChanged(currentUser => {
                unsubscribe();
                resolve(currentUser);
              }, error => {
                unsubscribe();
                resolve(null);
              });
            });

            if (!user) {
  alert(
    "Firebase Login सापडत नाही.\n" +
    "Auth Status: " + auth.currentUser + "\n" +
    "कृपया Account मधून Logout करून पुन्हा Login करा."
  );
  return;
            }
            }

            const name = document.getElementById("name").value.trim();
            const phone = document.getElementById("phone").value.trim();
            const item = document.getElementById("item").value;
            const details = document.getElementById("details").value.trim();

            if (!name || !phone) {
              alert("नाव आणि मोबाईल नंबर भरा.");
              return;
            }

            if (!/^[6-9]\d{9}$/.test(phone)) {
              alert("कृपया योग्य 10 अंकी मोबाईल नंबर भरा.");
              return;
            }

            submitButton.textContent = "ऑर्डर सेव्ह होत आहे...";

            const order = {
              customerId: user.uid,
              customerName: name,
              customerPhone: phone,
              customerEmail: user.email || "",
              item: item,
              details: details,
              status: "Pending",
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            // FIRESTORE मध्ये ऑर्डर सेव्ह
            const result = await db.collection("orders").add(order);

            const message =
              "नमस्कार Mr. Bhajiiwalla! 🥬\n\n" +
              "Order ID: " + result.id + "\n" +
              "नाव: " + name + "\n" +
              "मोबाईल: " + phone + "\n" +
              "उत्पादन: " + item + "\n" +
              "माहिती: " + (details || "-") + "\n\n" +
              "धन्यवाद!";

            alert("तुमची ऑर्डर सेव्ह झाली! Order ID: " + result.id);

            // WHATSAPP OPEN
            window.location.assign(
              "https://wa.me/" + WHATSAPP_NUMBER +
              "?text=" + encodeURIComponent(message)
            );

          } catch (error) {
            console.error("ORDER ERROR:", error);
            alert("ऑर्डर सेव्ह झाली नाही: " + error.message);
          } finally {
            submitButton.disabled = false;
            submitButton.textContent = "WhatsApp वर ऑर्डर पाठवा ↗";
          }
        });
      }

    } catch (error) {
      console.error("Firebase Error:", error);
      alert("Website connection error: " + error.message);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

 
