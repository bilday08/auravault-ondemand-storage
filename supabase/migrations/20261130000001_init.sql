-- Aura Vault — schema khởi tạo
-- Quy ước: client chỉ ĐỌC qua RLS (chủ sở hữu hoặc admin). Mọi thao tác GHI đi qua
-- Server Action (đã kiểm tra quyền + tính lại giá ở server) dùng secret key.

create extension if not exists pgcrypto;

-- ============ ENUMS ============
create type public.user_role as enum ('customer', 'admin');
create type public.segment as enum ('student', 'renovation');
create type public.order_status as enum (
  'pending_payment', 'scheduled', 'picking_up', 'stored', 'returning', 'completed', 'cancelled'
);
create type public.box_status as enum (
  'awaiting_pickup', 'picked_up', 'stored', 'out_for_delivery', 'returned'
);
create type public.photo_stage as enum ('packing', 'shelf', 'delivery');
create type public.delivery_kind as enum ('pickup', 'return', 'partial_return');
create type public.delivery_status as enum ('scheduled', 'en_route', 'arrived', 'done', 'cancelled');
create type public.payment_kind as enum (
  'upfront', 'deposit', 'storage', 'extension', 'partial_return', 'final'
);
create type public.payment_status as enum ('pending', 'paid');
create type public.change_kind as enum ('extend', 'reschedule_return');
create type public.claim_status as enum ('open', 'reviewing', 'resolved');

create sequence public.order_code_seq start 1001;
create sequence public.box_code_seq start 1;
create sequence public.delivery_code_seq start 501;
create sequence public.claim_code_seq start 101;

-- ============ PROFILES ============
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'customer',
  student_verified boolean not null default false,
  student_card_path text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ============ KHO & TÀI XẾ ============
create table public.warehouse_zones (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  has_ac boolean not null default false,
  description text
);

create table public.env_readings (
  id bigint generated always as identity primary key,
  zone_id uuid not null references public.warehouse_zones (id) on delete cascade,
  temperature numeric(4, 1) not null,
  humidity numeric(4, 1) not null,
  recorded_at timestamptz not null default now()
);
create index env_readings_zone_time on public.env_readings (zone_id, recorded_at desc);

create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  vehicle_plate text not null,
  vehicle_type text not null
);

-- ============ ĐƠN HÀNG ============
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('AV-' || nextval('public.order_code_seq')),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  segment public.segment not null,
  plan_code text not null,
  quantity int not null,
  box_count int not null,
  duration_unit text not null check (duration_unit in ('week', 'month')),
  duration_qty int not null,
  packing text not null check (packing in ('full', 'self')),
  transport text not null check (transport in ('pooled', 'express')),
  floors int not null default 1,
  medium_furniture int not null default 0,
  large_furniture int not null default 0,
  group_booking boolean not null default false,
  renovation_payment text,
  contact_name text not null,
  contact_phone text not null,
  address text not null,
  district text not null,
  note text,
  pickup_date date not null,
  pickup_slot text not null,
  start_date date,
  end_date date,
  status public.order_status not null default 'pending_payment',
  quote jsonb not null,
  total int not null,
  due_now int not null,
  due_later int not null,
  storage_per_period int not null,
  refundable_deposit int not null default 0,
  zone_id uuid references public.warehouse_zones (id),
  created_at timestamptz not null default now()
);
create index orders_customer on public.orders (customer_id, created_at desc);

create table public.boxes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('AV-BX-' || lpad(nextval('public.box_code_seq')::text, 5, '0')),
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'box' check (kind in ('box', 'furniture')),
  size text not null default 'M',
  label text,
  items text[] not null default '{}',
  fragile boolean not null default false,
  seal_no text,
  status public.box_status not null default 'awaiting_pickup',
  zone_id uuid references public.warehouse_zones (id),
  shelf text,
  insured_value int not null default 2000000,
  stored_at timestamptz,
  created_at timestamptz not null default now()
);
create index boxes_order on public.boxes (order_id);
create index boxes_customer on public.boxes (customer_id);

create table public.box_photos (
  id uuid primary key default gen_random_uuid(),
  box_id uuid not null references public.boxes (id) on delete cascade,
  stage public.photo_stage not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);
create index box_photos_box on public.box_photos (box_id);

create table public.box_events (
  id bigint generated always as identity primary key,
  box_id uuid not null references public.boxes (id) on delete cascade,
  status public.box_status not null,
  note text,
  created_at timestamptz not null default now()
);
create index box_events_box on public.box_events (box_id, created_at);

create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('CH-' || nextval('public.delivery_code_seq')),
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  kind public.delivery_kind not null,
  box_ids uuid[] not null default '{}',
  mode text not null check (mode in ('pooled', 'express', 'standard')),
  scheduled_date date not null,
  slot text not null,
  address text not null,
  district text not null,
  fee int not null default 0,
  status public.delivery_status not null default 'scheduled',
  driver_id uuid references public.drivers (id),
  started_at timestamptz,
  arrived_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index deliveries_order on public.deliveries (order_id);

create table public.handover_signatures (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  delivery_id uuid references public.deliveries (id) on delete set null,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  signer_name text not null,
  signature_path text not null,
  signed_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  kind public.payment_kind not null,
  label text not null,
  amount int not null,
  status public.payment_status not null default 'pending',
  method text,
  due_date date,
  paid_at timestamptz,
  invoice_requested boolean not null default false,
  created_at timestamptz not null default now()
);
create index payments_order on public.payments (order_id);

create table public.schedule_changes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  kind public.change_kind not null,
  periods int not null default 0,
  old_date date,
  new_date date,
  fee int not null default 0,
  auto boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  link text,
  image_path text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user on public.notifications (user_id, created_at desc);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('KN-' || nextval('public.claim_code_seq')),
  order_id uuid not null references public.orders (id) on delete cascade,
  box_id uuid references public.boxes (id) on delete set null,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  description text not null,
  photo_path text,
  status public.claim_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  delivery_id uuid references public.deliveries (id) on delete set null,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  persona text,
  rating int check (rating between 1 and 5),
  ease int check (ease between 1 and 5),
  trust int check (trust between 1 and 5),
  would_use text,
  comment text,
  created_at timestamptz not null default now()
);

-- ============ RLS ============
alter table public.profiles enable row level security;
alter table public.warehouse_zones enable row level security;
alter table public.env_readings enable row level security;
alter table public.drivers enable row level security;
alter table public.orders enable row level security;
alter table public.boxes enable row level security;
alter table public.box_photos enable row level security;
alter table public.box_events enable row level security;
alter table public.deliveries enable row level security;
alter table public.handover_signatures enable row level security;
alter table public.payments enable row level security;
alter table public.schedule_changes enable row level security;
alter table public.notifications enable row level security;
alter table public.claims enable row level security;
alter table public.reviews enable row level security;
alter table public.feedback enable row level security;

create policy "profiles: own or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());

create policy "zones: authenticated read" on public.warehouse_zones
  for select to authenticated using (true);
create policy "env: authenticated read" on public.env_readings
  for select to authenticated using (true);
create policy "drivers: authenticated read" on public.drivers
  for select to authenticated using (true);

create policy "orders: own or admin" on public.orders
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "boxes: own or admin" on public.boxes
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "deliveries: own or admin" on public.deliveries
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "signatures: own or admin" on public.handover_signatures
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "payments: own or admin" on public.payments
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "changes: own or admin" on public.schedule_changes
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "notifications: own or admin" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "claims: own or admin" on public.claims
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "reviews: own or admin" on public.reviews
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_admin());
create policy "feedback: admin" on public.feedback
  for select to authenticated using (public.is_admin());

create policy "box_photos: owner or admin" on public.box_photos
  for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.boxes b where b.id = box_id and b.customer_id = (select auth.uid())
    )
  );
create policy "box_events: owner or admin" on public.box_events
  for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.boxes b where b.id = box_id and b.customer_id = (select auth.uid())
    )
  );

-- ============ REALTIME ============
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.boxes;
alter publication supabase_realtime add table public.deliveries;
alter publication supabase_realtime add table public.orders;

-- ============ STORAGE (private, đọc qua signed URL) ============
insert into storage.buckets (id, name, public)
values
  ('box-photos', 'box-photos', false),
  ('signatures', 'signatures', false),
  ('student-cards', 'student-cards', false),
  ('claims', 'claims', false)
on conflict (id) do nothing;
