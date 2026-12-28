'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Cookie,
  Disc3,
  ExternalLink,
  Gauge,
  Heart,
  HelpCircle,
  LayoutGrid,
  ListMusic,
  Menu,
  MessageCircle,
  Music2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sliders,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useStoreSettings } from '../../../settings/context/StoreSettingsContext';
import { useCustomerProfile } from '../../../customers/context/CustomerProfileContext';
import { useCookieConsent } from '../../../compliance/context/CookieConsentContext';
import { usePlayer } from '../../../player/context/PlayerContext';
import { normalizePlayerAppearance } from '../../../player/domain/player-appearance.entity';
import {
  GlobalBottomPlayerView,
  type PlayerMotionPhase,
} from '../../../player/components/GlobalBottomPlayerView';
import { INITIAL_BEATS } from '../../../beats/infrastructure/mock-beats.data';
import { sanitizeWhatsAppPhone } from '../../../settings/domain/store-settings.entity';
import { sanitizeBuilderUrl } from '../../domain/builder-node.entity';
import { HeroSection, type TempoFilter } from '../../../../components/HeroSection';
import { BeatCard } from '../../../../components/BeatCard';
import { BeatTrackRow } from '../../../../components/BeatTrackRow';
import { CustomBeatBriefForm } from '../../../../components/CustomBeatBriefForm';
import {
  HwLed,
  HwPeakBar,
  HwRack,
  HwScreen,
  HwScrew,
  HwVuMeter,
} from '../../../../components/hardware';
import { useStorefrontCatalogFilter } from './StorefrontCatalogFilterContext';

export function BuilderNavbarWidget({
  props,
  isEditor,
  style,
  className = '',
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
  style?: React.CSSProperties;
  className?: string;
}) {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  const variant =
    props.variant === 'floating' ||
    props.variant === 'frosted' ||
    props.variant === 'minimal' ||
    props.variant === 'cyber'
      ? props.variant
      : 'classic';
  const layout =
    props.layout === 'left' ||
    props.layout === 'centered' ||
    props.layout === 'compact'
      ? props.layout
      : 'spread';
  const navStyle =
    props.navStyle === 'pills' || props.navStyle === 'underline'
      ? props.navStyle
      : 'keycaps';
  const heightPx =
    typeof props.heightPx === 'number' && Number.isFinite(props.heightPx)
      ? Math.max(48, Math.min(96, Math.round(props.heightPx)))
      : layout === 'compact'
        ? 54
        : 64;
  const maxWidthClass =
    props.maxWidth === 'full'
      ? 'max-w-full'
      : props.maxWidth === '6xl'
        ? 'max-w-6xl'
        : props.maxWidth === '5xl'
          ? 'max-w-5xl'
          : 'max-w-7xl';
  const radiusClass =
    props.radius === 'none'
      ? 'rounded-none'
      : props.radius === 'xl'
        ? 'rounded-xl'
        : props.radius === 'full'
          ? mobileMenuOpen
            ? 'rounded-2xl'
            : 'rounded-2xl @[1024px]/navbar:rounded-full'
          : 'rounded-2xl';
  const blurPx =
    typeof props.blurPx === 'number' && Number.isFinite(props.blurPx)
      ? Math.max(0, Math.min(32, Math.round(props.blurPx)))
      : variant === 'frosted'
        ? 22
        : variant === 'minimal'
          ? 10
          : 16;
  const bgOpacity =
    typeof props.bgOpacity === 'number' && Number.isFinite(props.bgOpacity)
      ? Math.max(0, Math.min(100, Math.round(props.bgOpacity)))
      : variant === 'frosted'
        ? 55
        : variant === 'minimal'
          ? 18
          : 92;
  const alpha = (bgOpacity / 100).toFixed(2);

  const showTrim =
    typeof props.showTrim === 'boolean'
      ? props.showTrim
      : variant !== 'minimal';
  const showScrews =
    typeof props.showScrews === 'boolean'
      ? props.showScrews
      : variant === 'classic' || variant === 'cyber';
  const showTagline = props.showTagline !== false && layout !== 'compact';
  const showLinkLeds = props.showLinkLeds !== false;
  const safeLogoUrl = sanitizeBuilderUrl(
    typeof props.logoImageUrl === 'string' ? props.logoImageUrl : ''
  );

  const brandOverride =
    typeof props.brandName === 'string' && props.brandName.trim()
      ? props.brandName
      : settings.brandName;
  const taglineOverride =
    typeof props.tagline === 'string' && props.tagline.trim()
      ? props.tagline
      : settings.tagline || `Prod. ${settings.producerName}`;
  const showProfile = props.showProfile !== false;
  const showAdmin = props.showAdmin !== false;
  const showWhatsApp = props.showWhatsApp !== false;
  const ctaLabel =
    typeof props.ctaLabel === 'string' && props.ctaLabel.trim()
      ? props.ctaLabel
      : 'WhatsApp';
  const ctaVariantClass =
    props.ctaVariant === 'coral'
      ? 'hw-key-coral'
      : props.ctaVariant === 'key'
        ? 'hw-key'
        : 'hw-key-accent';
  const customCtaHref = sanitizeBuilderUrl(
    typeof props.ctaHref === 'string' ? props.ctaHref : ''
  );

  const rawLinks = Array.isArray(props.links)
    ? (props.links as Array<{ label?: string; href?: string }>)
    : [
        { label: 'Catálogo', href: '/' },
        { label: 'Cómo Funciona', href: '/como-funciona' },
        { label: 'Licencias', href: '/licencias' },
        { label: 'Comunidad & Perfil', href: '/perfil' },
      ];

  const links = rawLinks
    .filter((l) => l && typeof l.label === 'string' && l.label.trim())
    .map((l) => ({
      label: l.label!.trim(),
      href: sanitizeBuilderUrl(l.href) || '/',
    }));

  const generalChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hola ${settings.producerName}, estuve viendo tu catálogo en ${brandOverride} y me gustaría consultar sobre beats personalizados y licencias.`
  )}`;
  const finalCtaHref = customCtaHref || generalChatUrl;
  const isExternalCta = /^https?:|^mailto:|^tel:/i.test(finalCtaHref);

  const stopIfEditor = (e: React.MouseEvent) => {
    if (isEditor) e.preventDefault();
  };

  const isFloatingLike = variant === 'floating' || variant === 'cyber';
  const desktopNavClass = 'hidden @[1024px]/navbar:flex items-center gap-1';
  const mobileToggleClass = 'flex @[1024px]/navbar:hidden';

  const barSurfaceStyle: React.CSSProperties = {
    backdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(160%)` : undefined,
    WebkitBackdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(160%)` : undefined,
    ...(variant === 'classic'
      ? {
          backgroundImage: `linear-gradient(180deg, rgba(26,34,48,${alpha}) 0%, rgba(14,19,29,${alpha}) 100%)`,
          boxShadow:
            '0 10px 28px rgba(0,0,0,0.58), inset 0 1px 0 rgba(186,230,253,0.16)',
        }
      : variant === 'floating'
        ? {
            backgroundColor: `rgba(14,19,29,${alpha})`,
            boxShadow:
              '0 18px 46px rgba(0,0,0,0.72), 0 0 24px -8px rgba(34,211,238,0.28), inset 0 1px 0 rgba(186,230,253,0.18)',
          }
        : variant === 'frosted'
          ? {
              backgroundColor: `rgba(15,23,42,${alpha})`,
              boxShadow:
                '0 8px 32px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.18)',
            }
          : variant === 'cyber'
            ? {
                backgroundImage: `linear-gradient(180deg, rgba(7,25,36,${alpha}) 0%, rgba(9,13,20,${alpha}) 100%)`,
                boxShadow:
                  '0 0 28px -6px rgba(34,211,238,0.45), inset 0 1px 0 rgba(34,211,238,0.35)',
              }
            : {
                backgroundColor: `rgba(8,12,20,${alpha})`,
              }),
    ...style,
  };

  const barSurfaceClass =
    variant === 'floating'
      ? `mx-auto ${maxWidthClass} ${radiusClass} border border-[rgba(148,184,224,0.28)] overflow-hidden`
      : variant === 'cyber'
        ? `mx-auto ${maxWidthClass} ${radiusClass} border border-[rgba(34,211,238,0.6)] overflow-hidden`
        : variant === 'frosted'
          ? 'w-full border-b border-white/15'
          : variant === 'minimal'
            ? 'w-full border-b border-white/10'
            : 'w-full border-b border-[var(--hw-bezel)]';

  const navContainerClass =
    navStyle === 'keycaps'
      ? 'hw-well rounded-xl p-1 gap-1.5'
      : navStyle === 'pills'
        ? 'rounded-full bg-white/5 border border-white/10 p-1 gap-1'
        : 'gap-4';

  const navLinkClass =
    navStyle === 'keycaps'
      ? 'hw-key flex items-center gap-1.5 rounded-lg px-2.5 @[1280px]/navbar:px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
      : navStyle === 'pills'
        ? 'flex items-center gap-1.5 rounded-full px-2.5 @[1280px]/navbar:px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[var(--hw-ink-muted)] transition hover:bg-cyan-500/15 hover:text-[var(--hw-accent)]'
        : 'flex items-center gap-1.5 border-b-2 border-transparent py-1 text-xs font-bold whitespace-nowrap text-[var(--hw-ink-muted)] transition hover:border-[var(--hw-accent)] hover:text-[var(--hw-ink)]';

  const brandNode = (
    <div className="flex min-w-0 items-center gap-3">
      {showScrews && <HwScrew angle={28} className="hidden @[1280px]/navbar:inline-block" />}
      <Link href="/" onClick={stopIfEditor} className="group flex min-w-0 items-center gap-2.5">
        {safeLogoUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={safeLogoUrl}
            alt={brandOverride}
            className="h-9 w-9 shrink-0 rounded-xl border border-[var(--hw-bezel)] object-cover"
          />
        ) : (
          <div className="hw-key-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <Disc3 className="h-5 w-5 transition-transform duration-500 group-hover:rotate-180" />
          </div>
        )}
        <div className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-black tracking-tight text-[var(--hw-ink)] @[640px]/navbar:text-base">
            {brandOverride}
          </span>
          {showTagline && (
            <span className="hidden items-center gap-1.5 font-mono text-[11px] text-[var(--hw-ink-muted)] @[1280px]/navbar:inline-flex">
              <HwLed state="ok" size="sm" pulse />
              <span className="max-w-[180px] truncate">{taglineOverride}</span>
            </span>
          )}
        </div>
      </Link>
    </div>
  );

  const navNode = (
    <nav
      aria-label="Navegación principal"
      className={`${desktopNavClass} ${navContainerClass}`}
    >
      {links.map((item, idx) => (
        <Link
          key={`${item.href}-${idx}`}
          href={item.href}
          onClick={stopIfEditor}
          className={navLinkClass}
        >
          {showLinkLeds && navStyle !== 'underline' && (
            <HwLed state={idx === 0 ? 'on' : 'off'} size="sm" />
          )}
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  const actionsNode = (
    <div className="flex shrink-0 items-center gap-2">
      {showProfile && (
        <Link
          href="/perfil"
          onClick={stopIfEditor}
          aria-label={profile ? profile.displayName : 'Mi Perfil'}
          className="hw-key hidden @[1024px]/navbar:flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-[var(--hw-ink)] @[1280px]/navbar:px-3"
        >
          {profile ? (
            <>
              <UserCheck className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
              <span className="hidden max-w-[96px] truncate @[1280px]/navbar:inline">
                {profile.displayName}
              </span>
            </>
          ) : (
            <>
              <UserPlus className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
              <span className="hidden @[1280px]/navbar:inline">Mi Perfil</span>
            </>
          )}
          {favoriteBeatIds.length > 0 && (
            <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-md border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
              <Heart className="h-2.5 w-2.5 fill-current" />
              {favoriteBeatIds.length}
            </span>
          )}
        </Link>
      )}

      {showAdmin && (
        <Link
          href="/admin"
          onClick={stopIfEditor}
          aria-label="Admin CMS"
          className="hw-key hidden @[1024px]/navbar:flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
        >
          <Sliders className="h-3.5 w-3.5" />
          <span className="hidden @[1280px]/navbar:inline">Admin</span>
        </Link>
      )}

      {showWhatsApp &&
        (isExternalCta ? (
          <a
            href={finalCtaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopIfEditor}
            className={`${ctaVariantClass} flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold @[640px]/navbar:px-3.5`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span className="hidden @[640px]/navbar:inline">
              {ctaLabel}
            </span>
          </a>
        ) : (
          <Link
            href={finalCtaHref}
            onClick={stopIfEditor}
            className={`${ctaVariantClass} flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold @[640px]/navbar:px-3.5`}
          >
            <span className="text-xs">
              {ctaLabel}
            </span>
          </Link>
        ))}

      <button
        type="button"
        onClick={() => setMobileMenuOpen((v) => !v)}
        aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={mobileMenuOpen}
        className={`${mobileToggleClass} hw-key h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-accent)]`}
      >
        {mobileMenuOpen ? (
          <X className="h-4 w-4" />
        ) : (
          <Menu className="h-4 w-4" />
        )}
      </button>
    </div>
  );

  return (
    <header className={`@container/navbar relative z-40 w-full ${className}`.trim()}>
      <div className={isFloatingLike ? 'px-3 pt-2.5 pb-1 @[640px]/navbar:px-6' : ''}>
        <div className={barSurfaceClass} style={barSurfaceStyle}>
        {showTrim && <div className="hw-trim h-1 w-full" aria-hidden="true" />}
        <div
          style={{ minHeight: `${heightPx}px` }}
          className={`mx-auto flex ${
            isFloatingLike ? 'w-full' : maxWidthClass
          } items-center gap-3 px-4 @[640px]/navbar:px-6 @[1280px]/navbar:px-8 ${
            layout === 'centered'
              ? 'flex-wrap justify-center py-2 @[1024px]/navbar:flex-nowrap @[1024px]/navbar:justify-between'
              : 'justify-between'
          }`}
        >
          {layout === 'left' ? (
            <div className="flex min-w-0 items-center gap-5">
              {brandNode}
              {navNode}
            </div>
          ) : (
            <>
              {brandNode}
              {navNode}
            </>
          )}
          {actionsNode}
        </div>

        {/* Responsive Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--hw-bezel)] bg-[#0c111a]/95 px-4 py-3 @[1024px]/navbar:hidden">
            <nav className="flex flex-col gap-1.5" aria-label="Menú móvil">
              {links.map((item, idx) => (
                <Link
                  key={`m-${item.href}-${idx}`}
                  href={item.href}
                  onClick={(e) => {
                    stopIfEditor(e);
                    setMobileMenuOpen(false);
                  }}
                  className="hw-key flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[var(--hw-ink)]"
                >
                  {showLinkLeds && (
                    <HwLed state={idx === 0 ? 'on' : 'off'} size="sm" />
                  )}
                  <span>{item.label}</span>
                </Link>
              ))}
              <div className="mt-2 flex flex-wrap gap-2 border-t border-[var(--hw-bezel)] pt-2">
                {showProfile && (
                  <Link
                    href="/perfil"
                    onClick={stopIfEditor}
                    className="hw-key inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-[var(--hw-ink)]"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                    <span>{profile ? profile.displayName : 'Mi Perfil'}</span>
                  </Link>
                )}
                {showAdmin && (
                  <Link
                    href="/admin"
                    onClick={stopIfEditor}
                    className="hw-key inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)]"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
      </div>
    </header>
  );
}

export function BuilderHeroWidget() {
  const filter = useStorefrontCatalogFilter();
  return (
    <HeroSection
      searchQuery={filter.searchQuery}
      onSearchChange={filter.setSearchQuery}
      selectedGenre={filter.selectedGenre}
      onGenreChange={filter.setSelectedGenre}
      availableGenres={filter.availableGenres}
      tempoFilter={filter.tempoFilter}
      onTempoChange={filter.setTempoFilter}
    />
  );
}

const TEMPO_FILTER_OPTIONS: Array<{ id: TempoFilter; label: string }> = [
  { id: 'all', label: 'Todos BPM' },
  { id: 'slow', label: '< 100' },
  { id: 'mid', label: '100–130' },
  { id: 'fast', label: '> 130' },
];

export function BuilderSearchFiltersWidget({
  props,
}: {
  props: Record<string, unknown>;
}) {
  const filter = useStorefrontCatalogFilter();
  const showSearch = props.showSearch !== false;
  const showGenres = props.showGenres !== false;
  const showTempo = props.showTempo !== false;
  const placeholder =
    typeof props.placeholder === 'string' && props.placeholder.trim()
      ? props.placeholder
      : 'Buscar por título, tag, tonalidad o BPM (ej: Trap, 140, Cm)...';
  const genresLabel =
    typeof props.genresLabel === 'string' && props.genresLabel.trim()
      ? props.genresLabel
      : 'Banco de Géneros';
  const tempoLabel =
    typeof props.tempoLabel === 'string' && props.tempoLabel.trim()
      ? props.tempoLabel
      : 'Tempo';

  if (!showSearch && !showGenres && !showTempo) {
    return null;
  }

  return (
    <div className="w-full space-y-3">
      {showSearch && (
        <div className="hw-well flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition focus-within:border-[rgba(34,211,238,0.65)] focus-within:shadow-[inset_0_3px_10px_rgba(0,0,0,0.85),0_0_18px_rgba(34,211,238,0.2)]">
          <Search className="h-4 w-4 shrink-0 text-[var(--hw-accent)]" />
          <input
            type="text"
            value={filter.searchQuery}
            onChange={(e) => filter.setSearchQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Buscar beats"
            className="w-full bg-transparent text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/75 outline-none"
          />
          {filter.searchQuery && (
            <button
              type="button"
              onClick={() => filter.setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="hw-key rounded-lg p-1 text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {(showGenres || showTempo) && (
        <div className="space-y-2.5">
          {showGenres && (
            <>
              <div className="hw-label-silk flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                <span>{genresLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {filter.availableGenres.map((genre) => {
                  const isSelected = filter.selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => filter.setSelectedGenre(genre)}
                      aria-pressed={isSelected}
                      className={`hw-key inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                        isSelected
                          ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                          : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                      }`}
                    >
                      <HwLed state={isSelected ? 'on' : 'off'} size="sm" />
                      <span>{genre}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {showTempo && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="hw-label-silk mr-1 inline-flex items-center gap-1 text-[10px]">
                <Gauge className="h-3 w-3 text-[var(--hw-accent-2)]" />
                <span>{tempoLabel}</span>
              </span>
              {TEMPO_FILTER_OPTIONS.map((opt) => {
                const isSelected = filter.tempoFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => filter.setTempoFilter(opt.id)}
                    aria-pressed={isSelected}
                    className={`hw-key inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold ${
                      isSelected
                        ? 'is-down border-[rgba(244,63,94,0.68)] text-rose-300'
                        : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                    }`}
                  >
                    <HwLed state={isSelected ? 'rec' : 'off'} size="sm" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface VuMeterState {
  vuL: number;
  vuR: number;
  segL: number;
  segR: number;
  peakL: number;
  peakR: number;
}

const IDLE_VU_METERS: VuMeterState = {
  vuL: 0.04,
  vuR: 0.04,
  segL: 0,
  segR: 0,
  peakL: -1,
  peakR: -1,
};

export function BuilderVuMonitorWidget({
  props,
}: {
  props: Record<string, unknown>;
}) {
  const { settings } = useStoreSettings();
  const { currentBeat, isPlaying, volume, isMuted } = usePlayer();
  const [meters, setMeters] = useState<VuMeterState>(IDLE_VU_METERS);

  const signalActive = isPlaying && !isMuted && volume > 0;

  useEffect(() => {
    if (!signalActive) return;

    const levelScale = Math.max(0.15, volume / 100);
    const intervalId = window.setInterval(() => {
      const nextL = Math.min(1, (0.28 + Math.random() * 0.72) * levelScale);
      const nextR = Math.min(1, (0.25 + Math.random() * 0.74) * levelScale);
      const segL = Math.max(1, Math.min(12, Math.round(nextL * 12)));
      const segR = Math.max(1, Math.min(12, Math.round(nextR * 12)));

      setMeters((prev) => ({
        vuL: nextL,
        vuR: nextR,
        segL,
        segR,
        peakL: segL - 1 >= prev.peakL ? segL - 1 : Math.max(0, prev.peakL - 0.5),
        peakR: segR - 1 >= prev.peakR ? segR - 1 : Math.max(0, prev.peakR - 0.5),
      }));
    }, 150);

    return () => window.clearInterval(intervalId);
  }, [signalActive, volume]);

  const activeMeters = signalActive ? meters : IDLE_VU_METERS;
  const busLabel =
    typeof props.busLabel === 'string' && props.busLabel.trim()
      ? props.busLabel
      : 'Master Output Bus';
  const idleTitle =
    typeof props.idleTitle === 'string' && props.idleTitle.trim()
      ? props.idleTitle
      : 'READY FOR AUDITION';
  const idleSubtitle =
    typeof props.idleSubtitle === 'string' && props.idleSubtitle.trim()
      ? props.idleSubtitle
      : `Elige un beat de ${settings.brandName}`;
  const showPeakBars = props.showPeakBars !== false;
  const showReadout = props.showReadout !== false;

  return (
    <div className="@container/vu w-full">
      <div className="hw-well w-full space-y-3.5 rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="hw-label-silk">{busLabel}</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--hw-accent)]">
          <HwLed
            state={signalActive ? 'rec' : 'ok'}
            size="sm"
            pulse={signalActive}
          />
          <span>{signalActive ? `LIVE · ${volume}%` : '48kHz / STANDBY'}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <HwVuMeter
          level={activeMeters.vuL}
          label="VU · L"
          className="h-24 @[360px]/vu:h-28"
        />
        <HwVuMeter
          level={activeMeters.vuR}
          label="VU · R"
          className="h-24 @[360px]/vu:h-28"
        />
      </div>

      {showPeakBars && (
        <div className="space-y-2 pt-0.5">
          <HwPeakBar
            label="L"
            level={activeMeters.segL}
            peak={Math.round(activeMeters.peakL)}
          />
          <HwPeakBar
            label="R"
            level={activeMeters.segR}
            peak={Math.round(activeMeters.peakR)}
          />
          <div className="flex justify-between pl-6 font-mono text-[10px] text-[var(--hw-ink-muted)] opacity-80">
            <span>-24</span>
            <span>-12</span>
            <span>-6</span>
            <span>-3</span>
            <span className="text-rose-400">0 dB</span>
          </div>
        </div>
      )}

      {showReadout && (
        <HwScreen className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[11px]">
          <div className="min-w-0">
            <span className="block truncate font-bold">
              {currentBeat ? currentBeat.title : idleTitle}
            </span>
            <span className="block truncate opacity-75">
              {currentBeat
                ? `${currentBeat.producer} · ${currentBeat.genre}`
                : idleSubtitle}
            </span>
          </div>
          <span className="shrink-0 font-mono font-bold opacity-90">
            {currentBeat ? `${currentBeat.bpm} BPM` : '-- BPM'}
          </span>
        </HwScreen>
      )}
      </div>
    </div>
  );
}

export function BuilderCatalogWidget({
  props,
  isEditor,
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
}) {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const { openLicenseModal } = usePlayer();
  const filter = useStorefrontCatalogFilter();

  const defaultView = props.defaultView === 'rack' ? 'rack' : 'vinyl';
  const showToolbar = props.showToolbar !== false;
  const featuredOnly = Boolean(props.featuredOnly);
  const maxItems =
    typeof props.maxItems === 'number' && props.maxItems > 0
      ? Math.floor(props.maxItems)
      : 0;
  const title =
    typeof props.title === 'string' && props.title.trim()
      ? props.title
      : 'Catálogo de Beats';

  const [catalogMode, setCatalogMode] = useState<'all' | 'tastes' | 'favorites'>('all');
  const [prevDefaultView, setPrevDefaultView] = useState<'vinyl' | 'rack'>(defaultView);
  const [viewMode, setViewMode] = useState<'vinyl' | 'rack'>(defaultView);
  if (defaultView !== prevDefaultView) {
    setPrevDefaultView(defaultView);
    setViewMode(defaultView);
  }

  const filteredBeats = useMemo(() => {
    const list = filter.beats.filter((beat) => {
      if (beat.isAvailable === false) return false;
      if (featuredOnly && !beat.isFeatured) return false;
      if (catalogMode === 'favorites' && !favoriteBeatIds.includes(beat.id)) {
        return false;
      }
      if (catalogMode === 'tastes' && profile && profile.favoriteGenres.length > 0) {
        const matchesTaste = profile.favoriteGenres.some(
          (g) => g.toLowerCase() === beat.genre.toLowerCase()
        );
        if (!matchesTaste) return false;
      }
      const matchesGenre =
        filter.selectedGenre === 'Todos' ||
        beat.genre.toLowerCase() === filter.selectedGenre.toLowerCase();
      if (filter.tempoFilter === 'slow' && beat.bpm >= 100) return false;
      if (
        filter.tempoFilter === 'mid' &&
        (beat.bpm < 100 || beat.bpm > 130)
      ) {
        return false;
      }
      if (filter.tempoFilter === 'fast' && beat.bpm <= 130) return false;
      const q = filter.searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        beat.title.toLowerCase().includes(q) ||
        beat.producer.toLowerCase().includes(q) ||
        beat.musicalKey.toLowerCase().includes(q) ||
        beat.bpm.toString().includes(q) ||
        beat.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesGenre && matchesSearch;
    });
    return maxItems > 0 ? list.slice(0, maxItems) : list;
  }, [
    filter.beats,
    filter.selectedGenre,
    filter.tempoFilter,
    filter.searchQuery,
    featuredOnly,
    catalogMode,
    favoriteBeatIds,
    profile,
    maxItems,
  ]);

  const hasActiveFilters =
    Boolean(filter.searchQuery) ||
    filter.selectedGenre !== 'Todos' ||
    filter.tempoFilter !== 'all' ||
    catalogMode !== 'all';

  return (
    <section className="@container/catalog w-full">
      <div className="mx-auto w-full max-w-7xl px-4 @[640px]/catalog:px-6 @[1024px]/catalog:px-8">
      {showToolbar && (
        <div className="hw-rack flex flex-col gap-4 rounded-2xl p-4 @[768px]/catalog:flex-row @[768px]/catalog:items-center @[768px]/catalog:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="hw-well flex h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-accent)]">
              <Music2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-[var(--hw-ink)] leading-tight">
                {title}
              </h2>
              <span className="font-mono text-[11px] font-bold text-[var(--hw-ink-muted)]">
                {filteredBeats.length}{' '}
                {filteredBeats.length === 1 ? 'INSTRUMENTAL' : 'INSTRUMENTALES'}
              </span>
            </div>
          </div>

          <div className="hw-well flex flex-wrap items-center gap-1.5 rounded-xl p-1.5">
            <button
              type="button"
              onClick={() => setCatalogMode('all')}
              className={`hw-key rounded-lg px-3 py-1.5 text-xs font-bold ${
                catalogMode === 'all'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setCatalogMode('tastes')}
              className={`hw-key flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                catalogMode === 'tastes'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Para mis Gustos</span>
            </button>
            <button
              type="button"
              onClick={() => setCatalogMode('favorites')}
              className={`hw-key flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                catalogMode === 'favorites'
                  ? 'is-down border-rose-500/70 text-rose-300'
                  : 'text-[var(--hw-ink-muted)] hover:text-rose-300'
              }`}
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span>Favoritos ({favoriteBeatIds.length})</span>
            </button>
            <Link
              href="/perfil"
              onClick={isEditor ? (e) => e.preventDefault() : undefined}
              className="hw-key-accent flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{profile ? 'Mi Perfil' : 'Crear Perfil'}</span>
            </Link>

            <div
              className="flex items-center gap-1 border-l border-[var(--hw-bezel)] pl-1.5"
              role="group"
              aria-label="Modo de vista del catálogo"
            >
              <button
                type="button"
                onClick={() => setViewMode('vinyl')}
                aria-pressed={viewMode === 'vinyl'}
                title="Vista de vinilos"
                className={`hw-key flex h-8 w-8 items-center justify-center rounded-lg ${
                  viewMode === 'vinyl'
                    ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('rack')}
                aria-pressed={viewMode === 'rack'}
                title="Vista rack de pistas"
                className={`hw-key flex h-8 w-8 items-center justify-center rounded-lg ${
                  viewMode === 'rack'
                    ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
              >
                <ListMusic className="h-3.5 w-3.5" />
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  filter.resetFilters();
                  setCatalogMode('all');
                }}
                className="hw-key flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>
      )}

      {filteredBeats.length > 0 ? (
        viewMode === 'rack' ? (
          <div className="mt-6 space-y-2.5">
            {filteredBeats.map((beat, index) => (
              <BeatTrackRow
                key={beat.id}
                beat={beat}
                index={index}
                playlist={filteredBeats}
                currencySymbol={settings.currencySymbol}
                onSelectLicense={openLicenseModal}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 @[640px]/catalog:grid-cols-2 @[1024px]/catalog:grid-cols-3 @[1280px]/catalog:grid-cols-4">
            {filteredBeats.map((beat) => (
              <BeatCard
                key={beat.id}
                beat={beat}
                playlist={filteredBeats}
                whatsAppPhone={settings.whatsAppPhone}
                currencySymbol={settings.currencySymbol}
                brandName={settings.brandName}
                onSelectLicense={openLicenseModal}
                isEditor={isEditor}
              />
            ))}
          </div>
        )
      ) : (
        <div className="hw-rack mt-10 flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <div className="hw-well flex h-16 w-16 items-center justify-center rounded-2xl text-[var(--hw-accent)]">
            <Sparkles className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-[var(--hw-ink)]">
            No se encontraron beats
          </h3>
          <p className="mt-1 text-sm text-[var(--hw-ink-muted)]">
            Prueba con otro término de búsqueda o selecciona otro género musical.
          </p>
        </div>
      )}
      </div>
    </section>
  );
}

export function BuilderLicensesWidget({
  props,
  isEditor,
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
}) {
  const { settings } = useStoreSettings();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
  const title =
    typeof props.title === 'string' && props.title.trim()
      ? props.title
      : 'Licencias y Derechos de Uso';
  const subtitle =
    typeof props.subtitle === 'string' && props.subtitle.trim()
      ? props.subtitle
      : `Cada instrumental de ${settings.brandName} puede licenciarse según la etapa de tu proyecto.`;
  const showComparisonTable = Boolean(props.showComparisonTable);

  return (
    <section id="licencias" className="@container/licenses w-full">
      <div className="mx-auto w-full max-w-7xl px-4 @[640px]/licenses:px-6 @[1024px]/licenses:px-8">
      <div className="border-t border-[var(--hw-bezel)] pt-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
            <ShieldCheck className="h-4 w-4" />
            <span>Condiciones claras para artistas y sellos</span>
          </div>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)] @[640px]/licenses:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-[var(--hw-ink-muted)]">{subtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 @[768px]/licenses:grid-cols-2 @[1024px]/licenses:grid-cols-4">
          {settings.licenseTiers.map((tier) => (
            <div
              key={tier.id}
              className={`hw-rack hw-rack-interactive flex flex-col justify-between overflow-hidden rounded-2xl ${
                tier.isPopular
                  ? 'border-[rgba(34,211,238,0.68)] shadow-[0_18px_42px_rgba(0,0,0,0.72),0_0_24px_rgba(34,211,238,0.2)]'
                  : ''
              }`}
            >
              {tier.isPopular && (
                <div className="hw-trim h-1.5 w-full" aria-hidden="true" />
              )}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[var(--hw-ink)]">
                      {tier.name}
                    </h3>
                    {tier.isPopular && (
                      <span className="rounded-md border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        Más elegida
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--hw-ink-muted)]">
                    {tier.tagline}
                  </p>
                  <div className="hw-well mt-4 flex items-baseline gap-1.5 rounded-xl px-3.5 py-2.5">
                    <span className="hw-label-silk" style={{ fontSize: '9px' }}>
                      Base
                    </span>
                    <span className="font-mono text-2xl font-black text-[var(--hw-accent)]">
                      {settings.currencySymbol}
                      {tier.defaultPrice}
                    </span>
                    <span className="text-xs font-mono text-[var(--hw-ink-muted)]">
                      {settings.currencyCode || 'USD'}
                    </span>
                  </div>
                  <div className="mt-4 space-y-1 text-xs">
                    <p className="font-bold text-[var(--hw-ink)]">{tier.format}</p>
                    <p className="text-[var(--hw-ink-muted)]">{tier.streamLimit}</p>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {tier.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-[var(--hw-ink)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-teal-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[var(--hw-bezel)] pt-4">
                  <a
                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                      `Hola ${settings.producerName}, quiero consultar por la ${tier.name} (${settings.currencySymbol}${tier.defaultPrice}) en ${settings.brandName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={isEditor ? (e) => e.preventDefault() : undefined}
                    className={`${
                      tier.isPopular ? 'hw-key-accent' : 'hw-key'
                    } flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Consultar</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showComparisonTable && settings.licenseTiers.length > 0 && (
          <HwRack trim className="mt-10 overflow-x-auto">
            <table className="w-full text-left text-xs text-[var(--hw-ink)]">
              <thead className="border-b border-[var(--hw-bezel)] bg-[rgba(8,12,20,0.7)] font-mono text-[11px] uppercase text-[var(--hw-ink-muted)]">
                <tr>
                  <th className="py-4 px-5">Especificación</th>
                  {settings.licenseTiers.map((tier) => (
                    <th key={tier.id} className="py-4 px-5">
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hw-bezel)]">
                <tr>
                  <td className="py-3.5 px-5 font-bold">Precio base</td>
                  {settings.licenseTiers.map((tier) => (
                    <td
                      key={tier.id}
                      className="py-3.5 px-5 font-mono font-bold text-[var(--hw-accent)]"
                    >
                      {settings.currencySymbol}
                      {tier.defaultPrice}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-bold">Formato</td>
                  {settings.licenseTiers.map((tier) => (
                    <td key={tier.id} className="py-3.5 px-5 text-[var(--hw-ink-muted)]">
                      {tier.format}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-bold">Alcance / Streams</td>
                  {settings.licenseTiers.map((tier) => (
                    <td key={tier.id} className="py-3.5 px-5 text-[var(--hw-ink)]">
                      {tier.streamLimit}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </HwRack>
        )}
      </div>
      </div>
    </section>
  );
}

export function BuilderFaqWidget({
  props,
}: {
  props: Record<string, unknown>;
}) {
  const { settings } = useStoreSettings();
  const eyebrow =
    typeof props.eyebrow === 'string' && props.eyebrow.trim()
      ? props.eyebrow
      : 'Resuelve tus dudas antes de grabar';
  const title =
    typeof props.title === 'string' && props.title.trim()
      ? props.title
      : 'Preguntas Frecuentes sobre Licencias y Entregas';

  const items =
    Array.isArray(props.items) && props.items.length > 0
      ? (props.items as Array<{ question: string; answer: string }>)
      : settings.faqItems || [];

  if (items.length === 0) return null;

  return (
    <section className="@container/faq w-full">
      <div className="mx-auto w-full max-w-5xl px-4 @[640px]/faq:px-6 @[1024px]/faq:px-8">
      <div className="border-t border-[var(--hw-bezel)] pt-10">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
          <HelpCircle className="h-4 w-4" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
          {title}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 @[768px]/faq:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="hw-rack hw-rack-interactive rounded-2xl p-5"
            >
              <div className="hw-label-silk mb-2 text-[var(--hw-accent)]">
                FAQ · 0{idx + 1}
              </div>
              <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
                {item.question}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}

export function BuilderBriefFormWidget() {
  return <CustomBeatBriefForm />;
}

export function BuilderFooterWidget({
  props,
  isEditor,
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
}) {
  const { settings } = useStoreSettings();
  const { consent, openCookieSettings } = useCookieConsent();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
  const directWaUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hola ${settings.producerName}, te escribo desde ${settings.brandName}.`
  )}`;
  const statusText =
    typeof props.statusText === 'string' && props.statusText.trim()
      ? props.statusText
      : 'LICENCIAS · ENTREGA DIRECTA';
  const showCta = props.showCta !== false;
  const bioOverride =
    typeof props.bioText === 'string' && props.bioText.trim()
      ? props.bioText
      : `Tienda oficial de instrumentales de ${settings.producerName}. Streaming en tiempo real y licencias directas sin intermediarios.`;
  const copyrightOverride =
    typeof props.copyrightText === 'string' && props.copyrightText.trim()
      ? props.copyrightText
      : `© 2026 ${settings.brandName} · Todos los derechos reservados.`;

  const stopIfEditor = (e: React.MouseEvent) => {
    if (isEditor) e.preventDefault();
  };

  return (
    <footer className="@container/footer relative mt-16 border-t border-[var(--hw-bezel)] bg-[linear-gradient(180deg,#121824_0%,#090d14_100%)] pb-32 pt-12 text-[var(--hw-ink-muted)] shadow-[inset_0_1px_0_rgba(186,230,253,0.12)]">
      <div className="hw-trim absolute top-0 left-0 right-0 h-1" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 @[640px]/footer:px-6 @[1024px]/footer:px-8">
        <div className="hw-rack relative rounded-2xl p-6 @[640px]/footer:p-8">
          <HwScrew angle={18} className="absolute top-3.5 left-3.5 hidden @[640px]/footer:inline-block" />
          <HwScrew angle={124} className="absolute top-3.5 right-3.5 hidden @[640px]/footer:inline-block" />
          <div className="grid grid-cols-1 gap-8 pt-2 @[768px]/footer:grid-cols-2 @[1024px]/footer:grid-cols-4">
            <div className="space-y-3 @[1024px]/footer:col-span-1">
              <Link href="/" onClick={stopIfEditor} className="group flex items-center gap-2.5">
                <div className="hw-key-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                  <Disc3 className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
                </div>
                <span className="truncate text-base font-black tracking-tight text-[var(--hw-ink)]">
                  {settings.brandName}
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                {bioOverride}
              </p>
              <HwScreen className="inline-flex max-w-full items-center gap-2 whitespace-nowrap px-3 py-2 text-[10px] font-bold @[1280px]/footer:text-[11px]">
                <HwLed state="ok" size="sm" pulse />
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{statusText}</span>
              </HwScreen>
            </div>

            <div className="space-y-3">
              <h3 className="hw-label-silk text-[var(--hw-ink)]">Explorar Tienda</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/" onClick={stopIfEditor} className="hover:text-[var(--hw-accent)]">
                    Catálogo de Beats
                  </Link>
                </li>
                <li>
                  <Link href="/como-funciona" onClick={stopIfEditor} className="hover:text-[var(--hw-accent)]">
                    Cómo Funciona
                  </Link>
                </li>
                <li>
                  <Link href="/licencias" onClick={stopIfEditor} className="hover:text-[var(--hw-accent)]">
                    Guía de Licencias
                  </Link>
                </li>
                <li>
                  <Link href="/perfil" onClick={stopIfEditor} className="font-semibold text-[var(--hw-accent)]">
                    Perfil, Gustos y Favoritos
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="hw-label-silk text-[var(--hw-ink)]">Legal & Gestión</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/privacidad" onClick={stopIfEditor} className="hover:text-[var(--hw-accent)]">
                    Política de Privacidad y Cookies
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={isEditor ? (e) => e.preventDefault() : openCookieSettings}
                    className="flex cursor-pointer items-center gap-1.5 text-left text-xs text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
                  >
                    <Cookie className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                    <span>
                      Cookies (
                      {consent.decided
                        ? consent.analytics
                          ? 'Analítica activa'
                          : 'Solo esenciales'
                        : 'Sin definir'}
                      )
                    </span>
                  </button>
                </li>
                <li>
                  <Link href="/admin" onClick={stopIfEditor} className="inline-flex items-center gap-1.5 hover:text-[var(--hw-accent)]">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Panel de Control (/admin)</span>
                  </Link>
                </li>
              </ul>
            </div>

            {showCta && (
              <div className="space-y-3">
                <h3 className="hw-label-silk text-[var(--hw-ink)]">Contacto Directo</h3>
                <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                  ¿Necesitas un beat personalizado o tienes dudas sobre una licencia exclusiva?
                </p>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={stopIfEditor}
                  className="hw-key-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Hablar con {settings.producerName}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--hw-bezel)] pt-5 text-xs text-[var(--hw-ink-muted)] @[640px]/footer:flex-row">
            <p className="font-mono">{copyrightOverride}</p>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <HwLed state="ok" size="sm" />
              <span>Producción musical por {settings.producerName}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function BuilderPlayerWidget({
  props,
  isEditor,
  replayNonce = 0,
  previewExit = false,
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
  replayNonce?: number;
  previewExit?: boolean;
}) {
  const { settings } = useStoreSettings();
  const [sampleIndex, setSampleIndex] = useState(0);
  const [samplePlaying, setSamplePlaying] = useState(true);
  const [sampleMinimized, setSampleMinimized] = useState(false);
  const [sampleTime, setSampleTime] = useState(64);
  const [localReplay, setLocalReplay] = useState(0);
  const [localExit, setLocalExit] = useState(false);

  const config = useMemo(() => normalizePlayerAppearance(props), [props]);
  const beat = INITIAL_BEATS[sampleIndex % INITIAL_BEATS.length];
  const sampleDuration = 185;

  const activePhase: PlayerMotionPhase =
    previewExit || localExit
      ? 'exit'
      : replayNonce > 0 || localReplay > 0
        ? 'enter'
        : 'idle';

  const triggerLocalReplay = () => {
    setLocalExit(false);
    setLocalReplay((n) => n + 1);
  };

  const triggerLocalExit = () => {
    setLocalExit(true);
    window.setTimeout(() => setLocalExit(false), Math.max(400, config.animationDurationMs + 250));
  };

  return (
    <div className="w-full space-y-2">
      {isEditor && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-auto flex w-fit max-w-[calc(100%-1rem)] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-cyan-400/35 bg-[#071924]/92 px-2.5 py-1.5 text-[10px] font-bold text-[var(--hw-ink)] shadow-xl backdrop-blur-md"
        >
          <span className="font-mono uppercase tracking-wider text-[var(--hw-accent)]">
            Vista previa viva
          </span>
          <span className="h-3 w-px bg-white/15" aria-hidden="true" />
          <button
            type="button"
            onClick={() =>
              setSampleIndex((i) => (i + 1) % INITIAL_BEATS.length)
            }
            className="max-w-[160px] truncate rounded-full border border-white/15 bg-white/8 px-2 py-0.5 hover:border-cyan-400/60 hover:text-[var(--hw-accent)]"
          >
            Portada: {beat.title}
          </button>
          <button
            type="button"
            onClick={() => setSamplePlaying((v) => !v)}
            className="rounded-full border border-white/15 bg-white/8 px-2 py-0.5 hover:border-cyan-400/60"
          >
            {samplePlaying ? 'Pausar demo' : 'Reproducir demo'}
          </button>
          <button
            type="button"
            onClick={() => setSampleMinimized((v) => !v)}
            className="rounded-full border border-white/15 bg-white/8 px-2 py-0.5 hover:border-cyan-400/60"
          >
            {sampleMinimized ? 'Ver expandido' : 'Ver minimizado'}
          </button>
          <button
            type="button"
            onClick={triggerLocalReplay}
            className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[var(--hw-accent)] hover:bg-cyan-500/25"
          >
            Probar entrada
          </button>
          <button
            type="button"
            onClick={triggerLocalExit}
            className="rounded-full border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-rose-300 hover:bg-rose-500/25"
          >
            Probar salida
          </button>
        </div>
      )}

      <div
        className={`flex w-full min-w-0 max-w-full ${
          sampleMinimized ? 'justify-end px-3' : 'justify-center'
        }`}
      >
        <GlobalBottomPlayerView
          beat={beat}
          isPlaying={samplePlaying}
          isBuffering={false}
          currentTime={sampleTime}
          duration={sampleDuration}
          volume={78}
          isMuted={false}
          isLooping={false}
          isMinimized={sampleMinimized}
          config={config}
          currencySymbol={settings.currencySymbol}
          whatsAppLink="https://wa.me/0000000000"
          contextMode="editor"
          motionPhase={activePhase}
          replayNonce={replayNonce + localReplay}
          onTogglePlay={() => setSamplePlaying((v) => !v)}
          onSeek={(sec) => setSampleTime(sec)}
          onVolumeChange={() => {}}
          onToggleMute={() => {}}
          onToggleLoop={() => {}}
          onPlayNext={() =>
            setSampleIndex((i) => (i + 1) % INITIAL_BEATS.length)
          }
          onPlayPrevious={() =>
            setSampleIndex(
              (i) => (i - 1 + INITIAL_BEATS.length) % INITIAL_BEATS.length
            )
          }
          onOpenLicense={() => {}}
          onMinimize={() => setSampleMinimized(true)}
          onExpand={() => setSampleMinimized(false)}
          onClose={() => triggerLocalExit()}
        />
      </div>
    </div>
  );
}
