import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Stamp, { STATUS } from '../components/Stamp.jsx';

const outcomes = [
  ['VALID', 'The file is unchanged, the issuer signature checks out, and the document is active.'],
  ['INVALID', 'The file differs from the registered original, or the signature fails.'],
  ['REVOKED', 'The document is genuine, but the issuer has withdrawn it.'],
  ['NOT FOUND', 'No document is registered under that ID.'],
];

const steps = [
  ['The issuer registers the file', 'The system fingerprints it with SHA-256, signs the fingerprint with the issuer’s RSA private key, and prints a QR code.'],
  ['The holder shares the file and QR code', 'The QR code carries only a link with the Document ID, so it stays small and its status can change later.'],
  ['The verifier scans and uploads', 'The server re-hashes the presented file and compares it with the trusted record, then checks the signature and status.'],
];

export default function Home() {
  const [id, setId] = useState('');
  const nav = useNavigate();
  const go = (e) => { e.preventDefault(); nav(id.trim() ? `/verify/${id.trim().toUpperCase()}` : '/verify'); };

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 pt-6 md:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
            Know whether a certificate is real in seconds.
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink/75">
            Scan the QR code on a document, upload the file you were given, and DocVerify
            tells you if it is untouched, genuinely issued, and still active.
          </p>
          <form onSubmit={go} className="mt-6 flex max-w-md gap-2">
            <input className="field" placeholder="Document ID, e.g. DOC-7F3A91C2B4" value={id}
              onChange={(e) => setId(e.target.value)} aria-label="Document ID" />
            <button className="btn shrink-0">Check document</button>
          </form>
          <p className="mt-3 text-sm text-ink/60">
            Issuing documents? <Link to="/login" className="font-medium text-seal underline">Log in as an issuer</Link>
          </p>
        </div>

        <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-6 rounded-xl border border-line bg-white p-8">
          {Object.keys(STATUS).map((s) => (
            <div key={s} className="flex items-center justify-center py-4"><Stamp status={s} size="md" /></div>
          ))}
          <p className="col-span-2 text-center text-sm text-ink/60">Every check ends in one of four results.</p>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">How a check works</h2>
        <ol className="mt-5 grid gap-5 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="panel">
              <span className="font-display text-sm font-bold text-seal">Step {i + 1}</span>
              <h3 className="mt-1 font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-ink/70">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">What each result means</h2>
        <dl className="mt-5 divide-y divide-line rounded-lg border border-line bg-white">
          {outcomes.map(([s, d]) => (
            <div key={s} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-6">
              <dt className="w-40 shrink-0"><Stamp status={s} /></dt>
              <dd className="text-sm text-ink/75">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
