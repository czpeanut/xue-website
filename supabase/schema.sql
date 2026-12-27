-- 粹學文理補習班網站｜Supabase 資料庫設定
-- 使用方式：到 Supabase 專案的 SQL Editor，貼上整份檔案後執行一次即可。

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null check (category in ('news', 'private', 'study')),
  title text not null,
  excerpt text default '',
  content_markdown text default '',
  content_html text default '',
  date date not null default current_date,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 開啟資料列安全性（Row Level Security），這是整個權限控管的核心：
-- 一般訪客（anon）只能讀「已發布」的文章；只有 public.admins 名單上的管理員才能新增／編輯／刪除／看草稿。
alter table public.articles enable row level security;

drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles for select
  to anon
  using (published = true);

-- 後台權限（誰是管理員）設定在 admins.sql，請接著執行那一份。

-- 自動維護 updated_at 欄位
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_articles_updated_at on public.articles;
create trigger set_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();
