const mongoose = require('mongoose');
const Product = require('../models/Product');
const { countsByProduct, withOrderCounts } = require('../utils/orderCounts');

async function getProducts(_req, res) {
  const products = await Product.find().sort({ name: 1 });
  const counts = await countsByProduct(products.map((product) => product._id));
  res.json(withOrderCounts(products, counts));
}

async function getPopular(_req, res) {
  const products = await Product.find();
  const counts = await countsByProduct(products.map((product) => product._id));
  const popular = withOrderCounts(products, counts)
    .sort((a, b) => b.ordersCount - a.ordersCount || a.name.localeCompare(b.name, 'cs'))
    .slice(0, 4);
  res.json(popular);
}

async function getProduct(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id) || !/^[a-f\d]{24}$/i.test(id)) {
    res.status(400).json({ message: 'Neplatné ID produktu.' });
    return;
  }
  const product = await Product.findById(id);
  if (!product) {
    res.status(404).json({ message: 'Produkt nenalezen.' });
    return;
  }
  const counts = await countsByProduct([product._id]);
  res.json(withOrderCounts([product], counts)[0]);
}

module.exports = { getProducts, getPopular, getProduct };
