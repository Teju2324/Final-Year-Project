export const STATUS = {
  VALID: { color: 'text-valid border-valid', tint: 'bg-valid/5', rot: '-rotate-3' },
  INVALID: { color: 'text-invalid border-invalid', tint: 'bg-invalid/5', rot: 'rotate-2' },
  REVOKED: { color: 'text-revoked border-revoked', tint: 'bg-revoked/5', rot: '-rotate-2' },
  'NOT FOUND': { color: 'text-missing border-missing', tint: 'bg-missing/5', rot: 'rotate-3' },
};

/** Rubber-stamp styled verification outcome. */
export default function Stamp({ status, size = 'md' }) {
  const s = STATUS[status] || STATUS['NOT FOUND'];
  const sizing = size === 'lg' ? 'px-6 py-3 text-3xl' : 'px-3 py-1 text-base';
  return (
    <span className={`inline-block rounded-md border-[3px] font-display font-bold tracking-wide ${sizing} ${s.color} ${s.tint} ${s.rot}`}>
      {status}
    </span>
  );
}
