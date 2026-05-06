create extension if not exists pgcrypto;

create table if not exists public.libros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null check (length(btrim(titulo)) > 0),
  autor text not null check (length(btrim(autor)) > 0),
  editorial text,
  anio_publicacion integer check (anio_publicacion is null or anio_publicacion between 1000 and 2100),
  categoria text,
  isbn text,
  descripcion text,
  documento_url text not null,
  documento_nombre text not null,
  documento_tipo text not null default 'application/pdf',
  documento_tamano bigint not null check (documento_tamano > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists libros_user_id_created_at_idx
  on public.libros (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists libros_set_updated_at on public.libros;
create trigger libros_set_updated_at
before update on public.libros
for each row execute function public.set_updated_at();

alter table public.libros enable row level security;

drop policy if exists "libros_select_own" on public.libros;
drop policy if exists "libros_insert_own" on public.libros;
drop policy if exists "libros_update_own" on public.libros;
drop policy if exists "libros_delete_own" on public.libros;

create policy "libros_select_own"
on public.libros for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "libros_insert_own"
on public.libros for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "libros_update_own"
on public.libros for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "libros_delete_own"
on public.libros for delete
to authenticated
using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('libros', 'libros', true, 10485760, array['application/pdf'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "libros_storage_select_own" on storage.objects;
drop policy if exists "libros_storage_insert_own_pdf" on storage.objects;
drop policy if exists "libros_storage_update_own_pdf" on storage.objects;
drop policy if exists "libros_storage_delete_own" on storage.objects;

create policy "libros_storage_select_own"
on storage.objects for select
to authenticated
using (
  bucket_id = 'libros'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "libros_storage_insert_own_pdf"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'libros'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "libros_storage_update_own_pdf"
on storage.objects for update
to authenticated
using (
  bucket_id = 'libros'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'libros'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "libros_storage_delete_own"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'libros'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
