-- WYSIWYG Page & Theme Builder Documents (Elementor-class studio)
create table if not exists public.page_builder_documents (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  kind text not null check (kind in ('system', 'global-part', 'custom')),
  title text not null check (char_length(title) between 1 and 140),
  description text not null default '' check (char_length(description) <= 400),
  status text not null default 'draft' check (status in ('draft', 'published')),
  draft_tree jsonb not null,
  published_tree jsonb,
  google_fonts text[] not null default '{}' check (coalesce(array_length(google_fonts, 1), 0) <= 24),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists page_builder_documents_kind_status_idx
  on public.page_builder_documents (kind, status);

create index if not exists page_builder_documents_updated_at_desc_idx
  on public.page_builder_documents (updated_at desc);

alter table public.page_builder_documents enable row level security;

revoke all on public.page_builder_documents from anon, authenticated;
grant select on public.page_builder_documents to anon, authenticated;
grant insert, update, delete on public.page_builder_documents to authenticated;

create policy "Public can read published page builder docs; admin reads all"
  on public.page_builder_documents
  for select
  to anon, authenticated
  using (
    status = 'published'
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can insert page builder docs"
  on public.page_builder_documents
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update page builder docs"
  on public.page_builder_documents
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete page builder docs"
  on public.page_builder_documents
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
