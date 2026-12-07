-- Backoffice de KickShop: permisos de administración y almacenamiento de imágenes.
-- Ejecutar una sola vez en Supabase > SQL Editor. Es seguro volver a ejecutarlo.

-- 1. Tabla de administradores ------------------------------------------------
create table if not exists public.admins (
    user_id uuid primary key references auth.users (id) on delete cascade,
    created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self" on public.admins
    for select to authenticated
    using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2. Catálogo: lectura pública, escritura solo para administradores ----------
alter table public.products enable row level security;
alter table public.products_sizes enable row level security;
alter table public.sizes enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
    for select using (true);

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
    for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists "products_sizes_public_read" on public.products_sizes;
create policy "products_sizes_public_read" on public.products_sizes
    for select using (true);

drop policy if exists "products_sizes_admin_write" on public.products_sizes;
create policy "products_sizes_admin_write" on public.products_sizes
    for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists "sizes_public_read" on public.sizes;
create policy "sizes_public_read" on public.sizes
    for select using (true);

-- 3. Bucket público para las imágenes de producto ----------------------------
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do update set public = true;

drop policy if exists "products_images_admin_insert" on storage.objects;
create policy "products_images_admin_insert" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'products' and public.is_admin());

drop policy if exists "products_images_admin_update" on storage.objects;
create policy "products_images_admin_update" on storage.objects
    for update to authenticated
    using (bucket_id = 'products' and public.is_admin());

drop policy if exists "products_images_admin_delete" on storage.objects;
create policy "products_images_admin_delete" on storage.objects
    for delete to authenticated
    using (bucket_id = 'products' and public.is_admin());

-- 4. Dar de alta a un administrador ------------------------------------------
-- Primero crea el usuario en Authentication > Users > Add user (con contraseña)
-- y después ejecuta, cambiando el correo:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'correo@ejemplo.com';
