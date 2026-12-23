/* ========== EDIT YOUR SHOP DETAILS HERE ========== */
// Country code + number, digits only (e.g. 923001234567). The value below is a placeholder.
const WHATSAPP_NUMBER = '920000000000';

const SIZES = [39, 40, 41, 42, 43, 44]; // EU sizes
const PRODUCTS = [
  { id: 'noir',   name: 'Noir Low',       price: 6999, image: 'images/noir.svg',   sizes: SIZES },
  { id: 'ivory',  name: 'Ivory Court',    price: 7499, image: 'images/ivory.svg',  sizes: SIZES },
  { id: 'silver', name: 'Silver Stride',  price: 8499, image: 'images/silver.svg', sizes: SIZES },
  { id: 'slate',  name: 'Slate Runner',   price: 7999, image: 'images/slate.svg',  sizes: SIZES },
  { id: 'onyx',   name: 'Onyx Street',    price: 8999, image: 'images/onyx.svg',   sizes: SIZES },
  { id: 'sand',   name: 'Sand Everyday',  price: 6499, image: 'images/sand.svg',   sizes: SIZES },
];
/* ================================================= */

const MAX_QTY = 10;
const STORE = 'velor-cart';
const $ = (selector) => document.querySelector(selector);
const money = (n) => 'Rs. ' + n.toLocaleString('en-US');
const find = (id) => PRODUCTS.find((p) => p.id === id);
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/* ---------- Toast ---------- */
let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Products ---------- */
$('#products').innerHTML = PRODUCTS.map((p) => `
  <li class="reveal">
    <article class="card" data-id="${p.id}">
      <div class="media"><img src="${p.image}" alt="${p.name} sneaker" width="800" height="800" loading="lazy"></div>
      <div class="info"><h3>${p.name}</h3><p>${money(p.price)}</p></div>
      <div class="sizes" role="group" aria-label="${p.name} EU sizes">
        ${p.sizes.map((s) => `<button type="button" aria-pressed="false" aria-label="EU ${s}">${s}</button>`).join('')}
      </div>
      <button type="button" class="btn dark add">Add to cart</button>
    </article>
  </li>`).join('');

$('#products').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const card = button.closest('.card');

  if (!button.classList.contains('add')) {
    card.querySelectorAll('.sizes button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    card.classList.remove('warn');
    return;
  }
  const chosen = card.querySelector('[aria-pressed="true"]');
  if (!chosen) {
    card.classList.add('warn');
    toast('Select a size first');
    return;
  }
  addToCart(card.dataset.id, Number(chosen.textContent));
});

/* ---------- Cart ---------- */
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem(STORE) || '[]')
    .filter((i) => find(i.id)?.sizes.includes(i.size) && i.qty > 0);
} catch { cart = []; }

function addToCart(id, size) {
  const line = cart.find((i) => i.id === id && i.size === size);
  if (line && line.qty >= MAX_QTY) return toast(`Limit is ${MAX_QTY} per size`);
  if (line) line.qty += 1;
  else cart.push({ id, size, qty: 1 });
  renderCart();
  toast(`${find(id).name}, EU ${size} added to cart`);
}

function orderMessage(total) {
  const lines = cart.map((i, n) => {
    const p = find(i.id);
    return `${n + 1}. ${p.name} | Size: EU ${i.size} | Qty: ${i.qty} | ${money(p.price * i.qty)}`;
  });
  return ['Hello VELOR, I would like to order:', '', ...lines, '', `Total: ${money(total)}`].join('\n');
}

function renderCart() {
  try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch { /* storage unavailable */ }
  const total = cart.reduce((sum, i) => sum + find(i.id).price * i.qty, 0);
  const count = cart.reduce((sum, i) => sum + i.qty, 0);

  $('#count').textContent = count;
  $('#bag').setAttribute('aria-label', `Open cart, ${count} items`);
  $('#items').innerHTML = cart.map((i, n) => {
    const p = find(i.id);
    return `
      <li>
        <img src="${p.image}" alt="">
        <div>
          <strong>${p.name}</strong><br>EU ${i.size}, ${money(p.price * i.qty)}
          <div class="qty" data-n="${n}">
            <button type="button" data-act="-1" aria-label="Decrease quantity of ${p.name}">−</button>
            <span>${i.qty}</span>
            <button type="button" data-act="1" aria-label="Increase quantity of ${p.name}">+</button>
            <button type="button" class="remove" data-act="remove">Remove</button>
          </div>
        </div>
      </li>`;
  }).join('');

  $('#items').hidden = $('#summary').hidden = cart.length === 0;
  $('#empty').hidden = cart.length > 0;
  $('#subtotal').textContent = $('#total').textContent = money(total);
  $('#checkout').href = waLink(orderMessage(total));
}

$('#items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-act]');
  if (!button) return;
  const n = Number(button.parentElement.dataset.n);
  const act = button.dataset.act;
  if (act === 'remove') cart.splice(n, 1);
  else cart[n].qty = Math.max(1, Math.min(MAX_QTY, cart[n].qty + Number(act)));
  renderCart();
  ($(`[data-n="${n}"] [data-act="${act}"]`) || $('#close')).focus();
});

const drawer = $('#cart');
$('#bag').addEventListener('click', () => { setMenu(false); drawer.showModal(); });
$('#close').addEventListener('click', () => drawer.close());
$('#browse').addEventListener('click', () => { drawer.close(); $('#collection').scrollIntoView(); });
drawer.addEventListener('click', (e) => { // click on the dimmed backdrop
  if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) drawer.close();
});

/* ---------- Mobile menu ---------- */
const burger = $('#burger');
const nav = $('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.matches('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('.header')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ---------- Reveals, WhatsApp links, year ---------- */
const observer = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    e.target.classList.add('in');
    observer.unobserve(e.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach((el) => (observer ? observer.observe(el) : el.classList.add('in')));
document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waLink('Hello VELOR, I have a question.'); });
$('#year').textContent = new Date().getFullYear();

renderCart();
