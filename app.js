// Import Express.js
const express = require('express');
const axios = require('axios');

// Create an Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// https://whatsappwebhook-5pke.onrender.com
const N8N_WEBHOOK_URL = "https://raysankha.app.n8n.cloud/webhook-test/19065626-345c-401f-b4fb-420d1b87c2c2/webhook";
// Set port and verify_token
const port = process.env.PORT || 3000;
const verifyToken = process.env.VERIFY_TOKEN;

// Route for GET requests
app.get('/', (req, res) => {
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).end();
  }
});

// Route for POST requests
app.post('/', async (req, res) => {
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`\n\nWebhook received ${timestamp}\n`);
  console.log(JSON.stringify(req.body, null, 2));

  try {
    // Forward to n8n webhook
    const response = await axios.post(N8N_WEBHOOK_URL, req.body, {
      headers: {
        "Content-Type": "application/json"
      }
    });

    console.log(`Forwarded to n8n → Status: ${response.status}`);
    res.status(200).send("OK");
  } catch (error) {
    console.error("Error forwarding to n8n:", error.message);
    res.status(500).send("Forwarding failed");
  }
});


// Start the server
app.listen(port, () => {
  console.log(`\nListening on port ${port}\n`);
});