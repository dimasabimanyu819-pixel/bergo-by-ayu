-- =====================================================================
-- Bergo by Ayu: tabel, fungsi, dan keamanan (Row Level Security)
-- Jalankan sekali di Supabase > SQL Editor, lalu jalankan 02_data_awal.sql
-- =====================================================================

-- ---------- Tabel ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '', email text not null default '', phone text not null default '',
  address text not null default '', city text not null default '', province text not null default '', postal_code text not null default '',
  created_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('admin', 'customer')),
  primary key (user_id, role)
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, description text not null default '', material text not null default '',
  price integer not null check (price > 0), category text not null check (category in ('Kerudung Bergo', 'Aksesoris')),
  image_url text not null default '', images text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0), is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  color_name text not null, color_code text not null default '#EBC9CC', description text not null default '',
  images text[] not null default '{}', stock integer not null default 0 check (stock >= 0), sort_order integer not null default 0,
  unique (product_id, color_name)
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  order_number text not null unique, recipient_name text not null, phone text not null, email text not null,
  address text not null, city text not null, province text not null, postal_code text not null, note text not null default '',
  courier text not null, shipping_method text not null check (shipping_method in ('Reguler', 'Express')), shipping_cost integer not null,
  payment_method text not null, subtotal integer not null, total integer not null,
  status text not null default 'Menunggu Pembayaran' check (status in ('Menunggu Pembayaran', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan')),
  payment_status text not null default 'Belum dibayar', tracking_number text not null default '',
  stock_deducted boolean not null default false, paid_at timestamptz, created_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid references public.products on delete set null, variant_id uuid references public.product_variants on delete set null,
  product_name text not null, color_name text, image_url text not null default '',
  quantity integer not null check (quantity > 0), price integer not null, subtotal integer not null
);
create table public.carts (user_id uuid primary key references auth.users on delete cascade, items jsonb not null default '[]', updated_at timestamptz not null default now());
create table public.store_settings (id integer primary key check (id = 1), data jsonb not null);
create table public.messages (
  id uuid primary key default gen_random_uuid(), name text not null check (length(name) between 1 and 100), email text not null check (length(email) <= 200),
  message text not null check (length(message) between 1 and 2000), created_at timestamptz not null default now()
);
create index on public.product_variants (product_id);
create index on public.orders (user_id);
create index on public.orders (created_at);
create index on public.order_items (order_id);

-- ---------- Pengecekan role ----------
create function public.has_role(p_role text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = p_role);
$$;

-- Profil dan role "customer" dibuat otomatis saat ada akun baru
create function public.akun_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), new.email);
  insert into public.user_roles values (new.id, 'customer');
  return new;
end $$;
create trigger saat_akun_dibuat after insert on auth.users for each row execute function public.akun_baru();

-- Menjadikan akun sebagai admin. Hanya bisa dijalankan dari SQL Editor.
create function public.jadikan_admin(p_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  select id into v from auth.users where email = lower(p_email);
  if v is null then return 'GAGAL: akun ' || p_email || ' belum ada. Buat dulu di Authentication > Users.'; end if;
  insert into public.user_roles values (v, 'admin') on conflict do nothing;
  return 'BERHASIL: ' || p_email || ' sekarang admin.';
end $$;

-- ---------- Pesanan ----------
-- Fungsi dalam: mengurangi atau mengembalikan stok
create function public.atur_stok(p_order uuid, p_kurangi boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare i record; n integer; sudah boolean;
begin
  select stock_deducted into sudah from public.orders where id = p_order;
  if sudah = p_kurangi then return; end if;
  for i in select * from public.order_items where order_id = p_order order by variant_id, product_id loop
    if i.color_name is not null then
      if p_kurangi then update public.product_variants set stock = stock - i.quantity where id = i.variant_id and stock >= i.quantity;
      else update public.product_variants set stock = stock + i.quantity where id = i.variant_id; end if;
    else
      if p_kurangi then update public.products set stock = stock - i.quantity where id = i.product_id and stock >= i.quantity;
      else update public.products set stock = stock + i.quantity where id = i.product_id; end if;
    end if;
    get diagnostics n = row_count;
    if p_kurangi and n = 0 then raise exception 'Stok % % tidak cukup.', i.product_name, coalesce(i.color_name, ''); end if;
  end loop;
  update public.orders set stock_deducted = p_kurangi where id = p_order;
end $$;

-- Fungsi dalam: satu-satunya tempat status pesanan berubah
create function public.ganti_status(p_order uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if o.id is null then raise exception 'Pesanan tidak ditemukan.'; end if;
  if o.status = p_status then return; end if;
  if p_status in ('Menunggu Pembayaran', 'Dibatalkan') then
    perform public.atur_stok(p_order, false);
    update public.orders set status = p_status, paid_at = null, payment_status = case when p_status = 'Dibatalkan' then 'Dibatalkan' else 'Belum dibayar' end where id = p_order;
  else
    perform public.atur_stok(p_order, true);
    if o.payment_method = 'COD' and p_status in ('Diproses', 'Dikirim') then
      update public.orders set status = p_status, payment_status = 'Bayar di tempat', paid_at = null where id = p_order;
    else
      update public.orders set status = p_status, payment_status = 'Lunas', paid_at = coalesce(paid_at, now()) where id = p_order;
    end if;
  end if;
end $$;

-- Membuat pesanan. Harga, ongkir, dan stok dicek di server.
create function public.buat_pesanan(d jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); k jsonb; s jsonb; it jsonb; p public.products; v public.product_variants; q integer; sub integer := 0; ongkir integer; oid uuid := gen_random_uuid(); no text;
begin
  if u is null then raise exception 'Silakan masuk dulu.'; end if;
  if coalesce(jsonb_array_length(d -> 'items'), 0) not between 1 and 100 then raise exception 'Keranjang masih kosong.'; end if;
  if exists (select 1 from unnest(array['recipient_name', 'phone', 'email', 'address', 'city', 'province', 'postal_code']) f where coalesce(trim(d ->> f), '') = '') then raise exception 'Data penerima belum lengkap.'; end if;
  if length(d::text) > 20000 then raise exception 'Data pesanan terlalu panjang.'; end if;
  select data into s from public.store_settings where id = 1;
  select c into k from jsonb_array_elements(s -> 'couriers') c where c ->> 'name' = d ->> 'courier' and (c ->> 'active')::boolean;
  if k is null then raise exception 'Ekspedisi tidak tersedia.'; end if;
  if coalesce(d ->> 'shipping_method', '') not in ('Reguler', 'Express') then raise exception 'Pilih layanan pengiriman.'; end if;
  if not (d ->> 'payment_method' = 'QRIS' or (d ->> 'payment_method' = 'E-Wallet' and coalesce(s ->> 'ewallet', '') <> '') or (d ->> 'payment_method' = 'COD' and (s ->> 'cod')::boolean)
    or exists (select 1 from jsonb_array_elements(s -> 'banks') b where 'Transfer Bank ' || (b ->> 'name') = d ->> 'payment_method')) is not false then raise exception 'Metode pembayaran tidak tersedia.'; end if;
  ongkir := case when d ->> 'shipping_method' = 'Express' then (k ->> 'express')::integer else (k ->> 'reguler')::integer end;
  no := 'BA-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.orders (id, user_id, order_number, recipient_name, phone, email, address, city, province, postal_code, note, courier, shipping_method, shipping_cost, payment_method, subtotal, total)
  values (oid, u, no, d ->> 'recipient_name', d ->> 'phone', d ->> 'email', d ->> 'address', d ->> 'city', d ->> 'province', d ->> 'postal_code', coalesce(d ->> 'note', ''), d ->> 'courier', d ->> 'shipping_method', ongkir, d ->> 'payment_method', 0, 0);
  for it in select * from jsonb_array_elements(d -> 'items') loop
    q := (it ->> 'quantity')::integer; v := null;
    if q is null or q < 1 then raise exception 'Jumlah barang tidak benar.'; end if;
    select * into p from public.products where id = (it ->> 'product_id')::uuid and is_active;
    if p.id is null then raise exception 'Ada produk yang sudah tidak dijual.'; end if;
    if exists (select 1 from public.product_variants where product_id = p.id) then
      select * into v from public.product_variants where id = (it ->> 'variant_id')::uuid and product_id = p.id;
      if v.id is null then raise exception 'Warna tidak tersedia.'; end if;
    end if;
    if coalesce(v.stock, p.stock) < q then raise exception 'Stok % % tinggal %.', p.name, coalesce(v.color_name, ''), coalesce(v.stock, p.stock); end if;
    insert into public.order_items (order_id, product_id, variant_id, product_name, color_name, image_url, quantity, price, subtotal)
    values (oid, p.id, v.id, p.name, v.color_name, coalesce(v.images[1], p.images[1], ''), q, p.price, p.price * q);
    sub := sub + p.price * q;
  end loop;
  update public.orders set subtotal = sub, total = sub + ongkir where id = oid;
  if d ->> 'payment_method' = 'COD' then perform public.ganti_status(oid, 'Diproses'); end if;
  return no;
end $$;

create function public.batalkan_pesanan(p_order uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.orders where id = p_order and user_id = auth.uid() and status = 'Menunggu Pembayaran' for update) then raise exception 'Pesanan ini sudah tidak bisa dibatalkan.'; end if;
  perform public.ganti_status(p_order, 'Dibatalkan');
end $$;

-- SIMULASI PEMBAYARAN, hanya untuk demonstrasi.
-- HAPUS fungsi ini sebelum menerima uang sungguhan (drop function public.simulasi_bayar).
-- Gantinya: webhook Midtrans/Xendit memanggil public.ganti_status(id, 'Dibayar') dengan kunci service_role.
create function public.simulasi_bayar(p_order uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.orders where id = p_order and user_id = auth.uid() and status = 'Menunggu Pembayaran' for update) then raise exception 'Pesanan ini tidak sedang menunggu pembayaran.'; end if;
  perform public.ganti_status(p_order, 'Dibayar');
end $$;

create function public.admin_ubah_pesanan(p_order uuid, p_status text, p_resi text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role('admin') then raise exception 'Hanya admin yang boleh melakukan ini.'; end if;
  if p_status = 'Dikirim' and coalesce(trim(p_resi), '') = '' then raise exception 'Isi nomor resi dulu.'; end if;
  perform public.ganti_status(p_order, p_status);
  update public.orders set tracking_number = coalesce(trim(p_resi), '') where id = p_order;
end $$;

-- ---------- Izin menjalankan fungsi ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.has_role(text) to anon, authenticated;
grant execute on function public.buat_pesanan(jsonb), public.batalkan_pesanan(uuid), public.simulasi_bayar(uuid), public.admin_ubah_pesanan(uuid, text, text) to authenticated;
grant execute on function public.ganti_status(uuid, text) to service_role;

-- ---------- Izin tabel ----------
revoke all on all tables in schema public from anon, authenticated;
grant select on public.products, public.product_variants, public.store_settings to anon, authenticated;
grant insert, update, delete on public.products, public.product_variants, public.store_settings to authenticated;
grant insert (name, email, message) on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;
grant select on public.profiles, public.user_roles, public.orders, public.order_items to authenticated;
grant update (full_name, phone, address, city, province, postal_code) on public.profiles to authenticated;
grant select, insert, update on public.carts to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.carts enable row level security;
alter table public.store_settings enable row level security;
alter table public.messages enable row level security;

create policy "Profil: lihat milik sendiri atau admin" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role('admin'));
create policy "Profil: ubah milik sendiri" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Role: lihat milik sendiri atau admin" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));
create policy "Produk: semua orang melihat yang aktif" on public.products for select using (is_active or public.has_role('admin'));
create policy "Produk: admin mengelola" on public.products for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "Varian: semua orang melihat" on public.product_variants for select using (true);
create policy "Varian: admin mengelola" on public.product_variants for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "Pesanan: lihat milik sendiri atau admin" on public.orders for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));
create policy "Item: ikut pesanannya" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.has_role('admin'))));
create policy "Keranjang: milik sendiri" on public.carts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Pengaturan: semua orang melihat" on public.store_settings for select using (true);
create policy "Pengaturan: admin mengelola" on public.store_settings for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "Pesan: siapa pun boleh mengirim" on public.messages for insert to anon, authenticated with check (true);
create policy "Pesan: admin membaca" on public.messages for select to authenticated using (public.has_role('admin'));
create policy "Pesan: admin menghapus" on public.messages for delete to authenticated using (public.has_role('admin'));

-- ---------- Penyimpanan foto ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('produk', 'produk', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']) on conflict (id) do nothing;
create policy "Foto: admin mengunggah" on storage.objects for insert to authenticated with check (bucket_id = 'produk' and public.has_role('admin'));
create policy "Foto: admin melihat" on storage.objects for select to authenticated using (bucket_id = 'produk' and public.has_role('admin'));
create policy "Foto: admin menghapus" on storage.objects for delete to authenticated using (bucket_id = 'produk' and public.has_role('admin'));
