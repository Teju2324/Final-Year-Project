-- Run this once in Supabase: SQL Editor > New query > Run

create table if not exists doc_table (
  id          uuid primary key default gen_random_uuid(),
  doc_id      text unique not null,
  doc_type    text not null,
  title       text not null,
  issuer      text not null,
  holder      text not null,
  issue_date  date not null,
  file_hash   text not null,          -- SHA-256 (hex)
  signature   text not null,          -- RSA signature (base64)
  status      text not null default 'ACTIVE' check (status in ('ACTIVE','REVOKED')),
  created_at  timestamptz not null default now()
);

create table if not exists audit_logs (
  id          uuid primary key default gen_random_uuid(),
  doc_id      text,
  action      text not null,          -- REGISTER | VERIFY | REVOKE
  result      text,
  ip          text,
  created_at  timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on audit_logs (created_at desc);
create index if not exists audit_logs_doc_idx on audit_logs (doc_id);

-- Lock tables from the public (anon) API. Only the backend's service-role key can access them.
alter table doc_table enable row level security;
alter table audit_logs enable row level security;
