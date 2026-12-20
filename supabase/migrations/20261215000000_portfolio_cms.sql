begin;

create table public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from anon, authenticated;

create function public.is_portfolio_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.portfolio_admins where user_id = auth.uid()) $$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create table public.portfolio_projects (
  id text primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position integer not null default 0 check (position >= 0),
  status text not null default 'draft' check (status in ('draft','published')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table public.portfolio_site (
  id boolean primary key default true check (id),
  data jsonb not null check (jsonb_typeof(data) = 'object')
);

create table public.portfolio_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  company text not null default '' check (char_length(company) <= 100),
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 5 and 1500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table public.portfolio_activity (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) between 1 and 300),
  created_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;
alter table public.portfolio_site enable row level security;
alter table public.portfolio_reviews enable row level security;
alter table public.portfolio_activity enable row level security;
revoke all on public.portfolio_projects, public.portfolio_site, public.portfolio_reviews, public.portfolio_activity from anon, authenticated;
grant select on public.portfolio_projects, public.portfolio_site, public.portfolio_reviews to anon, authenticated;
grant insert, update, delete on public.portfolio_projects, public.portfolio_site to authenticated;
grant update(status), delete on public.portfolio_reviews to authenticated;
grant select, insert on public.portfolio_activity to authenticated;
grant usage on sequence public.portfolio_activity_id_seq to authenticated;

create policy portfolio_published on public.portfolio_projects for select using (status = 'published');
create policy portfolio_project_admin on public.portfolio_projects for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy portfolio_site_read on public.portfolio_site for select using (true);
create policy portfolio_site_admin on public.portfolio_site for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy portfolio_review_public on public.portfolio_reviews for select using (status = 'approved');
create policy portfolio_review_admin on public.portfolio_reviews for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy portfolio_activity_admin on public.portfolio_activity for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));

create function public.reorder_portfolio_projects(ordered_ids text[]) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
  update public.portfolio_projects as p set position = (o.position - 1)::integer
  from unnest(ordered_ids) with ordinality as o(id, position) where p.id = o.id;
end;
$$;
create function public.save_portfolio_content(site_data jsonb, featured_ids text[]) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
  update public.portfolio_site set data = site_data where id;
  update public.portfolio_projects set data = jsonb_set(data, '{featured}', to_jsonb(id = any(featured_ids)))
  where (data->>'featured')::boolean is distinct from (id = any(featured_ids));
end;
$$;
revoke all on function public.reorder_portfolio_projects(text[]), public.save_portfolio_content(jsonb,text[]) from public;
grant execute on function public.reorder_portfolio_projects(text[]), public.save_portfolio_content(jsonb,text[]) to authenticated;

-- The public API takes only form fields. The caller cannot set the status or timestamp.
create function public.submit_portfolio_review(reviewer text, brand text, stars integer, review text)
returns void language sql security definer set search_path = ''
as $$
  insert into public.portfolio_reviews(name, company, rating, comment)
  values (btrim(reviewer), coalesce(btrim(brand), ''), stars, btrim(review));
$$;
revoke all on function public.submit_portfolio_review(text,text,integer,text) from public;
grant execute on function public.submit_portfolio_review(text,text,integer,text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-artwork', 'portfolio-artwork', false, 20971520, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy portfolio_storage_admin on storage.objects for all to authenticated
using (bucket_id = 'portfolio-artwork' and (select public.is_portfolio_admin()))
with check (bucket_id = 'portfolio-artwork' and (select public.is_portfolio_admin()));

-- A visitor can sign a URL only for artwork currently referenced by public content.
create function public.is_published_artwork(object_name text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.portfolio_projects p
    where p.status = 'published' and (
      p.data->'cover'->>'src' = 'cms:' || object_name
      or exists (select 1 from jsonb_array_elements(coalesce(p.data->'images','[]'::jsonb)) i where i->>'src' = 'cms:' || object_name)
    )
  ) or exists (
    select 1 from public.portfolio_site s
    cross join lateral jsonb_path_query(s.data, '$.**.src') as src(value)
    where src.value = to_jsonb('cms:' || object_name)
  );
$$;
revoke all on function public.is_published_artwork(text) from public;
grant execute on function public.is_published_artwork(text) to anon, authenticated;
create policy portfolio_storage_read on storage.objects for select to anon, authenticated
using (bucket_id = 'portfolio-artwork' and public.is_published_artwork(name));

commit;
