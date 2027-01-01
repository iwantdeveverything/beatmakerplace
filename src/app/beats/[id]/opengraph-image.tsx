import { ImageResponse } from 'next/og';
import { getYouTubeThumbnail } from '../../../modules/beats/domain/beat.entity';
import {
  loadServerBeatById,
  loadServerStoreSettings,
} from '../../../modules/beats/infrastructure/server-beat-loader';

export const alt = 'Beat Instrumental — Vista previa y detalles técnicos';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

async function fetchCoverAsDataUri(url: string): Promise<string | null> {
  if (!url || !url.startsWith('http')) return null;

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const mimeType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = Buffer.from(await response.arrayBuffer());
    return `data:${mimeType};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const [beat, settings] = await Promise.all([
    loadServerBeatById(decodedId),
    loadServerStoreSettings(),
  ]);

  if (!beat) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #090d14 0%, #142033 100%)',
            color: '#eef4ff',
            padding: '64px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#22d3ee',
              marginBottom: '20px',
            }}
          >
            {settings.brandName.toUpperCase()}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 56,
              fontWeight: 900,
              textAlign: 'center',
              marginBottom: '16px',
            }}
          >
            Catálogo Oficial de Beats
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              color: '#8ea1bd',
            }}
          >
            Instrumentales y licencias directas para artistas
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const coverUrl = beat.coverUrl?.trim() || getYouTubeThumbnail(beat.youtubeVideoId);
  const coverDataUri = await fetchCoverAsDataUri(coverUrl);
  const visibleTags = (beat.tags || []).slice(0, 5);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background:
            'radial-gradient(circle at 88% 12%, rgba(34,211,238,0.22), transparent 42%), radial-gradient(circle at 12% 88%, rgba(244,63,94,0.2), transparent 45%), #090d14',
          color: '#eef4ff',
          padding: '44px 52px',
          position: 'relative',
        }}
      >
        {/* Top Synth Accent Trim */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '8px',
            background:
              'linear-gradient(90deg, #22d3ee 0%, #3b82f6 40%, #f43f5e 75%, #fb923c 100%)',
          }}
        />

        {/* Main Content Row */}
        <div
          style={{
            display: 'flex',
            flex: 1,
            alignItems: 'center',
            gap: '48px',
          }}
        >
          {/* Cover Art Frame */}
          <div
            style={{
              display: 'flex',
              width: '420px',
              height: '420px',
              borderRadius: '28px',
              overflow: 'hidden',
              border: '2px solid rgba(148,184,224,0.34)',
              background:
                'radial-gradient(circle at 50% 50%, #22d3ee 0%, #0f172a 24%, #090d14 68%)',
              boxShadow: '0 24px 56px rgba(0,0,0,0.65)',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {coverDataUri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverDataUri}
                alt={beat.title}
                width={420}
                height={420}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  width: '260px',
                  height: '260px',
                  borderRadius: '999px',
                  border: '14px solid rgba(34,211,238,0.4)',
                  background: '#05080f',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '42px',
                  fontWeight: 900,
                  color: '#22d3ee',
                }}
              >
                {beat.bpm}
              </div>
            )}
          </div>

          {/* Right Info Column */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              justifyContent: 'center',
              minWidth: 0,
            }}
          >
            {/* Brand + Producer Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  border: '1px solid rgba(34,211,238,0.55)',
                  background: 'rgba(8,24,36,0.9)',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#67e8f9',
                  letterSpacing: '0.08em',
                }}
              >
                {`${settings.brandName.toUpperCase()} · PROD. ${beat.producer.toUpperCase()}`}
              </div>
            </div>

            {/* Beat Title */}
            <div
              style={{
                display: 'flex',
                fontSize: beat.title.length > 22 ? '52px' : '64px',
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                color: '#eef4ff',
                marginBottom: '28px',
              }}
            >
              {beat.title}
            </div>

            {/* Technical Specs Row */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                marginBottom: '24px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  padding: '12px 22px',
                  borderRadius: '14px',
                  background: 'rgba(34,211,238,0.14)',
                  border: '1px solid rgba(34,211,238,0.5)',
                  color: '#67e8f9',
                  fontSize: '26px',
                  fontWeight: 800,
                }}
              >
                {`${beat.bpm} BPM`}
              </div>

              <div
                style={{
                  display: 'flex',
                  padding: '12px 22px',
                  borderRadius: '14px',
                  background: 'rgba(244,63,94,0.16)',
                  border: '1px solid rgba(244,63,94,0.55)',
                  color: '#fda4af',
                  fontSize: '26px',
                  fontWeight: 800,
                }}
              >
                {`TONALIDAD: ${beat.musicalKey}`}
              </div>

              <div
                style={{
                  display: 'flex',
                  padding: '12px 22px',
                  borderRadius: '14px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(148,184,224,0.35)',
                  color: '#eef4ff',
                  fontSize: '26px',
                  fontWeight: 700,
                }}
              >
                {beat.genre}
              </div>
            </div>

            {/* Tags Row */}
            {visibleTags.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                {visibleTags.map((tag) => (
                  <div
                    key={tag}
                    style={{
                      display: 'flex',
                      padding: '6px 14px',
                      borderRadius: '8px',
                      background: 'rgba(15,23,42,0.85)',
                      border: '1px solid rgba(148,184,224,0.22)',
                      color: '#8ea1bd',
                      fontSize: '20px',
                      fontWeight: 600,
                    }}
                  >
                    {`#${tag}`}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(148,184,224,0.24)',
            paddingTop: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '22px',
              fontWeight: 800,
              color: '#22d3ee',
              letterSpacing: '0.06em',
            }}
          >
            {`DESDE ${settings.currencySymbol}${beat.priceStandard} ${settings.currencyCode || 'USD'}`}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '20px',
              fontWeight: 700,
              color: '#cbd5e1',
              letterSpacing: '0.08em',
            }}
          >
            ESCUCHAR REPRODUCTOR COMPLETO · LICENCIAS MP3 / WAV / STEMS
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
