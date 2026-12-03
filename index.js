const products = [
  { id: 1, name: "Sculpted Ceramic Vase", category: "Home", price: 38, image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=80", desc: "Hand-finished stoneware in a natural glaze." },
  { id: 2, name: "Everyday Canvas Tote", category: "Carry", price: 28, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80", desc: "A sturdy cotton carry-all for everyday." },
  { id: 3, name: "Linen Cushion Cover", category: "Home", price: 32, image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=80", desc: "Relaxed texture in a warm neutral shade." },
  { id: 4, name: "Minimal Table Lamp", category: "Objects", price: 64, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80", desc: "A quiet statement for your favourite corner." },
  { id: 5, name: "Oak Serving Board", category: "Home", price: 42, image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=700&q=80", desc: "Natural wood grain for everyday hosting." },
  { id: 6, name: "Weekend Crossbody", category: "Carry", price: 54, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80", desc: "A versatile silhouette for days on the move." },
  { id: 7, name: "Textured Coffee Cup", category: "Objects", price: 18, image: "https://images.unsplash.com/photo-1514228742587-6b1558f?auto=format&fit=crop&w=700&q=80", desc: "A little upgrade to your daily ritual." },
  { id: 8, name: "Woven Storage Basket", category: "Home", price: 36, image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=700&q=80", desc: "Useful storage with a tactile finish." }
];

let category = "All", query = "", sort = "featured";

// Load cart from localStorage so it persists on refresh
let cart = JSON.parse(localStorage.getItem("shopease_cart")) || {};

const $ = id => document.getElementById(id);
const money = n => "$" + n.toFixed(2);

function saveCart() {
  localStorage.setItem("shopease_cart", JSON.stringify(cart));
}

function render() {
  let list = products.filter(p => 
    (category === "All" || p.category === category) && 
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);

  $("products").innerHTML = list.map(p => `
    <article class="product">
      <div>
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
      </div>
      <div>
        <p class="price">${money(p.price)}</p>
        <button data-add="${p.id}">Add to bag +</button>
      </div>
    </article>
  `).join("");

  $("empty").hidden = list.length > 0;
}

function updateCart() {
  let count = Object.values(cart).reduce((a, b) => a + b, 0);
  $("count").textContent = count;
  
  let entries = products.filter(p => cart[p.id]);
  $("cart-items").innerHTML = entries.length ? entries.map(p => `
    <div class="cart-row">
      <span>${p.name} × ${cart[p.id]}</span>
      <span>${money(p.price * cart[p.id])} <button data-remove="${p.id}" aria-label="Remove ${p.name}">×</button></span>
    </div>
  `).join("") : "<p>Your bag is empty.</p>";

  let subtotal = entries.reduce((s, p) => s + p.price * cart[p.id], 0);
  $("subtotal").textContent = money(subtotal);
  saveCart();
}

function toast(msg) {
  let t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

// Event Listeners
document.addEventListener("click", e => {
  let add = e.target.closest("[data-add]");
  if (add) {
    let id = +add.dataset.add;
    cart[id] = (cart[id] || 0) + 1;
    updateCart();
    toast("Added to your bag");
  }

  let remove = e.target.closest("[data-remove]");
  if (remove) {
    delete cart[+remove.dataset.remove];
    updateCart();
  }

  let cat = e.target.closest("[data-category]");
  if (cat) {
    category = cat.dataset.category;
    document.querySelectorAll(".categories button").forEach(b => b.classList.remove("active"));
    cat.classList.add("active");
    render();
    $("shop").scrollIntoView({ behavior: "smooth" });
  }
});

$("search").addEventListener("input", e => {
  query = e.target.value;
  render();
});

$("sort").addEventListener("change", e => {
  sort = e.target.value;
  render();
});

$("open-cart").addEventListener("click", () => $("cart").classList.add("open"));
$("close-cart").addEventListener("click", () => $("cart").classList.remove("open"));

// Mobile Hamburger toggle
$("hamburger").addEventListener("click", () => {
  $("nav-menu").classList.toggle("open");
});

// Checkout Modal triggers
$("checkout-btn").addEventListener("click", () => {
  if (Object.keys(cart).length === 0) {
    toast("Your bag is empty!");
    return;
  }
  $("checkout-modal").hidden = false;
  $("cart").classList.remove("open");
});

$("close-modal").addEventListener("click", () => {
  $("checkout-modal").hidden = true;
});

$("checkout-form").addEventListener("submit", e => {
  e.preventDefault();
  $("checkout-modal").hidden = true;
  cart = {};
  updateCart();
  toast("Order placed successfully! 🎉");
});

$("year").textContent = new Date().getFullYear();
render();
updateCart();
