const axios = require("axios");
const globalStore = require("../globalStore");

    const generateBkashToken = async (req, res, next) => {
        try {
            const currentTime = Date.now();

            // ✅ Reuse token if still valid
            if (!globalStore.id_token || currentTime >= globalStore.expiresAt) {
                const { data } = await axios.post(
                    process.env.bkash_grant_token_url,
                    {
                        app_key: process.env.bkash_api_key,
                        app_secret: process.env.bkash_secret_key,
                    },
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Accept: "application/json",
                            username: process.env.bkash_username,
                            password: process.env.bkash_password,
                        },
                    }
                );

                globalStore.id_token = data.id_token;
                globalStore.expiresAt = currentTime + (data.expires_in - 60) * 1000; // refresh 1 min early
                console.log("✅ New bKash token generated.");
            } else {
                console.log("ℹ️ Using cached bKash token.");
            }

            next();
        } catch (error) {
            console.error("❌ Failed to generate bKash token:", error.response?.data || error.message);
            return res.status(500).json({ message: "Failed to generate bKash token" });
        }
    };

module.exports = {generateBkashToken};
