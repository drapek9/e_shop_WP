require('dotenv').config();
const express = require('express');
const path = require('path');
const { connectDB } = require('./server/config/database');
const productRoutes = require('./server/routes/productRoutes');
const orderRoutes = require('./server/routes/orderRoutes');

const app = express();
const port = Number(process.env.PORT) || 3000;
const publicDir = path.join(__dirname, 'public');

function page(fileName) {
  return (_req, res) => {
    res.sendFile(path.join(publicDir, fileName));
  };
}

app.use(express.json({ limit: '100kb' }));
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.get('/', page('index.html'));
app.get('/products', page('products.html'));
app.get('/cart', page('cart.html'));
app.get('/checkout', page('checkout.html'));
app.get('/about', page('about.html'));
app.get('/products/:id', page('product-detail.html'));

app.use(express.static(publicDir));

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Endpoint neexistuje.' });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    res.status(400).json({ message: 'Neplatný formát dat.' });
    return;
  }
  console.error(error);
  const unavailable = /ECONNREFUSED|buffering timed out|Server selection/i.test(error.message || '');
  res.status(unavailable ? 503 : 500).json({
    message: unavailable ? 'Databáze není dostupná.' : 'Na serveru nastala chyba.',
  });
});

if (!process.env.MONGO_URI) {
  console.error('Chybí MONGO_URI v souboru .env');
  process.exit(1);
}

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(port, () => {
      console.log(`gymshirt běží na http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Nepodařilo se připojit k MongoDB.');
    console.error(error.message);
    process.exit(1);
  });
