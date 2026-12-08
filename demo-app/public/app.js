// Minimal single-page front end for the ShopLite demo shop.
const state = {
  get token() { return sessionStorage.getItem('token'); },
  get cart() { return JSON.parse(sessionStorage.getItem('cart') ?? '[]'); },
  set cart(items) { sessionStorage.setItem('cart', JSON.stringify(items)); renderNav(); },
};
const app = document.getElementById('app');
const euro = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
let products = [];

async function loadProducts() {
  if (!products.length) products = await (await fetch('/api/products')).json();
  return products;
}

function renderNav() {
  document.getElementById('nav').hidden = !state.token;
  document.querySelector('[data-testid=cart-count]').textContent = state.cart.reduce((n, i) => n + i.quantity, 0);
}

function loginView() {
  app.innerHTML = `
    <div class="card">
      <h1>Connexion</h1>
      <form id="login-form">
        <input data-testid="username" placeholder="Nom d'utilisateur" autocomplete="username" />
        <input data-testid="password" type="password" placeholder="Mot de passe" autocomplete="current-password" />
        <p class="error" data-testid="login-error" role="alert"></p>
        <button data-testid="login-button" type="submit">Se connecter</button>
      </form>
    </div>`;
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: e.target[0].value, password: e.target[1].value }),
    });
    const body = await res.json();
    if (!res.ok) {
      document.querySelector('[data-testid=login-error]').textContent = body.error;
      return;
    }
    sessionStorage.setItem('token', body.token);
    location.hash = '#/products';
  });
}

async function productsView() {
  const list = await loadProducts();
  app.innerHTML = `<h1>Produits</h1><div class="grid">${list
    .map(
      (p) => `
      <div class="card" data-testid="product-card">
        <h3 data-testid="product-name">${p.name}</h3>
        <p>${p.category}</p>
        <p class="price" data-testid="product-price">${euro(p.price)}</p>
        <button data-testid="add-to-cart" data-id="${p.id}">Ajouter au panier</button>
      </div>`,
    )
    .join('')}</div>`;
  app.querySelectorAll('[data-testid=add-to-cart]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const cart = state.cart;
      const line = cart.find((i) => i.productId === id);
      if (line) line.quantity += 1;
      else cart.push({ productId: id, quantity: 1 });
      state.cart = cart;
    }),
  );
}

async function cartView() {
  const list = await loadProducts();
  const cart = state.cart;
  if (!cart.length) {
    app.innerHTML = '<h1>Panier</h1><p data-testid="empty-cart">Votre panier est vide.</p>';
    return;
  }
  const total = cart.reduce((sum, i) => sum + list.find((p) => p.id === i.productId).price * i.quantity, 0);
  app.innerHTML = `<h1>Panier</h1><div class="card"><table>
    <tr><th>Produit</th><th>Quantité</th><th>Prix</th><th></th></tr>
    ${cart
      .map((i) => {
        const p = list.find((x) => x.id === i.productId);
        return `<tr data-testid="cart-line"><td>${p.name}</td><td data-testid="line-quantity">${i.quantity}</td><td>${euro(p.price * i.quantity)}</td>
        <td><button class="remove" data-testid="remove-line" data-id="${p.id}">Retirer</button></td></tr>`;
      })
      .join('')}
    </table><p>Total : <strong data-testid="cart-total">${euro(total)}</strong></p>
    <button data-testid="checkout">Commander</button></div>`;
  app.querySelectorAll('[data-testid=remove-line]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter((i) => i.productId !== Number(btn.dataset.id));
      cartView();
    }),
  );
  app.querySelector('[data-testid=checkout]').addEventListener('click', () => (location.hash = '#/checkout'));
}

function checkoutView() {
  app.innerHTML = `<div class="card"><h1>Livraison</h1>
    <form id="checkout-form">
      <input data-testid="first-name" placeholder="Prénom" />
      <input data-testid="last-name" placeholder="Nom" />
      <input data-testid="postal-code" placeholder="Code postal" />
      <p class="error" data-testid="checkout-error" role="alert"></p>
      <button data-testid="confirm-order" type="submit">Valider la commande</button>
    </form></div>`;
  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const [firstName, lastName, postalCode] = [...e.target.querySelectorAll('input')].map((i) => i.value.trim());
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.token}` },
      body: JSON.stringify({ items: state.cart, customer: { firstName, lastName, postalCode } }),
    });
    const body = await res.json();
    if (!res.ok) {
      document.querySelector('[data-testid=checkout-error]').textContent = body.error;
      return;
    }
    state.cart = [];
    app.innerHTML = `<div class="card"><h1 data-testid="confirmation-title">Merci pour votre commande !</h1>
      <p>Numéro : <span data-testid="order-id">${body.orderId}</span></p>
      <p>Montant : <strong data-testid="order-total">${euro(body.total)}</strong></p></div>`;
  });
}

function router() {
  renderNav();
  const route = location.hash.replace('#', '') || '/';
  if (!state.token && route !== '/') {
    location.hash = '#/';
    return;
  }
  ({ '/products': productsView, '/cart': cartView, '/checkout': checkoutView }[route] ?? loginView)();
}

document.querySelector('[data-testid=logout]').addEventListener('click', () => {
  sessionStorage.clear();
  location.hash = '#/';
});
window.addEventListener('hashchange', router);
router();
