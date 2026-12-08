const router = require('express').Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const safeEqual = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const ok =
    email &&
    password &&
    safeEqual(email, process.env.ADMIN_EMAIL) &&
    safeEqual(password, process.env.ADMIN_PASSWORD);
  if (!ok) return res.status(401).json({ error: 'Incorrect email or password' });

  const token = jwt.sign({ email, role: 'issuer' }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, email });
});

module.exports = router;
