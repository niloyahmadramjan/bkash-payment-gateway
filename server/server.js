const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const paymentRoutes = require("./routes/payment.routes");

dotenv.config(); 
const { connectDB } = require("./config/db");
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());



// Routes
app.get("/", (req, res) => {
  res.send("✅ BKASH PAYMENT BACKEND SERVER IS RUNNING...");
});

app.use("/api/bkash", paymentRoutes);

// Start Server
app.listen(port, () => {
//   console.log(`🚀 Server running at http://localhost:${port}`);
});



connectDB()
.then((db) => {
    const paymentsCollection = db.collection("payments"); // ✅ Now works
    app.locals.paymentsCollection = paymentsCollection;

    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to start server due to DB error:", err);
  });