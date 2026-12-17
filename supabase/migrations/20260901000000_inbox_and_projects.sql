create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (
    status = any (array['new'::text, 'in_progress'::text, 'resolved'::text])
  ),
  admin_note text not null default '',
  client_type text not null default '',
  name text not null default '',
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  problems text[] not null default '{}',
  urgency text not null default '',
  contact_method text not null default '',
  description text not null default '',
  user_id uuid,
  client_follow_up text not null default '',
  client_follow_up_at timestamptz,
  invoice_number text not null default '',
  invoice_description text not null default '',
  invoice_amount numeric,
  invoice_payment_details text not null default '',
  invoice_sent_at timestamptz
);

create index if not exists tickets_created_at_idx
  on public.tickets (created_at desc);

create index if not exists tickets_user_idx
  on public.tickets (user_id);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (
    status = any (
      array[
        'new'::text,
        'contacted'::text,
        'closed'::text,
        'deposit_paid'::text,
        'paid_in_full'::text
      ]
    )
  ),
  admin_note text not null default '',
  name text not null default '',
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  service text not null default '',
  description text not null default '',
  budget text not null default '',
  contact_method text not null default '',
  invoice_number text not null default '',
  invoice_description text not null default '',
  invoice_amount numeric,
  invoice_payment_details text not null default '',
  invoice_sent_at timestamptz
);

create index if not exists contacts_created_at_idx
  on public.contacts (created_at desc);

create table if not exists public.projects (
  id text primary key,
  created_at timestamptz not null default now(),
  title text not null,
  url text not null default '',
  summary text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0
);

create index if not exists projects_sort_idx
  on public.projects (sort_order, created_at desc);

alter table public.tickets enable row level security;
alter table public.contacts enable row level security;
alter table public.projects enable row level security;

revoke all on table public.tickets from anon, authenticated;
revoke all on table public.contacts from anon, authenticated;
revoke all on table public.projects from anon, authenticated;

grant all on table public.tickets to service_role;
grant all on table public.contacts to service_role;
grant all on table public.projects to service_role;
