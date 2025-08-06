const express = require("express")
const router = express.Router();

const {
  call_back,payment_create
} = require('../controller/payment.controller');

const {generateBkashToken} = require("../middleware/generateBkashToken")

router.post('/create-payment', generateBkashToken, payment_create);
router.get('/payment/callback',generateBkashToken, call_back);


module.exports = router;