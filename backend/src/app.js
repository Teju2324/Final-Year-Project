require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Vercel

const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '100kb' }));

const limiter = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests. Try again in a few minutes.' } });

app.use(limiter(300));
app.get('/', (_req, res) => res.json({ name: 'DocVerify API', status: 'ok' }));
app.use('/api/auth', limiter(20), require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/verify', limiter(60), require('./routes/verify'));
app.use('/api/audit', require('./routes/audit'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File is larger than the 4 MB limit' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

module.exports = app;
