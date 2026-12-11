// Vercel serverless entry point — wraps the Express app so /api/* (and
// /health) run as a serverless function. Same pattern as Divi.
const app = require('../server');

module.exports = app;
