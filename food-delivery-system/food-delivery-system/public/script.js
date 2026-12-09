const API = "/api";
let token = localStorage.getItem("foodieToken") || "";
let selectedRestaurant = "";

function headers() {
  const h = { "Content-Type": "application/json" };
  if (token) h.Authorization = "Bearer " + token;
  return h;
}
async function request(url, options = {}) {
  const response = await fetch(API + url, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function notify(text, error = false) {
  const el = document.getElementById("message");
  el.textContent = text;
  el.style.background = error ? "#ffe2e2" : "#e2f6e9";
}
function showSection(id) {
  document.querySelectorAll("main .panel").forEach(p => p.style.display = "none");
  document.getElementById(id).style.display = "block";
  if (id === "restaurants") loadRestaurants();
  if (id === "cart") loadCart();
  if (id === "orders") loadOrders();
}
async function register(e) {
  e.preventDefault();
  try {
    await request("/users/register", { method: "POST", body: JSON.stringify({
      name: regName.value, email: regEmail.value, password: regPassword.value, phone: regPhone.value, address: regAddress.value
    }) });
    notify("Account created. Please log in.");
    e.target.reset();
  } catch (err) { notify(err.message, true); }
}
async function login(e) {
  e.preventDefault();
  try {
    const data = await request("/users/login", { method: "POST", body: JSON.stringify({ email: loginEmail.value, password: loginPassword.value }) });
    token = data.token; localStorage.setItem("foodieToken", token);
    notify("Welcome, " + data.user.name + "!");
    showSection("restaurants");
  } catch (err) { notify(err.message, true); }
}
function logout() {
  token = ""; localStorage.removeItem("foodieToken"); notify("Logged out.");
}
async function loadRestaurants() {
  try {
    const list = await request("/restaurants");
    restaurantList.innerHTML = list.map(r => `<article class="item"><h3>${escapeHTML(r.name)}</h3><p>${escapeHTML(r.description || r.cuisine || "")}</p><p class="muted">${escapeHTML(r.address || "")}</p><button onclick="loadMenu('${r._id}','${escapeAttr(r.name)}')">View menu</button></article>`).join("") || "<p>No restaurants added yet. Ask an administrator to add restaurants.</p>";
  } catch (e) { notify(e.message, true); }
}
async function loadMenu(id, name) {
  selectedRestaurant = id; menuTitle.textContent = name + " – Menu"; showSection("menu");
  try {
    const foods = await request("/foods?restaurant=" + id);
    foodList.innerHTML = foods.map(f => `<article class="item"><h3>${escapeHTML(f.name)}</h3><p>${escapeHTML(f.description || f.category || "")}</p><p class="price">₹${Number(f.price).toFixed(2)}</p><button onclick="addToCart('${f._id}')">Add to cart</button></article>`).join("") || "<p>No food items available.</p>";
  } catch (e) { notify(e.message, true); }
}
async function addToCart(foodId) {
  try { await request("/cart/items", { method: "POST", body: JSON.stringify({ foodId, quantity: 1 }) }); notify("Added to cart."); }
  catch (e) { notify(e.message, true); }
}
async function loadCart() {
  if (!token) { cartList.innerHTML = "Please log in to view your cart."; return; }
  try {
    const cart = await request("/cart");
    if (!cart.items || !cart.items.length) { cartList.innerHTML = "<p>Your cart is empty.</p>"; return; }
    let total = 0;
    cartList.innerHTML = cart.items.map(i => {
      const food = i.food || {}; const sub = Number(food.price || 0) * i.quantity; total += sub;
      return `<div class="row"><span>${escapeHTML(food.name || "Food")} × ${i.quantity}</span><span>₹${sub.toFixed(2)} <button onclick="removeCartItem('${food._id}')">Remove</button></span></div>`;
    }).join("") + `<h3>Total: ₹${total.toFixed(2)}</h3>`;
  } catch (e) { notify(e.message, true); }
}
async function removeCartItem(id) {
  try { await request("/cart/items/" + id, { method: "DELETE" }); loadCart(); }
  catch (e) { notify(e.message, true); }
}
async function placeOrder() {
  if (!token) return notify("Please log in first.", true);
  try {
    const order = await request("/orders", { method: "POST", body: JSON.stringify({ deliveryAddress: deliveryAddress.value }) });
    const payment = await request("/payments", { method: "POST", body: JSON.stringify({ orderId: order.order._id, method: paymentMethod.value }) });
    notify(payment.message + ". Order ID: " + order.order._id);
    showSection("orders");
  } catch (e) { notify(e.message, true); }
}
async function loadOrders() {
  if (!token) { orderList.innerHTML = "Please log in to see orders."; return; }
  try {
    const orders = await request("/orders/my");
    orderList.innerHTML = orders.map(o => `<article class="item"><h3>Order ${o._id}</h3><p>Status: <b>${escapeHTML(o.status)}</b></p><p>Total: ₹${Number(o.total).toFixed(2)}</p><button onclick="trackOrder('${o._id}')">Track order</button><div id="track-${o._id}"></div></article>`).join("") || "<p>No orders yet.</p>";
  } catch (e) { notify(e.message, true); }
}
async function trackOrder(id) {
  try {
    const data = await request("/tracking/" + id);
    document.getElementById("track-" + id).innerHTML = `<p>Order: ${escapeHTML(data.orderStatus)}</p><p>Delivery: ${escapeHTML(data.delivery ? data.delivery.status : "Not assigned")}</p><p>Estimated time: ${data.delivery ? data.delivery.estimatedMinutes + " minutes" : "Not available"}</p>`;
  } catch (e) { notify(e.message, true); }
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }
function escapeAttr(s) { return String(s).replace(/['"\\]/g, ""); }
loadRestaurants();
