import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

/** Opens the camera and reports the first QR code it reads. */
export default function QrScanner({ onScan, onClose }) {
  const [error, setError] = useState('');
  const scanner = useRef(null);

  useEffect(() => {
    const s = new Html5Qrcode('qr-reader');
    scanner.current = s;
    s.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      (text) => { s.stop().catch(() => {}).finally(() => onScan(text)); },
      () => {}
    ).catch(() => setError('Camera unavailable. Allow camera access, or type the Document ID instead.'));

    return () => {
      if (scanner.current?.isScanning) scanner.current.stop().catch(() => {});
    };
  }, [onScan]);

  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <div id="qr-reader" className="mx-auto max-w-xs overflow-hidden rounded-md" />
      {error && <p className="mt-3 text-sm text-invalid">{error}</p>}
      <button type="button" onClick={onClose} className="btn-ghost mt-3">Close scanner</button>
    </div>
  );
}
