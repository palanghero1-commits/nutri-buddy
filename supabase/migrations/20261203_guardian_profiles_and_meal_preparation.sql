-- Apply once to an existing Supabase project.
create table if not exists public.guardian_profiles (
  id varchar(64) primary key,
  linked_user_email varchar(190),
  name varchar(150) not null,
  guardian_type varchar(30),
  mother_name varchar(150),
  father_name varchar(150),
  resident_address text,
  guardian_purok varchar(120),
  guardian_hacienda varchar(120),
  guardian_street varchar(160),
  guardian_barangay varchar(120),
  guardian_city_municipality varchar(120),
  guardian_province varchar(120),
  contact_number varchar(40),
  created_at timestamptz not null default now()
);

alter table public.children add column if not exists guardian_id varchar(64);
alter table public.meal_entries add column if not exists preparation_notes text not null default '';

insert into public.guardian_profiles (
  id, linked_user_email, name, guardian_type, mother_name, father_name, resident_address,
  guardian_purok, guardian_hacienda, guardian_street, guardian_barangay,
  guardian_city_municipality, guardian_province
)
select
  'legacy-' || c.id, c.created_by_email, coalesce(nullif(c.parent_name, ''), nullif(c.mother_name, ''), 'GUARDIAN NOT RECORDED'),
  c.guardian_type, c.mother_name, c.father_name, c.parent_address, c.guardian_purok,
  c.guardian_hacienda, c.guardian_street, c.guardian_barangay,
  c.guardian_city_municipality, c.guardian_province
from public.children c
where c.guardian_id is null
on conflict (id) do nothing;

update public.children
set guardian_id = 'legacy-' || id
where guardian_id is null;

do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'children_guardian_id_fkey'
  ) then
    alter table public.children
      add constraint children_guardian_id_fkey
      foreign key (guardian_id) references public.guardian_profiles(id) on delete set null;
  end if;
end $$;

alter table public.guardian_profiles enable row level security;

update public.users set
  name = upper(trim(name)),
  designation = upper(trim(coalesce(designation, ''))),
  resident_address = upper(trim(coalesce(resident_address, '')));

update public.children set
  first_name = upper(trim(first_name)),
  middle_name = upper(trim(coalesce(middle_name, ''))),
  last_name = upper(trim(last_name)),
  name = upper(trim(name)),
  parent_name = upper(trim(parent_name)),
  mother_name = upper(trim(mother_name)),
  father_name = upper(trim(father_name)),
  parent_address = upper(trim(coalesce(parent_address, ''))),
  guardian_purok = upper(trim(coalesce(guardian_purok, ''))),
  guardian_hacienda = upper(trim(coalesce(guardian_hacienda, ''))),
  guardian_street = upper(trim(coalesce(guardian_street, ''))),
  guardian_barangay = upper(trim(coalesce(guardian_barangay, ''))),
  guardian_city_municipality = upper(trim(coalesce(guardian_city_municipality, ''))),
  guardian_province = upper(trim(coalesce(guardian_province, ''))),
  assigned_bhw_name = upper(trim(coalesce(assigned_bhw_name, ''))),
  allergies = upper(trim(coalesce(allergies, '')));

update public.guardian_profiles set
  name = upper(trim(name)),
  mother_name = upper(trim(coalesce(mother_name, ''))),
  father_name = upper(trim(coalesce(father_name, ''))),
  resident_address = upper(trim(coalesce(resident_address, ''))),
  guardian_purok = upper(trim(coalesce(guardian_purok, ''))),
  guardian_hacienda = upper(trim(coalesce(guardian_hacienda, ''))),
  guardian_street = upper(trim(coalesce(guardian_street, ''))),
  guardian_barangay = upper(trim(coalesce(guardian_barangay, ''))),
  guardian_city_municipality = upper(trim(coalesce(guardian_city_municipality, ''))),
  guardian_province = upper(trim(coalesce(guardian_province, '')));

update public.meal_entries set
  preparation_notes = upper(trim(coalesce(preparation_notes, ''))),
  foods = coalesce((select jsonb_agg(to_jsonb(upper(trim(items.food)))) from jsonb_array_elements_text(public.meal_entries.foods) as items(food)), '[]'::jsonb);

update public.nutrition_action_plans set
  summary = upper(trim(summary)),
  recommendations = coalesce((select jsonb_agg(to_jsonb(upper(trim(items.item)))) from jsonb_array_elements_text(public.nutrition_action_plans.recommendations) as items(item)), '[]'::jsonb),
  target_summary = upper(trim(target_summary)),
  bhw_notes = upper(trim(coalesce(bhw_notes, '')));
