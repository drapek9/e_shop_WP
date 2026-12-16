const express = require('express');
const { createOrder } = require('../controllers/orderController');

const router = express.Router();

router.post('/', (req, res, next) => {
  Promise.resolve(createOrder(req, res, next)).catch(next);
});

module.exports = router;
