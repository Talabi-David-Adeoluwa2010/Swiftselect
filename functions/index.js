const functions = require("firebase-functions");
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors({ origin: true })); // Allows your Firebase frontend to communicate
app.use(express.json());

// Firebase automatically securely loads this from Google Cloud
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

// Endpoint to initialize a transaction
app.post('/api/paystack/initialize', async (req, res) => {
    const { email, amount, callback_url } = req.body; 
    try {
        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            { 
                email, 
                amount,
                // Updated fallback URL to your new domain
                callback_url: callback_url || 'https://swiftselect.com.ng' 
            },
            { headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` } }
        );
        res.json(response.data.data);
    } catch (error) {
        console.error('Paystack initialization error:', error.message);
        res.status(500).json({ status: false, message: 'Failed to initialize transaction' });
    }
});

// Endpoint to verify a transaction
app.get('/api/paystack/verify/:reference', async (req, res) => {
    const { reference } = req.params;
    try {
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${reference}`,
            { headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` } }
        );
        res.json(response.data);
    } catch (error) {
        console.error('Paystack verification error:', error.message);
        res.status(500).json({ status: false, message: 'Failed to verify transaction' });
    }
});

// THIS IS THE MAGIC LINE THAT TELLS FIREBASE TO DEPLOY IT
exports.app = functions.https.onRequest(app);
