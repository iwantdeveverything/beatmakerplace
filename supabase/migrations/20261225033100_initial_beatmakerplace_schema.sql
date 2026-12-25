-- 1. Public Beat Catalog
create table public.beats (
  id text primary key check (char_length(id) between 1 and 128),
  title text not null check (char_length(title) between 1 and 160),
  producer text not null check (char_length(producer) between 1 and 120),
  bpm integer not null check (bpm between 40 and 300),
  musical_key text not null check (char_length(musical_key) between 1 and 30),
  genre text not null check (char_length(genre) between 1 and 80),
  tags text[] not null default '{}' check (coalesce(array_length(tags, 1), 0) <= 20),
  youtube_url text not null check (char_length(youtube_url) between 1 and 500),
  youtube_video_id text not null check (char_length(youtube_video_id) between 1 and 32),
  cover_url text not null default '' check (char_length(cover_url) <= 1000),
  price_standard numeric(10,2) not null check (price_standard >= 0 and price_standard <= 1000000),
  price_wav numeric(10,2) check (price_wav is null or (price_wav >= 0 and price_wav <= 1000000)),
  price_stems numeric(10,2) check (price_stems is null or (price_stems >= 0 and price_stems <= 1000000)),
  price_exclusive numeric(10,2) not null check (price_exclusive >= 0 and price_exclusive <= 1000000),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index beats_created_at_desc_idx on public.beats (created_at desc);
create index beats_available_genre_idx on public.beats (is_available, genre);

alter table public.beats enable row level security;

revoke all on public.beats from anon, authenticated;
grant select on public.beats to anon, authenticated;
grant insert, update, delete on public.beats to authenticated;

create policy "Public can read available beats; admin reads all"
  on public.beats
  for select
  to anon, authenticated
  using (
    is_available = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can insert beats"
  on public.beats
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update beats"
  on public.beats
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete beats"
  on public.beats
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 2. White-Label Store Settings (single row: id = 'store')
create table public.store_settings (
  id text primary key check (id = 'store'),
  brand_name text not null check (char_length(brand_name) between 1 and 100),
  producer_name text not null check (char_length(producer_name) between 1 and 100),
  tagline text not null default '' check (char_length(tagline) <= 200),
  hero_badge_text text not null default '' check (char_length(hero_badge_text) <= 120),
  hero_title text not null check (char_length(hero_title) between 1 and 200),
  hero_subtitle text not null check (char_length(hero_subtitle) between 1 and 500),
  whatsapp_phone text not null check (char_length(whatsapp_phone) between 6 and 25),
  currency_symbol text not null default '$' check (char_length(currency_symbol) between 1 and 10),
  currency_code text not null default 'USD' check (char_length(currency_code) between 1 and 10),
  social_links jsonb not null default '{}'::jsonb,
  license_tiers jsonb not null default '[]'::jsonb,
  faq_items jsonb not null default '[]'::jsonb,
  gtm_container_id text not null default '' check (char_length(gtm_container_id) <= 32),
  cookie_banner_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

revoke all on public.store_settings from anon, authenticated;
grant select on public.store_settings to anon, authenticated;
grant insert, update on public.store_settings to authenticated;

create policy "Public can read store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (id = 'store');

create policy "Admin can insert store settings"
  on public.store_settings
  for insert
  to authenticated
  with check (
    id = 'store'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can update store settings"
  on public.store_settings
  for update
  to authenticated
  using (
    id = 'store'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    id = 'store'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

insert into public.store_settings (
  id,
  brand_name,
  producer_name,
  tagline,
  hero_badge_text,
  hero_title,
  hero_subtitle,
  whatsapp_phone,
  currency_symbol,
  currency_code,
  social_links,
  license_tiers,
  faq_items,
  gtm_container_id,
  cookie_banner_enabled
) values (
  'store',
  'BeatMakerPlace',
  'BeatMaker',
  'Official Producer Store',
  'Catálogo oficial · Licencias directas sin comisiones ocultas',
  'Encontrá el sonido perfecto para tu próximo lanzamiento',
  'Escuchá el catálogo en tiempo real, compará licencias MP3, WAV, Trackout Stems o Exclusivas y cerrá tu instrumental directo por WhatsApp con el productor.',
  '521234567890',
  '$',
  'USD',
  '{"instagram":"https://instagram.com","youtube":"https://youtube.com"}'::jsonb,
  '[
    {
      "id": "mp3",
      "name": "Licencia Básica (MP3)",
      "tagline": "Ideal para demos, mixtapes y lanzamientos independientes",
      "defaultPrice": 29.99,
      "format": "MP3 320kbps sin tags",
      "streamLimit": "Hasta 10,000 reproducciones",
      "features": [
        "Archivo MP3 320kbps sin marcas de voz",
        "Hasta 10,000 streams en Spotify / Apple Music",
        "1 video musical monetizado en YouTube",
        "Entrega inmediata vía WhatsApp / Drive"
      ],
      "isPopular": false
    },
    {
      "id": "wav",
      "name": "Licencia Studio (WAV Master)",
      "tagline": "Calidad de estudio sin compresión para lanzamientos comerciales",
      "defaultPrice": 49.99,
      "format": "WAV 24-bit + MP3 320kbps",
      "streamLimit": "Hasta 100,000 reproducciones",
      "features": [
        "Master WAV 24-bit sin comprimir + MP3",
        "Hasta 100,000 streams monetizados",
        "Distribución comercial en todas las plataformas",
        "Shows en vivo y radio local incluidos"
      ],
      "isPopular": true
    },
    {
      "id": "stems",
      "name": "Licencia Pro (Trackout Stems)",
      "tagline": "Control total de mezcla para tu ingeniero de sonido",
      "defaultPrice": 99.99,
      "format": "Stems WAV separados + Master WAV",
      "streamLimit": "Streams ilimitados",
      "features": [
        "Pistas individuales (Stems WAV) de cada instrumento",
        "Master WAV 24-bit + MP3 sin marcas",
        "Reproducciones y ventas digitales ilimitadas",
        "Prioridad de soporte y ajustes de estructura"
      ],
      "isPopular": false
    },
    {
      "id": "exclusive",
      "name": "Derechos Exclusivos",
      "tagline": "El beat se retira del catálogo y pasa a ser exclusivamente tuyo",
      "defaultPrice": 249.99,
      "format": "Full Trackout Stems + Contrato Exclusivo",
      "streamLimit": "Explotación comercial ilimitada",
      "features": [
        "Retiro inmediato del beat de la tienda pública",
        "Todos los Stems WAV + Master WAV 24-bit",
        "Contrato de cesión de derechos exclusivos",
        "Explotación global ilimitada en todo medio"
      ],
      "isPopular": false
    }
  ]'::jsonb,
  '[
    {
      "question": "¿Cómo recibo los archivos después de elegir mi licencia?",
      "answer": "Al hacer clic en licenciar, se abre un chat directo por WhatsApp con el productor con los datos exactos del beat y la licencia elegida. Coordinás el pago directo (transferencia, MercadoPago, PayPal o cripto) y recibís el link con los archivos WAV/Stems y el contrato al instante."
    },
    {
      "question": "¿Qué diferencia hay entre WAV Master y Trackout Stems?",
      "answer": "La licencia WAV Master incluye la pista instrumental estéreo lista para grabar voces encima. La licencia Trackout Stems incluye cada sonido por separado (808, kick, snare, melodías) para que tu ingeniero mezcle el tema a medida."
    },
    {
      "question": "¿Qué pasa si compro los Derechos Exclusivos?",
      "answer": "El instrumental se marca como vendido y se retira de la venta para nuevos clientes, entregándote los Stems completos y el acuerdo de exclusividad."
    }
  ]'::jsonb,
  '',
  true
) on conflict (id) do nothing;

-- 3. Customer Profiles (Private PII — strict owner-only)
create table public.customer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  handle text not null check (char_length(handle) between 1 and 50),
  email text not null default '' check (char_length(email) <= 160),
  bio text not null default '' check (char_length(bio) <= 400),
  role text not null default 'artist' check (role in ('artist', 'vocalist', 'producer', 'label', 'creator')),
  favorite_genres text[] not null default '{}' check (coalesce(array_length(favorite_genres, 1), 0) <= 20),
  favorite_moods text[] not null default '{}' check (coalesce(array_length(favorite_moods, 1), 0) <= 20),
  favorite_beat_ids text[] not null default '{}' check (coalesce(array_length(favorite_beat_ids, 1), 0) <= 200),
  social_links jsonb not null default '{}'::jsonb,
  is_public_profile boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.customer_profiles enable row level security;

revoke all on public.customer_profiles from anon, authenticated;
grant select, insert, update, delete on public.customer_profiles to authenticated;

create policy "Owner can read own customer profile"
  on public.customer_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Owner can insert own customer profile"
  on public.customer_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Owner can update own customer profile"
  on public.customer_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Owner can delete own customer profile"
  on public.customer_profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);

-- 4. Public Customer Profiles (Community directory — ZERO PII / NO email column)
create table public.public_customer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  handle text not null check (char_length(handle) between 1 and 50),
  bio text not null default '' check (char_length(bio) <= 400),
  role text not null default 'artist' check (role in ('artist', 'vocalist', 'producer', 'label', 'creator')),
  favorite_genres text[] not null default '{}' check (coalesce(array_length(favorite_genres, 1), 0) <= 20),
  favorite_moods text[] not null default '{}' check (coalesce(array_length(favorite_moods, 1), 0) <= 20),
  favorite_beat_ids text[] not null default '{}' check (coalesce(array_length(favorite_beat_ids, 1), 0) <= 200),
  social_links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index public_customer_profiles_updated_at_idx
  on public.public_customer_profiles (updated_at desc);

alter table public.public_customer_profiles enable row level security;

revoke all on public.public_customer_profiles from anon, authenticated;
grant select on public.public_customer_profiles to anon, authenticated;
grant insert, update, delete on public.public_customer_profiles to authenticated;

create policy "Anyone can read public community profiles"
  on public.public_customer_profiles
  for select
  to anon, authenticated
  using (true);

create policy "Owner can insert own public community profile"
  on public.public_customer_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Owner can update own public community profile"
  on public.public_customer_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Owner can delete own public community profile"
  on public.public_customer_profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);
