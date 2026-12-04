-- Suscripciones de ferreterías y pagos de Wompi.
-- Ejecutar en Supabase: SQL Editor > New query > pegar y Run.
-- Las escrituras las hace solo el servidor (webhook de Wompi) con la service role key;
-- desde el navegador únicamente se puede leer lo propio.

create table if not exists public.suscripciones (
  id uuid primary key default gen_random_uuid(),
  ferreteria_id uuid not null unique references public.ferreterias(id) on delete cascade,
  plan text not null check (plan in ('basico', 'pro')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'activa', 'vencida', 'cancelada')),
  vence_en timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pagos (
  id uuid primary key default gen_random_uuid(),
  ferreteria_id uuid not null references public.ferreterias(id) on delete cascade,
  plan text not null check (plan in ('basico', 'pro')),
  referencia text not null unique,          -- referencia que enviamos a Wompi
  monto_centavos integer not null check (monto_centavos > 0),
  estado text not null default 'PENDING'    -- PENDING, APPROVED, DECLINED, VOIDED, ERROR
    check (estado in ('PENDING', 'APPROVED', 'DECLINED', 'VOIDED', 'ERROR')),
  wompi_transaccion_id text unique,
  metodo_pago text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pagos_ferreteria_idx on public.pagos (ferreteria_id, created_at desc);

alter table public.suscripciones enable row level security;
alter table public.pagos enable row level security;

-- El dueño de la ferretería ve su suscripción y sus pagos; el admin ve todo.
create policy "suscripciones: dueño o admin leen"
  on public.suscripciones for select
  using (
    public.es_admin()
    or exists (
      select 1 from public.ferreterias f
      where f.id = suscripciones.ferreteria_id and f.owner_id = auth.uid()
    )
  );

create policy "pagos: dueño o admin leen"
  on public.pagos for select
  using (
    public.es_admin()
    or exists (
      select 1 from public.ferreterias f
      where f.id = pagos.ferreteria_id and f.owner_id = auth.uid()
    )
  );

-- Sin políticas de insert/update/delete: el navegador no puede activar ni modificar
-- suscripciones ni pagos. Solo el servidor con la service role key (que salta RLS).
