-- Brasil Express — schema inicial
-- Execute no SQL Editor do Supabase ou via CLI

create extension if not exists "pgcrypto";

-- Status possíveis do envio
create type shipment_status as enum (
  'received',
  'processing',
  'in_transit_international',
  'customs',
  'in_transit_national',
  'out_for_delivery',
  'delivered',
  'exception'
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  external_order_id text,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  customer_document text,
  delivery_street text,
  delivery_city text,
  delivery_state text,
  delivery_zip text,
  order_description text,
  origin_country text,
  weight_kg numeric(10, 2),
  status shipment_status not null default 'received',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status shipment_status not null,
  title text not null,
  description text,
  location text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index idx_shipments_tracking_code on public.shipments(tracking_code);
create index idx_shipment_events_shipment_id on public.shipment_events(shipment_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger shipments_updated_at
  before update on public.shipments
  for each row execute function public.set_updated_at();

alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;

-- Leitura pública apenas via service role (API server-side)
-- Políticas restritivas por padrão; o backend usa SUPABASE_SERVICE_ROLE_KEY

comment on table public.shipments is 'Pedidos/envios da Brasil Express';
comment on table public.shipment_events is 'Histórico de status do envio';
