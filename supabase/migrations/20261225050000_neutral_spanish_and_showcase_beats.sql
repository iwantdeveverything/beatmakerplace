-- Update default store_settings row to neutral Spanish (zero regional voseo)
update public.store_settings
set
  tagline = 'Estudio Oficial de Instrumentales',
  hero_badge_text = 'Catálogo oficial de estudio · Entrega directa sin comisiones',
  hero_title = 'Encuentra el sonido definitivo para tu próximo lanzamiento',
  hero_subtitle = 'Escucha cada instrumental en tiempo real, compara licencias MP3, WAV, Trackout Stems o Exclusivas y cierra tu compra directamente con el productor por WhatsApp.',
  faq_items = '[
    {
      "question": "¿Cómo recibo los archivos después de elegir mi licencia?",
      "answer": "Al seleccionar tu licencia se abre un chat directo por WhatsApp con el productor con los datos exactos del instrumental y el plan elegido. Acuerdas tu método de pago directo (transferencia, tarjeta, PayPal o cripto) y recibes el enlace con tus archivos WAV o Stems junto con tu contrato."
    },
    {
      "question": "¿Qué diferencia hay entre WAV Master y Trackout Stems?",
      "answer": "La licencia WAV Master incluye la pista instrumental estéreo en alta calidad lista para grabar voces encima. La licencia Trackout Stems entrega cada pista por separado (808, batería, bajo y melodías) para que tu ingeniero mezcle el tema a medida."
    },
    {
      "question": "¿Qué sucede si adquiero los Derechos Exclusivos?",
      "answer": "El instrumental se marca como vendido y se retira de la tienda pública de inmediato. Recibes todos los stems completos, el master WAV y el contrato de cesión exclusiva."
    }
  ]'::jsonb,
  updated_at = now()
where id = 'store';

-- Seed showcase beats non-destructively when catalog is empty
insert into public.beats (
  id,
  title,
  producer,
  bpm,
  musical_key,
  genre,
  tags,
  youtube_url,
  youtube_video_id,
  cover_url,
  price_standard,
  price_wav,
  price_stems,
  price_exclusive,
  is_available,
  is_featured,
  created_at,
  updated_at
) values
  (
    'beat-001',
    'Midnight Tokyo',
    'BeatMaker',
    140,
    'C Minor',
    'Trap',
    array['Oscuro', '808', 'Intenso', 'Trap'],
    'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    'jfKfPfyJRdk',
    'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    29.99,
    49.99,
    99.99,
    199.99,
    true,
    true,
    '2026-10-25T12:00:00Z',
    now()
  ),
  (
    'beat-002',
    'Soulful Echoes',
    'BeatMaker',
    88,
    'F# Minor',
    'Boom Bap',
    array['Vinilo', 'Sample', 'Clásico', 'Chill'],
    'https://www.youtube.com/watch?v=5qap5aO4i9A',
    '5qap5aO4i9A',
    'https://img.youtube.com/vi/5qap5aO4i9A/hqdefault.jpg',
    34.99,
    54.99,
    109.99,
    249.99,
    true,
    true,
    '2026-10-27T15:30:00Z',
    now()
  ),
  (
    'beat-003',
    'Neon Nights',
    'BeatMaker',
    120,
    'A Minor',
    'Synthwave',
    array['Retro', 'Melódico', 'Nocturno', 'Pop'],
    'https://www.youtube.com/watch?v=DWcJFNfaw90',
    'DWcJFNfaw90',
    'https://img.youtube.com/vi/DWcJFNfaw90/hqdefault.jpg',
    24.99,
    39.99,
    89.99,
    179.99,
    true,
    false,
    '2026-10-28T18:00:00Z',
    now()
  ),
  (
    'beat-004',
    'London Fog',
    'BeatMaker',
    142,
    'D Minor',
    'Drill',
    array['UK Drill', '808 Glide', 'Agresivo'],
    'https://www.youtube.com/watch?v=1t_Co0gfj18',
    '1t_Co0gfj18',
    'https://img.youtube.com/vi/1t_Co0gfj18/hqdefault.jpg',
    39.99,
    59.99,
    119.99,
    299.99,
    true,
    true,
    '2026-10-29T20:00:00Z',
    now()
  )
on conflict (id) do nothing;
