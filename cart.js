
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

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = total.toFixed(2);
  document.getElementById("modalTotal").textContent = total.toFixed(2);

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

document.addEventListener("DOMContentLoaded", renderCart);
