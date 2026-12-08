const router = require('express').Router();
const multer = require('multer');
const QRCode = require('qrcode');
const { db, audit } = require('../lib/db');
const { sha256, signHash, newDocId } = require('../lib/crypto');
const { requireAuth } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });

const frontendBase = () => (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();
const verifyUrl = (docId) => `${frontendBase()}/verify/${docId}`;
const makeQr = (docId) =>
  QRCode.toDataURL(verifyUrl(docId), { width: 360, margin: 2, errorCorrectionLevel: 'M' });

// Register a document (issuer only)
router.post('/', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    const { doc_type, title, issuer, holder, issue_date } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Attach the document file' });
    if (![doc_type, title, issuer, holder, issue_date].every(Boolean)) {
      return res.status(400).json({ error: 'Fill in all document details' });
    }

    const doc_id = newDocId();
    const file_hash = sha256(req.file.buffer);
    const signature = signHash(doc_id, file_hash);

    const { error } = await db().from('doc_table').insert({
      doc_id, doc_type, title, issuer, holder, issue_date, file_hash, signature, status: 'ACTIVE',
    });
    if (error) throw error;

    await audit(doc_id, 'REGISTER', 'ACTIVE', req);
    res.status(201).json({
      doc_id, file_hash, verify_url: verifyUrl(doc_id), qr: await makeQr(doc_id),
    });
  } catch (e) { next(e); }
});

// List registered documents (issuer only). Signatures are not returned.
router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const { data, error } = await db()
      .from('doc_table')
      .select('doc_id, doc_type, title, issuer, holder, issue_date, file_hash, status, created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) throw error;
    res.json(data);
  } catch (e) { next(e); }
});

// Re-generate a QR code for an existing document
router.get('/:docId/qr', requireAuth, async (req, res, next) => {
  try {
    res.json({ verify_url: verifyUrl(req.params.docId), qr: await makeQr(req.params.docId) });
  } catch (e) { next(e); }
});

// Revoke a document
router.post('/:docId/revoke', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await db()
      .from('doc_table').update({ status: 'REVOKED' })
      .eq('doc_id', req.params.docId).select('doc_id');
    if (error) throw error;
    if (!data.length) return res.status(404).json({ error: 'Document not found' });
    await audit(req.params.docId, 'REVOKE', 'REVOKED', req);
    res.json({ doc_id: req.params.docId, status: 'REVOKED' });
  } catch (e) { next(e); }
});

module.exports = router;
