create table if not exists public.nutrition_records (
  id varchar(64) primary key,
  child_id varchar(64) not null references public.children(id) on delete cascade,
  date_value date not null,
  record_type varchar(20) not null check (record_type in ('vitamin', 'additional_food')),
  item_name varchar(180) not null,
  amount numeric(8,2) not null check (amount > 0),
  unit varchar(40) not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_nutrition_record_child_date
  on public.nutrition_records(child_id, date_value);

alter table public.nutrition_records enable row level security;
