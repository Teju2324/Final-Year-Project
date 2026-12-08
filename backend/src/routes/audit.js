const router = require('express').Router();
const { db } = require('../lib/db');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const { data, error } = await db()
      .from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200);
    if (error) throw error;
    res.json(data);
  } catch (e) { next(e); }
});

module.exports = router;
