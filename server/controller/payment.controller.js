const axios = require("axios");
const globalStore = require("../globalStore");
const { v4: uuidv4 } = require("uuid");
const { getDB } = require('../config/db');


  const bkash_headers = async () => ({
    "Content-Type": "application/json",
    Accept: "application/json",
    authorization: globalStore.id_token,
    "x-app-key": process.env.bkash_api_key,
  });

  // Step 1: Create bKash payment
  const payment_create = async (req, res) => {
    const { amount, email } = req.body;

    if (!amount || !email) {
      return res.status(400).json({ message: "Amount and email required" });
    }

    try {
      const { data } = await axios.post(
        process.env.bkash_create_payment_url,
        {
          mode: "0011",
          payerReference: email,
          callbackURL: `${process.env.backend_url}/api/bkash/payment/callback?email=${encodeURIComponent(email)}`,
          amount,
          currency: "BDT",
          intent: "sale",
          merchantInvoiceNumber: "Inv" + uuidv4().substring(0, 8),
        },
        {
          headers: await bkash_headers(),
        }
      );

      return res.status(200).json({ bkashURL: data.bkashURL });
    } catch (error) {
      console.error("bKash create error:", error?.response?.data || error.message);
      return res.status(500).json({ message: "bKash payment creation failed" });
    }
  };

  // Step 2: Callback + store + update balance
  const call_back = async (req, res) => {
    const db = getDB();
    const payments = db.collection('payments');
    const users = db.collection("users")
    const { paymentID, status, email } = req.query;
    const FRONTEND_URL = process.env.frontend_url;
    

    if (!paymentID || !status || !email) {
      return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=fail`);
    }

    if (status === "cancel" || status === "failure") {
      return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=cancel`);
    }

    if (status === "success") {
      try {
        const { data } = await axios.post(
          process.env.bkash_execute_payment_url,
          { paymentID },
          { headers: await bkash_headers() }
        );

        if (data?.statusCode === "0000") {
          // 1. Store payment history
          await payments.insertOne({
            email,
            paymentID,
            amount: data.amount,
            trxID: data.trxID,
            transactionStatus: data.transactionStatus,
            paymentTime: new Date(),
          });

          // 2. Update user balance
          await users.updateOne(
            { email },
            { $inc: { balance: parseFloat(data.amount) } }
          );

          return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=success&paymentID=${paymentID}`);
        } else {
          return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=fail`);
        }
      } catch (error) {
        console.error("Callback error:", error?.response?.data || error.message);
        return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=fail`);
      }
    }

    return res.redirect(`${FRONTEND_URL}/bkash-redirect?status=fail`);
  };

module.exports = {payment_create, call_back};
