-- =====================================================================
-- Email notification settings (admin panel > Email notifications).
--
-- Run once in Supabase (SQL Editor). Safe to run again. The same table is
-- also part of supabase/schema.sql, so a fresh setup does not need this file.
--
-- One row only. The mailbox password is stored encrypted by the website.
-- No policies: only the server (secret key) can read or write this table.
-- =====================================================================
create table if not exists public.email_settings (
  id                  boolean primary key default true check (id),
  enabled             boolean not null default false,
  host                text not null default '',
  port                integer not null default 465 check (port between 1 and 65535),
  security            text not null default 'ssl' check (security in ('ssl', 'starttls')),
  username            text not null default '',
  password            text not null default '',
  from_name           text not null default '',
  from_email          text not null default '',
  to_emails           text[] not null default '{}',
  notify_enquiries    boolean not null default true,
  notify_applications boolean not null default true,
  notify_bookings     boolean not null default true,
  updated_at          timestamptz not null default now()
);
alter table public.email_settings enable row level security;
grant all on public.email_settings to service_role;
