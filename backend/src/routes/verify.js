const router = require('express').Router();
const multer = require('multer');
const { db, audit } = require('../lib/db');
const { sha256, verifySignature } = require('../lib/crypto');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });

/**
 * Decision order (as defined in the project report):
 *  1. Look up record              -> NOT FOUND
 *  2. Hash match + RSA signature  -> INVALID
 *  3. Status check                -> REVOKED
 *  4. Otherwise                   -> VALID
 */
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const docId = String(req.body.doc_id || '').trim().toUpperCase();
    if (!docId) return res.status(400).json({ error: 'Enter a Document ID' });
    if (!req.file) return res.status(400).json({ error: 'Attach the file you want to check' });

    const { data: rec, error } = await db().from('doc_table').select('*').eq('doc_id', docId).maybeSingle();
    if (error) throw error;

    let result, reason;
    if (!rec) {
      result = 'NOT FOUND';
      reason = 'No registered document matches this ID.';
    } else {
      const presentedHash = sha256(req.file.buffer);
      const hashOk = presentedHash === rec.file_hash;
      const sigOk = verifySignature(rec.doc_id, rec.file_hash, rec.signature);

      if (!hashOk) {
        result = 'INVALID';
        reason = 'The file does not match the registered original. It may have been modified.';
      } else if (!sigOk) {
        result = 'INVALID';
        reason = 'The issuer signature on the stored record failed verification.';
      } else if (rec.status === 'REVOKED') {
        result = 'REVOKED';
        reason = 'This document is genuine but the issuer has revoked it.';
      } else {
        result = 'VALID';
        reason = 'The file is unchanged, the issuer signature is genuine, and the document is active.';
      }
    }

    await audit(docId, 'VERIFY', result, req);

    // Metadata is shared only when the file matched the trusted record
    const share = rec && (result === 'VALID' || result === 'REVOKED');
    res.json({
      result, reason, doc_id: docId,
      details: share
        ? { doc_type: rec.doc_type, title: rec.title, issuer: rec.issuer, holder: rec.holder, issue_date: rec.issue_date, status: rec.status }
        : null,
    });
  } catch (e) { next(e); }
});

module.exports = router;
