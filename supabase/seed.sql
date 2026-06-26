insert into public.replays (
  id,
  title,
  slug,
  description,
  category,
  duration,
  poster,
  featured,
  published,
  sources,
  created_at,
  updated_at
)
values
(
  '11111111-1111-1111-1111-111111111111',
  'Replay Kelas Product Growth',
  'replay-kelas-product-growth',
  'Contoh replay dengan 3 pilihan resolusi dan akses via token atau membership.',
  'Growth',
  '1 jam 28 menit',
  'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80',
  true,
  true,
  '[
    {"label":"360p","src":"https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"},
    {"label":"720p","src":"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"},
    {"label":"1080p","src":"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"}
  ]'::jsonb,
  now(),
  now()
),
(
  '22222222-2222-2222-2222-222222222222',
  'Replay Kelas Closing High Ticket',
  'replay-kelas-closing-high-ticket',
  'Contoh replay kedua untuk katalog dan pengujian membership 30 hari.',
  'Sales',
  '54 menit',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
  false,
  true,
  '[
    {"label":"480p","src":"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4"},
    {"label":"720p","src":"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4"}
  ]'::jsonb,
  now(),
  now()
)
on conflict (id) do nothing;

insert into public.access_tokens (
  id,
  token,
  type,
  replay_id,
  issued_to,
  expires_at,
  created_at
)
values
(
  '33333333-3333-3333-3333-333333333333',
  'MEMBER30-DEMO',
  'membership',
  null,
  'Demo User',
  now() + interval '30 days',
  now()
),
(
  '44444444-4444-4444-4444-444444444444',
  'REPLAY-DEMO-001',
  'replay',
  '11111111-1111-1111-1111-111111111111',
  'Demo Replay Access',
  now() + interval '7 days',
  now()
)
on conflict (id) do nothing;
