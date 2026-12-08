import { Fragment, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import Stamp from '../components/Stamp.jsx';
import QrScanner from '../components/QrScanner.jsx';

const idFromScan = (text) => {
  const m = text.match(/\/verify\/([A-Za-z0-9-]+)/);
  return (m ? m[1] : text).trim().toUpperCase();
};

export default function Verify() {
  const params = useParams();
  const [docId, setDocId] = useState(params.docId || '');
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [out, setOut] = useState(null);

  const onScan = useCallback((text) => { setDocId(idFromScan(text)); setScanning(false); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOut(null);
    if (!docId.trim()) return setError('Enter or scan a Document ID.');
    if (!file) return setError('Choose the file you want to check.');
    const form = new FormData();
    form.append('doc_id', docId.trim());
    form.append('file', file);
    setBusy(true);
    try { setOut(await api.verify(form)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
      <div>
        <h1 className="font-display text-3xl font-bold">Verify a document</h1>
        <p className="mt-2 text-sm text-ink/70">
          Enter the Document ID printed on the document, or scan its QR code, then upload the file you received.
        </p>

        <form onSubmit={submit} className="panel mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="docid">Document ID</label>
            <div className="flex gap-2">
              <input id="docid" className="field" placeholder="DOC-7F3A91C2B4" value={docId}
                onChange={(e) => setDocId(e.target.value)} />
              <button type="button" className="btn-ghost shrink-0" onClick={() => setScanning(true)}>Scan QR</button>
            </div>
          </div>
          {scanning && <QrScanner onScan={onScan} onClose={() => setScanning(false)} />}
          <div>
            <label className="label" htmlFor="file">Document file (up to 4 MB)</label>
            <input id="file" type="file" className="field file:mr-3 file:rounded file:border-0 file:bg-seal-soft file:px-3 file:py-1 file:text-sm file:font-medium file:text-seal"
              onChange={(e) => setFile(e.target.files[0] || null)} />
          </div>
          {error && <p role="alert" className="text-sm text-invalid">{error}</p>}
          <button className="btn w-full" disabled={busy}>{busy ? 'Checking…' : 'Verify document'}</button>
        </form>
      </div>

      <div className="md:pt-24">
        {out ? (
          <div className="panel text-center" aria-live="polite">
            <Stamp status={out.result} size="lg" />
            <p className="mt-5 text-sm text-ink/75">{out.reason}</p>
            <p className="mt-1 text-xs text-ink/50">Document ID: {out.doc_id}</p>
            {out.details && (
              <dl className="mt-5 grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 border-t border-line pt-4 text-left text-sm">
                {[['Title', out.details.title], ['Type', out.details.doc_type], ['Issued by', out.details.issuer],
                  ['Holder', out.details.holder], ['Issue date', out.details.issue_date], ['Status', out.details.status]]
                  .map(([k, v]) => (<Fragment key={k}><dt className="text-ink/60">{k}</dt><dd className="font-medium">{v}</dd></Fragment>))}
              </dl>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-ink/55">
            The result appears here after you verify.
          </div>
        )}
      </div>
    </div>
  );
}
