import { useState } from "react";
import axios from "axios";
import "./App.css";
import PaymentStatus from "./BkashSuccess";

export default function App() {
  const [formData, setFormData] = useState({
    email: "",
    amount: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/bkash/create-payment", formData);
      if (response.data && response.data.bkashURL) {
        window.location.href = response.data.bkashURL;
      } else {
        alert("Payment gateway URL not found.");
      }
    } catch (error) {
      console.error("Payment initiation error:", error);
      alert("Payment failed to initiate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <PaymentStatus></PaymentStatus>
      <div className="form-box">
        <h2 className="title">BKASH-PAYMENT-GATEWAY</h2>
        <form onSubmit={handleSubmit}>
         <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Amount (৳)</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            required
            min="1"
          />

          <button type="submit" className="pay-button" disabled={loading}>
            {loading ? "Redirecting..." : "Pay Now"}
          </button>
        </form>
      
      </div>
      
    </div>
  );
}