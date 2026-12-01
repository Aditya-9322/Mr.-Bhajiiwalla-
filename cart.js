
let cart = JSON.parse(localStorage.getItem("mbCart") || "[]");

function saveCart() {
  localStorage.setItem("mbCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  alert(product.name + " Cart मध्ये जोडले!");
}

function changeQty(id, change) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    cart = cart.filter(p => p.id !== id);
  }

  saveCart();
}

function removeItem(id) {
  cart = cart.filter(p => p.id !== id);
  saveCart();
}

function renderCart() {
  const count = cart.reduce((sum, p) => sum + p.qty, 0);
     const total = cart.reduce((sum, p) => sum + p.price * p.qty, 0);
  const delivery = total === 0 || total >= 199 ? 0 : 15;
  const grandTotal = total + delivery;

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = grandTotal.toFixed(2);
  document.getElementById("cartSubtotal").textContent = total.toFixed(2);
  document.getElementById("deliveryCharge").textContent =
    delivery === 0 ? "FREE" : delivery.toFixed(2);
  document.getElementById("modalTotal").textContent = grandTotal.toFixed(2); 
  const area = document.getElementById("cartItems");
  area.innerHTML = "";

  if (cart.length === 0) {
    area.textContent = "तुमची Cart रिकामी आहे.";
    return;
  }

  cart.forEach(item => {
    const div = document.createElement("div");
    div.style.cssText = "padding:12px 0;border-bottom:1px solid #ddd";

    const name = document.createElement("b");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = "₹" + item.price + " × " + item.qty;

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.onclick = () => changeQty(item.id, -1);

    const qty = document.createElement("span");
    qty.textContent = " " + item.qty + " ";

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => changeQty(item.id, 1);

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.style.background = "#b42318";
    remove.onclick = () => removeItem(item.id);

    div.append(name, price, minus, qty, plus, remove);
    area.appendChild(div);
  });
}

function openCart() {
  document.getElementById("cartModal").style.display = "block";
  renderCart();
}

function closeCart() {
  document.getElementById("cartModal").style.display = "none";
}
async function checkoutCart() {
  if (cart.length === 0) {
    alert("तुमची Cart रिकामी आहे. आधी Products Add करा.");
    return;
  }

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
let address = document.getElementById("address").value.trim();

  const cashbackInput = document.getElementById("cashbackPoints");
  const cashbackRequestedPoints = Number(
    cashbackInput ? cashbackInput.value || 0 : 0
  );

  if (!name || !phone) {
  alert("कृपया नाव आणि मोबाईल नंबर भरा.");
    closeCart();
    document.getElementById("order").scrollIntoView({
      behavior: "smooth"
    });
    return;
  }

  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    alert("योग्य 10 अंकी मोबाईल नंबर भरा.");
    return;
  }

  if (
    !Number.isInteger(cashbackRequestedPoints) ||
    cashbackRequestedPoints < 0
  ) {
    alert("योग्य Cashback Points टाका.");
    return;
  }

  const checkoutButton = document.querySelector(
    '#cartModal button[onclick="checkoutCart()"]'
  );

  try {
    if (checkoutButton) {
      checkoutButton.disabled = true;
      checkoutButton.textContent = "ऑर्डर सेव्ह होत आहे...";
    }

    // Firebase तयार होण्याची वाट पाहा
    let attempts = 0;

    while (
      (!window.firebase ||
        !firebase.auth ||
        !firebase.firestore ||
        !firebase.apps.length) &&
      attempts < 50
    ) {
      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
    }

    if (
      !window.firebase ||
      !firebase.auth ||
      !firebase.firestore ||
      !firebase.apps.length
    ) {
      throw new Error("Firebase Connect झाले नाही. पुन्हा प्रयत्न करा.");
    }

    const auth = firebase.auth();
    const db = firebase.firestore();

    // Login तपासा
    const user = await new Promise((resolve, reject) => {
      const unsubscribe = auth.onAuthStateChanged(
        currentUser => {
          unsubscribe();
          resolve(currentUser);
        },
        error => {
          unsubscribe();
          reject(error);
        }
      );
    });

    if (!user) {
      alert("ऑर्डर करण्यासाठी आधी Login करा.");
      window.location.href = "/account.html";
      return;
    }
// LOAD SAVED ADDRESS FOR CART
try {
  const customerDoc = await db.collection("customers")
    .doc(user.uid).get();

  if (!address && customerDoc.exists) {
    address = customerDoc.data().address || "";
    document.getElementById("address").value = address;
  }
} catch (error) {
  console.log("Saved Address Error:", error);
}
    if (!address) {
  alert("कृपया Delivery Address भरा किंवा Profile मध्ये Save करा.");
  closeCart();
  document.getElementById("order").scrollIntoView({
    behavior: "smooth"
  });
  return;
    }
        const total = cart.reduce(
      (sum, p) => sum + p.price * p.qty,
      0
    );
    const delivery = total === 0 || total >= 199 ? 0 : 15;
    const grandTotal = total + delivery;

    const cartDetails = cart.map(p =>
      `${p.name} - ${p.qty} ${p.unit} × ₹${p.price} = ₹${(
        p.price * p.qty
      ).toFixed(2)}`
    ).join("\n");
const orderedProducts = cart.map(p => ({
  id: p.id,
  name: p.name,
  price: Number(p.price),
  unit: p.unit,
  qty: Number(p.qty)
}));
    const orderData = {
      customerId: user.uid,
      customerName: name,
      customerPhone: phone,
      deliveryAddress: address,
      customerEmail: user.email || "",
      item: "Shopping Cart Order",
      products: orderedProducts,
      details: cartDetails +
  "\n\nSubtotal: ₹" + total.toFixed(2) +
  "\nDelivery Charge: ₹" + delivery.toFixed(2) +
  "\nGrand Total: ₹" + grandTotal.toFixed(2),
deliveryCharge: delivery,
cartSubtotal: total,
grandTotal: grandTotal,
      cashbackRequestedPoints: cashbackRequestedPoints,
      status: "Pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    const orderRef = await db.collection("orders").add(orderData);

    const message =
      "नमस्कार Mr. Bhajiiwalla! 🥦\n\n" +
      "नवीन Cart Order 🛒\n" +
      "Order ID: " + orderRef.id + "\n" +
      "नाव: " + name + "\n" +
      "मोबाईल: " + phone + "\n" +
      "पत्ता: " + address + "\n\n" +
      "Products:\n" + cartDetails + "\n\n" +
      "Subtotal: ₹" + total.toFixed(2) + "\n" +
"Delivery: " + (delivery === 0 ? "FREE" : "₹" + delivery) + "\n" +
"Grand Total: ₹" + grandTotal.toFixed(2) + "\n" +
      "Cashback Points वापरण्याची विनंती: " +
      cashbackRequestedPoints + "\n\n" +
      "धन्यवाद!";

    localStorage.removeItem("mbCart");
    cart = [];

    alert("तुमची ऑर्डर यशस्वीरीत्या सेव्ह झाली! 🎉\nOrder ID: " + orderRef.id);

    window.location.href =
      "https://wa.me/919322106072?text=" +
      encodeURIComponent(message);

  } catch (error) {
    console.error("Cart Checkout Error:", error);
    alert("ऑर्डर सेव्ह झाली नाही.\n" + error.message);
  } finally {
    if (checkoutButton) {
      checkoutButton.disabled = false;
      checkoutButton.textContent = "✅ Proceed to Checkout";
    }
  }
}
document.addEventListener("DOMContentLoaded", renderCart);
