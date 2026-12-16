const Product = require('../models/Product');
const Order = require('../models/Order');
const { validateOrderInput } = require('../utils/validateOrder');
const { syncOrderCounts } = require('../utils/orderCounts');

async function createOrder(req, res) {
  const { errors, customer, items } = validateOrderInput(req.body);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ message: 'Formulář obsahuje chyby.', errors });
    return;
  }

  const products = await Product.find({ _id: { $in: items.map((item) => item.productId) } });
  if (products.length !== items.length) {
    res.status(400).json({
      message: 'Formulář obsahuje chyby.',
      errors: { items: 'Některý produkt už v nabídce není.' },
    });
    return;
  }

  const byId = new Map(products.map((product) => [String(product._id), product]));
  let total = 0;
  const orderItems = items.map((item) => {
    const product = byId.get(item.productId);
    total += product.price * item.quantity;
    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    };
  });

  const order = await Order.create({ ...customer, items: orderItems, total });

  try {
    await syncOrderCounts(orderItems.map((item) => item.product));
  } catch (error) {
    await Order.deleteOne({ _id: order._id });
    throw error;
  }

  res.status(201).json({
    message: 'Objednávka byla uložena.',
    orderId: order._id,
    total: order.total,
  });
}

module.exports = { createOrder };
