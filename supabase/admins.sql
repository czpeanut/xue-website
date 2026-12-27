-- 後台權限修正：只有名單上的帳號能讀草稿、改文章
-- 使用方式：把下一段的 email 換成你的後台登入 email，整份貼到 Supabase 的 SQL Editor 執行。
-- 之後要新增管理員：先在 Authentication → Users 建立帳號，再改 email 重新執行一次。

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

do $$
declare
  admin_email text := '請換成你的後台登入email';
  admin_id uuid;
begin
  select id into admin_id from auth.users where lower(email) = lower(admin_email);
  if admin_id is null then
    raise exception '找不到帳號 %，請確認 email 後再執行（目前沒有任何變更）', admin_email;
  end if;
  insert into public.admins (user_id) values (admin_id) on conflict do nothing;
end $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

drop policy if exists "Admin can read all articles" on public.articles;
create policy "Admin can read all articles" on public.articles
  for select to authenticated using (published or (select public.is_admin()));

drop policy if exists "Admin can insert articles" on public.articles;
create policy "Admin can insert articles" on public.articles
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "Admin can update articles" on public.articles;
create policy "Admin can update articles" on public.articles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admin can delete articles" on public.articles;
create policy "Admin can delete articles" on public.articles
  for delete to authenticated using ((select public.is_admin()));
