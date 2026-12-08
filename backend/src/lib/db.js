const { createClient } = require('@supabase/supabase-js');

let client;
function db() {
  if (!client) {
    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase env vars missing (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)');
    }
    client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}

/** Writes an audit entry. Never throws: logging must not break the main flow. */
async function audit(doc_id, action, result, req) {
  try {
    await db().from('audit_logs').insert({
      doc_id,
      action,
      result,
      ip: req.ip || req.headers['x-forwarded-for'] || null,
    });
  } catch (e) {
    console.error('audit log failed:', e.message);
  }
}

module.exports = { db, audit };
