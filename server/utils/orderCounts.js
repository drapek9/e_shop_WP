const Order = require('../models/Order');
const Product = require('../models/Product');

async function countsByProduct(productIds) {
  const pipeline = [{ $unwind: '$items' }];
  if (productIds) {
    pipeline.push({ $match: { 'items.product': { $in: productIds } } });
  }
  pipeline.push({
    $group: { _id: '$items.product', ordersCount: { $sum: '$items.quantity' } },
  });

  const rows = await Order.aggregate(pipeline);
  return new Map(rows.map((row) => [String(row._id), row.ordersCount]));
}

function withOrderCounts(products, counts) {
  return products.map((product) => {
    const plain = typeof product.toObject === 'function' ? product.toObject() : { ...product };
    plain.ordersCount = counts.get(String(plain._id)) || 0;
    return plain;
  });
}

async function syncOrderCounts(productIds) {
  const counts = await countsByProduct(productIds);
  if (productIds.length > 0) {
    await Product.bulkWrite(
      productIds.map((id) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { ordersCount: counts.get(String(id)) || 0 } },
        },
      }))
    );
  }
  return counts;
}

module.exports = { countsByProduct, withOrderCounts, syncOrderCounts };
