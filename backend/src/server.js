const app = require('./app');

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`DocVerify API running on http://localhost:${port}`));
}

module.exports = app; // Vercel uses this export
