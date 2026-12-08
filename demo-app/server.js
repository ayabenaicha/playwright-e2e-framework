// ShopLite: a small demo shop used as the system under test.
const express = require('express');
const crypto = require('node:crypto');
const path = require('node:path');
const { products, users } = require('./data');

function createServer() {
  const app = express();
  const sessions = new Map();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/products', (_req, res) => res.json(products));

  app.get('/api/products/:id', (req, res) => {
    const product = products.find((p) => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json(product);
  });

  app.post('/api/login', (req, res) => {
    const { username, password } = req.body ?? {};
    const user = users[username];
    if (!username || !password) return res.status(400).json({ error: "Nom d'utilisateur et mot de passe requis" });
    if (!user || user.password !== password) return res.status(401).json({ error: 'Identifiants incorrects' });
    if (user.locked) return res.status(403).json({ error: 'Ce compte est verrouillé' });
    const token = crypto.randomUUID();
    sessions.set(token, username);
    res.json({ token, username });
  });

  app.post('/api/orders', (req, res) => {
    const token = (req.headers.authorization ?? '').replace('Bearer ', '');
    if (!sessions.has(token)) return res.status(401).json({ error: 'Authentification requise' });
    const { items, customer } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Le panier est vide' });
    if (!customer?.firstName || !customer?.lastName || !/^\d{5}$/.test(customer?.postalCode ?? '')) {
      return res.status(400).json({ error: 'Informations client invalides' });
    }
    let total = 0;
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({ error: 'Article invalide' });
      }
      total += product.price * item.quantity;
    }
    res.status(201).json({ orderId: `CMD-${Date.now()}`, total: Math.round(total * 100) / 100, items });
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  createServer().listen(port, () => console.log(`ShopLite running on http://localhost:${port}`));
}

module.exports = { createServer };
