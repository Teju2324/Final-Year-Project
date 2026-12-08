import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Stamp from '../components/Stamp.jsx';

const TYPES = ['Academic certificate', 'Internship certificate', 'Training record', 'Experience letter', 'Award'];
const fmt = (d) => new Date(d).toLocaleString();

function Register({ onDone }) {
  const empty = { doc_type: TYPES[0], title: '', issuer: '', holder: '', issue_date: '' };
  const [f, setF] = useState(empty);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [res, setRes] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) return setError('Attach the document file.');
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => form.append(k, v));
    form.append('file', file);
    setBusy(true);
    try { setRes(await api.register(form)); setF(empty); setFile(null); e.target.reset(); onDone(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={submit} className="panel space-y-4">
        <div><label className="label">Document type</label>
          <select className="field" value={f.doc_type} onChange={set('doc_type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label">Title</label><input required className="field" value={f.title} onChange={set('title')} placeholder="B.E. Information Technology degree" /></div>
        <div><label className="label">Issuing organization</label><input required className="field" value={f.issuer} onChange={set('issuer')} /></div>
        <div><label className="label">Holder name</label><input required className="field" value={f.holder} onChange={set('holder')} /></div>
        <div><label className="label">Issue date</label><input required type="date" className="field" value={f.issue_date} onChange={set('issue_date')} /></div>
        <div><label className="label">Document file (up to 4 MB)</label>
          <input type="file" className="field file:mr-3 file:rounded file:border-0 file:bg-seal-soft file:px-3 file:py-1 file:text-sm file:font-medium file:text-seal" onChange={(e) => setFile(e.target.files[0] || null)} /></div>
        {error && <p role="alert" className="text-sm text-invalid">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Registering…' : 'Register and sign document'}</button>
      </form>

      <div className="panel flex flex-col items-center justify-center text-center">
        {res ? (
          <>
            <p className="text-sm font-medium text-valid">Document registered</p>
            <img src={res.qr} alt="QR code" className="my-3 h-56 w-56" />
            <p className="font-display text-xl font-bold">{res.doc_id}</p>
            <p className="mt-1 break-all text-xs text-ink/55">SHA-256: {res.file_hash}</p>
            <a href={res.qr} download={`${res.doc_id}-qr.png`} className="btn mt-4">Download QR code</a>
            <p className="mt-3 text-xs text-ink/55">Print this QR code on the document, or send it with the file.</p>
          </>
        ) : <p className="text-sm text-ink/55">The Document ID and QR code appear here once the document is registered.</p>}
      </div>
    </div>
  );
}

function Documents({ docs, reload }) {
  const [qr, setQr] = useState(null);
  const [msg, setMsg] = useState('');

  const revoke = async (id) => {
    if (!window.confirm(`Revoke ${id}? Verifiers will see it as REVOKED.`)) return;
    try { await api.revoke(id); reload(); } catch (e) { setMsg(e.message); }
  };
  const showQr = async (id) => { try { setQr({ id, ...(await api.qr(id)) }); } catch (e) { setMsg(e.message); } };

  return (
    <div className="space-y-4">
      {msg && <p role="alert" className="text-sm text-invalid">{msg}</p>}
      {qr && (
        <div className="panel flex items-center gap-5">
          <img src={qr.qr} alt={`QR for ${qr.id}`} className="h-32 w-32" />
          <div><p className="font-display text-lg font-bold">{qr.id}</p><p className="break-all text-xs text-ink/55">{qr.verify_url}</p>
            <div className="mt-2 flex gap-2"><a className="btn-ghost" href={qr.qr} download={`${qr.id}-qr.png`}>Download</a>
              <button className="btn-ghost" onClick={() => setQr(null)}>Close</button></div></div>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-ink/70"><tr>
            {['Document ID', 'Title', 'Holder', 'Issued', 'Status', ''].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {docs.length === 0 && <tr><td colSpan="6" className="px-4 py-8 text-center text-ink/55">No documents yet. Register your first one.</td></tr>}
            {docs.map((d) => (
              <tr key={d.doc_id}>
                <td className="whitespace-nowrap px-4 py-2.5 font-medium">{d.doc_id}</td>
                <td className="px-4 py-2.5">{d.title}<div className="text-xs text-ink/55">{d.doc_type}</div></td>
                <td className="px-4 py-2.5">{d.holder}</td>
                <td className="whitespace-nowrap px-4 py-2.5">{d.issue_date}</td>
                <td className="px-4 py-2.5"><Stamp status={d.status === 'ACTIVE' ? 'VALID' : 'REVOKED'} /></td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  <button className="btn-ghost mr-2" onClick={() => showQr(d.doc_id)}>QR code</button>
                  {d.status === 'ACTIVE' && <button className="btn-ghost hover:border-invalid hover:text-invalid" onClick={() => revoke(d.doc_id)}>Revoke</button>}
                </td>
              </tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Audit({ logs }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line bg-paper text-ink/70"><tr>
          {['Time', 'Document ID', 'Action', 'Result', 'IP'].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">
          {logs.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-ink/55">No activity recorded yet.</td></tr>}
          {logs.map((l) => (
            <tr key={l.id}><td className="whitespace-nowrap px-4 py-2.5">{fmt(l.created_at)}</td><td className="px-4 py-2.5">{l.doc_id}</td>
              <td className="px-4 py-2.5">{l.action}</td><td className="px-4 py-2.5">{l.result}</td><td className="px-4 py-2.5 text-ink/55">{l.ip}</td></tr>))}
        </tbody>
      </table>
    </div>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const [tab, setTab] = useState('register');
  const [docs, setDocs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { const [d, l] = await Promise.all([api.list(), api.audit()]); setDocs(d); setLogs(l); setError(''); }
    catch (e) { setError(e.message); if (/log in|expired/i.test(e.message)) nav('/login'); }
  }, [nav]);

  useEffect(() => { load(); }, [load]);

  const tabs = [['register', 'Register document'], ['docs', `Documents (${docs.length})`], ['audit', 'Audit log']];
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Issuer dashboard</h1>
      <div className="mt-5 flex gap-1 border-b border-line" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === k ? 'border-seal text-seal' : 'border-transparent text-ink/60 hover:text-ink'}`}>{label}</button>))}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-invalid">{error}</p>}
      <div className="mt-6">
        {tab === 'register' && <Register onDone={load} />}
        {tab === 'docs' && <Documents docs={docs} reload={load} />}
        {tab === 'audit' && <Audit logs={logs} />}
      </div>
    </div>
  );
}
