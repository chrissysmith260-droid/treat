const express = require('express');
// Stripe is initialized lazily so the server can boot (and /health can answer)
// even when STRIPE_SECRET_KEY is not set. Stripe routes return a clear error
// until the key is configured.
const Stripe = require('stripe');
let stripeClient = null;
function getStripe() {
  if (!stripeClient) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    stripeClient = Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}
const cors = require('cors');
const path = require('path');
const compression = require('compression');
const fetch = require('node-fetch'); // Polyfill for fetch in older Node.js versions
const helmet = require('helmet');

const app = express();

app.use(compression());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "https://js.stripe.com"],
        "connect-src": ["'self'", "https://generativelanguage.googleapis.com", "https://api.stripe.com"],
        "frame-src": ["'self'", "https://js.stripe.com"],
        "img-src": ["'self'", "data:", "https://*.stripe.com"],
        "style-src": ["'self'", "'unsafe-inline'"],
      },
    },
  })
);
app.use(express.json());
app.use(cors());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// Alias so the health check also answers at /api/health (Vercel routes /api/*
// to the serverless function).
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.post('/api/ai/generate-report', async (req, res) => {
  if (!process.env.GOOGLE_API_KEY) {
    return res.status(503).json({ error: 'GOOGLE_API_KEY is not configured' });
  }
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${process.env.GOOGLE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      signal: AbortSignal.timeout(55000) // 55 second timeout (Vercel Hobby functions cap at 60s)
    });
    
    if (!response.ok) {
      const errorBody = await response.json();
      return res.status(response.status).json(errorBody);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Free-access code redemption — lets one named person (Rae) unlock the AI
// Medical Report Compiler without paying. The code itself lives only in the
// FREE_ACCESS_CODE env var (comma-separated list allowed) and is NEVER
// shipped to the browser or shown anywhere on the site — only someone who
// was personally given the code can redeem it. Unlocking sets the same
// localStorage flag the paid flow uses, on that person's own device only.
app.post('/api/redeem-access', (req, res) => {
  const configured = (process.env.FREE_ACCESS_CODE || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
  if (configured.length === 0) {
    return res.status(503).json({ error: 'Free access is not configured' });
  }
  const submitted = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  if (!submitted) {
    return res.status(400).json({ error: 'Access code required' });
  }
  const match = configured.some((code) => {
    if (code.length !== submitted.length) return false;
    let diff = 0;
    for (let i = 0; i < code.length; i++) diff |= code.charCodeAt(i) ^ submitted.charCodeAt(i);
    return diff === 0;
  });
  if (!match) {
    return res.status(401).json({ error: 'That code is not valid.' });
  }
  return res.json({ ok: true });
});

app.post('/api/create-subscription', async (req, res) => {
  try {
    const paymentIntent = await getStripe().paymentIntents.create({
      amount: 500, // $5.00
      currency: 'usd',
      setup_future_usage: 'off_session',
      automatic_payment_methods: { enabled: true },
    });
    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).send({ error: 'Invalid amount provided.' });
    }

    const paymentIntent = await getStripe().paymentIntents.create({
      amount,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
    });
    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Unknown /api paths get a JSON 404 instead of hanging (the catch-all below
// only answers non-/api paths).
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Serve static files from the React build folder
app.use(express.static(path.join(__dirname, 'dist'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

// Catch-all to serve index.html for React Router
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
});
// Only listen when run directly (node server.js). When required by the
// Vercel serverless entry (api/index.js), the app is exported instead.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;