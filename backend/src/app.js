const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

/* ─────────────────────────────────────────────────────────────
   CORS (IMPORTANT FOR VERCEL FRONTEND)
   ───────────────────────────────────────────────────────────── */
app.use(cors({
  origin: process.env.FRONTEND_URL || '*', // allow all if not set
  credentials: true,
}));

/* ─────────────────────────────────────────────────────────────
   BODY PARSERS
   ───────────────────────────────────────────────────────────── */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

/* ─────────────────────────────────────────────────────────────
   ROOT ROUTE (FIXES "Cannot GET /")
   ───────────────────────────────────────────────────────────── */
app.get('/', (req, res) => {
  res.send('🚀 VillageConnect Backend is running successfully!');
});

/* ─────────────────────────────────────────────────────────────
   API ROUTES
   ───────────────────────────────────────────────────────────── */
app.use('/api/auth', require('./routes/auth'));
app.use('/api/villages', require('./routes/villages'));
app.use('/api/complaints', require('./routes/complaints'));

/* ─────────────────────────────────────────────────────────────
   HEALTH CHECK
   ───────────────────────────────────────────────────────────── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

/* ─────────────────────────────────────────────────────────────
   GLOBAL ERROR HANDLER
   ───────────────────────────────────────────────────────────── */
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

/* ─────────────────────────────────────────────────────────────
   CONNECT TO MONGODB
   ───────────────────────────────────────────────────────────── */
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;