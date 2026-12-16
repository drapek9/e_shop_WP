const express = require('express');
const { getProducts, getPopular, getProduct } = require('../controllers/productController');

const router = express.Router();

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

router.get('/', asyncHandler(getProducts));
router.get('/popular', asyncHandler(getPopular));
router.get('/:id', asyncHandler(getProduct));

module.exports = router;
