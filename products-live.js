
(function () {
  const config = {
    apiKey: "AIzaSyCrvVRji5mACS7ZJ6WQ4UBeYl-_zyM1rHE",
    authDomain: "mr-bhajiiwalla.firebaseapp.com",
    projectId: "mr-bhajiiwalla",
    storageBucket: "mr-bhajiiwalla.firebasestorage.app",
    messagingSenderId: "702670193573",
    appId: "1:702670193573:web:370d2f0acc330a5b0f1e4c"
  };

  const WHATSAPP_NUMBER = "919322106072";

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Firebase script load failed"));
      document.head.appendChild(script);
    });
  }

  async function start() {
    try {
      if (!window.firebase) {
        await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
      }

      if (!firebase.apps.length) firebase.initializeApp(config);

      if (!firebase.auth) {
        await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js");
      }

      if (!firebase.firestore) {
        await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js");
      }

      const auth = firebase.auth();
      const db = firebase.firestore();

      // Wait until Firebase restores the saved login session
      const authReady = new Promise((resolve, reject) => {
        let unsubscribe = null;
        unsubscribe = auth.onAuthStateChanged(
          user => {
            if (unsubscribe) unsubscribe();
            console.log("AUTH RESTORED:", user ? user.uid : "Not logged in");
            resolve(user);
          },
          error => {
            if (unsubscribe) unsubscribe();
            reject(error);
          }
        );
      });
      // AUTO LOAD SAVED ADDRESS WHEN WEBSITE OPENS
authReady.then(async user => {
  if (!user) return;

  try {
    const customerDoc = await db.collection("customers")
      .doc(user.uid).get();

    if (customerDoc.exists) {
      const savedAddress = customerDoc.data().address || "";
      const addressField = document.getElementById("address");

      if (addressField && !addressField.value.trim()) {
        addressField.value = savedAddress;
      }
    }
  } catch (error) {
    console.log("Auto Address Error:", error);
  }
});
      let latestProductsSnapshot = null;

      function renderProducts(snapshot) {
        latestProductsSnapshot = snapshot;

        const container = document.querySelector("#products .cards");
        if (!container) return;

        container.innerHTML = "";

        if (snapshot.empty) {
          container.textContent = "सध्या Products उपलब्ध नाहीत.";
          return;
        }

        const searchText = (
          document.getElementById("productSearch")?.value || ""
        ).trim().toLowerCase();

        const selectedCategory =
          document.getElementById("categoryFilter")?.value || "all";

        let visibleCount = 0;

        snapshot.forEach(doc => {
          const p = doc.data();

          const productName =
            `${p.name || ""} ${p.nameMarathi || ""}`.toLowerCase();

          const matchesSearch = productName.includes(searchText);

          const matchesCategory =
            selectedCategory === "all" ||
            (p.category || "") === selectedCategory;

          if (!matchesSearch || !matchesCategory) return;

          visibleCount++;

          const card = document.createElement("article");
          card.className = "card";

          const emoji = document.createElement("div");
          emoji.className = "emoji";

          const productImage = document.createElement("img");

          if (p.imageUrl) {
            productImage.src = p.imageUrl;
          } else {
            const name = productName;

            if (name.includes("टोमॅटो") || name.includes("tomato")) {
              productImage.src = "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=85";
            } else if (name.includes("बटाटा") || name.includes("potato")) {
              productImage.src = "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=85";
            } else if (name.includes("कांदा") || name.includes("onion")) {
              productImage.src = "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=700&q=85";
            } else if (name.includes("गाजर") || name.includes("carrot")) {
              productImage.src = "https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=700&q=85";
            } else if (name.includes("काकडी") || name.includes("cucumber")) {
              productImage.src = "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=700&q=85";
            } else if (name.includes("फ्लॉवर") || name.includes("cauliflower")) {
              productImage.src = "https://images.unsplash.com/photo-1568584711075-3d021a7c3b6a?auto=format&fit=crop&w=700&q=85";
            } else {
              productImage.src = "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=700&q=85";
            }
          }

          productImage.alt = p.nameMarathi || p.name || "Fresh Vegetables";
          productImage.loading = "lazy";
          productImage.style.display = "block";
          productImage.style.opacity = "1";
          productImage.onerror = function () {
            productImage.style.display = "none";
            emoji.textContent = "🥬";
          };

          emoji.appendChild(productImage);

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

          
          const cartItem = cart.find(item => item.id === doc.id);

          const cartControls = document.createElement("div");
          cartControls.className = "product-quantity-control";

          if (p.stock === false) {
            cartControls.textContent = "सध्या उपलब्ध नाही";
          } else if (cartItem) {
            const minus = document.createElement("button");
            minus.textContent = "−";
            minus.onclick = () => {
              changeQty(doc.id, -1);
              renderProducts(latestProductsSnapshot);
            };

            const quantity = document.createElement("span");
            quantity.textContent = cartItem.qty;

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.onclick = () => {
              addToCart({
                id: doc.id,
                name: p.nameMarathi || p.name || "Product",
                price: Number(p.price || 0),
                unit: p.unit || "kg"
              });
              renderProducts(latestProductsSnapshot);
            };

            cartControls.append(minus, quantity, plus);
          } else {
            const addButton = document.createElement("button");
            addButton.className = "btn";
            addButton.textContent = "🛒 Add to Cart";

            addButton.onclick = () => {
              addToCart({
                id: doc.id,
                name: p.nameMarathi || p.name || "Product",
                price: Number(p.price || 0),
                unit: p.unit || "kg"
              });
              renderProducts(latestProductsSnapshot);
            };

            cartControls.appendChild(addButton);
          }
          

        card.append(emoji, tag, title, description, price, cartControls);
          container.appendChild(card);
        });

        if (visibleCount === 0) {
          container.textContent = "तुमच्या शोधानुसार Products मिळाले नाहीत.";
        }
      }

      db.collection("products").onSnapshot(snapshot => {
        renderProducts(snapshot);
      }, error => console.error("Products Error:", error));

      document.getElementById("productSearch")?.addEventListener("input", () => {
        if (latestProductsSnapshot) renderProducts(latestProductsSnapshot);
      });

      document.getElementById("categoryFilter")?.addEventListener("change", () => {
        if (latestProductsSnapshot) renderProducts(latestProductsSnapshot);
      });
      
      document.querySelectorAll(".category-chip").forEach(button => {
        button.addEventListener("click", () => {
          const category = button.dataset.category;
          const filter = document.getElementById("categoryFilter");

          if (filter) {
            filter.value = category;
            filter.dispatchEvent(new Event("change"));
          }

          document.querySelectorAll(".category-chip").forEach(chip => {
            chip.classList.remove("active");
          });

          button.classList.add("active");
        });
      });
      
    
      // ORDER FORM
      const form = document.getElementById("order");
      if (!form) return;

      form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton && submitButton.disabled) return;

        try {
          if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Login तपासत आहे...";
          }

          // Wait for Firebase session restoration
          const user = await authReady;

          if (!user) {
            alert("ऑर्डर करण्यासाठी आधी Login करा.");
            window.location.href = "/account.html";
            return;
          }
// LOAD SAVED CUSTOMER ADDRESS
try {
  const customerDoc = await db.collection("customers")
    .doc(user.uid).get();

  if (customerDoc.exists) {
    const customerData = customerDoc.data();
    const addressField = document.getElementById("address");

    if (addressField && !addressField.value.trim()) {
      addressField.value = customerData.address || "";
    }
  }
} catch (error) {
  console.log("Saved Address Load Error:", error);
}
          const name = document.getElementById("name").value.trim();
          const phone = document.getElementById("phone").value.trim();
          const address = document.getElementById("address").value.trim();
          const item = document.getElementById("item").value;
          const details = document.getElementById("details").value.trim();
          const cashbackInput = document.getElementById("cashbackPoints");

const cashbackRequestedPoints = Number(
  cashbackInput ? cashbackInput.value || 0 : 0
);
          if (
  !Number.isInteger(cashbackRequestedPoints) ||
  cashbackRequestedPoints < 0
) {
  alert("योग्य Cashback Points टाका.");
  return;
          }
          if (!name || !phone || !address) {
  alert("नाव, मोबाईल नंबर आणि Delivery Address भरा.");
  return;
          }

          if (!/^[6-9][0-9]{9}$/.test(phone)) {
            alert("योग्य 10 अंकी मोबाईल नंबर भरा.");
            return;
          }

          if (submitButton) submitButton.textContent = "ऑर्डर सेव्ह होत आहे...";

          const orderData = {
            customerId: user.uid,
            customerName: name,
            customerPhone: phone,
            deliveryAddress: address,
            customerEmail: user.email || "",
            item: item,
            details: details,
            cashbackRequestedPoints: cashbackRequestedPoints,
            status: "Pending",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          };

          const orderRef = await db.collection("orders").add(orderData);

          const message =
            "नमस्कार Mr. Bhajiiwalla! 🥦\n\n" +
            "नवीन ऑर्डर\n" +
            "Order ID: " + orderRef.id + "\n" +
            "नाव: " + name + "\n" +
            "मोबाईल: " + phone + "\n" +
            "उत्पादन: " + item + "\n" +
            "माहिती: " + (details || "-") + "\n\n" +
            "धन्यवाद!";

          alert("ऑर्डर यशस्वीरीत्या सेव्ह झाली!\nOrder ID: " + orderRef.id);

          window.location.href =
            "https://wa.me/" + WHATSAPP_NUMBER +
            "?text=" + encodeURIComponent(message);

        } catch (error) {
          console.error("Order Error:", error);
          alert("ऑर्डर सेव्ह झाली नाही.\n" + error.message);
        } finally {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "WhatsApp वर ऑर्डर पाठवा ↗";
          }
        }
      });

    } catch (error) {
      console.error("Website Firebase Error:", error);
      alert("Website Error: " + error.message);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
