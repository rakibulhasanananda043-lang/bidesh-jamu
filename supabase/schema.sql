-- Bidesh Jamu public research data. Read-only for the public API.

create table public.universities (
  id text primary key,
  pos integer not null unique,
  region text not null,
  name text,
  country text,
  city text,
  type text,
  admissions text,
  aid_page text,
  subject text,
  subject_cat text,
  sat text,
  aid text,
  named_scholarship text,
  full_ride text,
  cost text,
  net_cost text,
  aid_form text,
  fee text,
  deadline text,
  aid_deadline text,
  source text,
  checked text,
  notes text,
  entrepreneurship text,
  platform text,
  test_policy text,
  avg_aid text,
  intl_pct text,
  renewable text,
  scholarship_types text,
  all_scholarships text,
  extra_scholarships text,
  fellowships text,
  grants text,
  summer text,
  leadership text,
  short_courses text,
  incubators text,
  opp_source text,
  kind text,
  deadline_date date,
  aid_deadline_date date,
  ielts text,
  english text,
  early text,
  intl_page text,
  essays text,
  interview text,
  contact text,
  stem text,
  hsc text,
  npc text,
  subject_page text
);
create index universities_region_idx on public.universities (region);
alter table public.universities enable row level security;
create policy "universities are public to read" on public.universities for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.universities from anon, authenticated;

create table public.scholarships (
  id text primary key,
  pos integer not null unique,
  region text not null,
  name text,
  university text,
  provider text,
  type text,
  country text,
  value text,
  coverage text,
  eligibility text,
  bd_eligible text,
  deadline text,
  link text,
  separate text,
  source text,
  checked text,
  notes text,
  deadline_date date
);
create index scholarships_region_idx on public.scholarships (region);
alter table public.scholarships enable row level security;
create policy "scholarships are public to read" on public.scholarships for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.scholarships from anon, authenticated;

create table public.opportunities (
  id text primary key,
  pos integer not null unique,
  region text not null,
  university text,
  name text,
  type text,
  who text,
  funding text,
  deadline text,
  link text,
  source text,
  checked text,
  notes text,
  deadline_date date
);
create index opportunities_region_idx on public.opportunities (region);
alter table public.opportunities enable row level security;
create policy "opportunities are public to read" on public.opportunities for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.opportunities from anon, authenticated;

create table public.sources (
  id text primary key,
  pos integer not null unique,
  region text not null,
  name text,
  url text,
  note text
);
create index sources_region_idx on public.sources (region);
alter table public.sources enable row level security;
create policy "sources are public to read" on public.sources for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.sources from anon, authenticated;
