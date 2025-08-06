 // src/pages/BkashSuccess.jsx
import { useSearchParams, useNavigate } from "react-router";
import { useEffect } from "react";
import Swal from "sweetalert2";

const BkashSuccess = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");
  const paymentID = searchParams.get("paymentID");
  const message = searchParams.get("message");
  const navigate = useNavigate();

  useEffect(() => {
    const showAlert = async () => {
      switch (status) {
        case "success":
          if (paymentID) {
            await Swal.fire({
              icon: "success",
              title: "✅ পেমেন্ট সফল হয়েছে!",
              text: "আপনার পেমেন্ট সফলভাবে সম্পন্ন হয়েছে।",
              timer: 3000,
              showConfirmButton: false,
            });
          }
          break;

        case "cancel":
          await Swal.fire({
            icon: "warning",
            title: "⚠️ পেমেন্ট বাতিল হয়েছে",
            text: "আপনি পেমেন্ট বাতিল করেছেন।",
            timer: 3000,
            showConfirmButton: false,
          });
          break;

        case "failure":
          await Swal.fire({
            icon: "error",
            title: "❌ পেমেন্ট ব্যর্থ হয়েছে",
            text: "আপনার পেমেন্ট সফল হয়নি।",
            timer: 3000,
            showConfirmButton: false,
          });
          break;

        default:
          await Swal.fire({
            icon: "error",
            title: "❗ অজানা ত্রুটি",
            text: message || "কিছু ভুল হয়েছে। দয়া করে পরে আবার চেষ্টা করুন।",
            timer: 3000,
            showConfirmButton: false,
          });
          break;
      }

      // Redirect after alert
      navigate("/");
    };

    if (status) showAlert();
  }, [status, paymentID, message, navigate]);

  return null;
};

export default BkashSuccess;
