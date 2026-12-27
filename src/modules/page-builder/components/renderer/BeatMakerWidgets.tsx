'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Cookie,
  Disc3,
  ExternalLink,
  Heart,
  HelpCircle,
  LayoutGrid,
  ListMusic,
  MessageCircle,
  Music2,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useStoreSettings } from '../../../settings/context/StoreSettingsContext';
import { useCustomerProfile } from '../../../customers/context/CustomerProfileContext';
import { useCookieConsent } from '../../../compliance/context/CookieConsentContext';
import { usePlayer } from '../../../player/context/PlayerContext';
import { sanitizeWhatsAppPhone } from '../../../settings/domain/store-settings.entity';
import { sanitizeBuilderUrl } from '../../domain/builder-node.entity';
import { HeroSection } from '../../../../components/HeroSection';
import { BeatCard } from '../../../../components/BeatCard';
import { BeatTrackRow } from '../../../../components/BeatTrackRow';
import { CustomBeatBriefForm } from '../../../../components/CustomBeatBriefForm';
import { HwLed, HwRack, HwScreen, HwScrew } from '../../../../components/hardware';
import { useStorefrontCatalogFilter } from './StorefrontCatalogFilterContext';

export function BuilderNavbarWidget({
  props,
  isEditor,
}: {
  props: Record<string, unknown>;
  isEditor?: boolean;
}) {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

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

  const stopIfEditor = (e: React.MouseEvent) => {
    if (isEditor) e.preventDefault();
  };

  return (
    <header className={`${isEditor ? 'relative' : 'sticky top-0'} z-40 w-full backdrop-blur-md`}>
      <div className="hw-trim h-1 w-full" aria-hidden="true" />
      <div className="border-b border-[var(--hw-bezel)] bg-[linear-gradient(180deg,rgba(26,34,48,0.96)_0%,rgba(14,19,29,0.94)_100%)] shadow-[0_10px_28px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(186,230,253,0.16)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <HwScrew angle={28} className="hidden xl:inline-block" />
            <Link href="/" onClick={stopIfEditor} className="group flex items-center gap-2.5 min-w-0">
              <div className="hw-key-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                <Disc3 className="h-5 w-5 transition-transform duration-500 group-hover:rotate-180" />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-sm sm:text-base font-black tracking-tight text-[var(--hw-ink)]">
                  {brandOverride}
                </span>
                <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--hw-ink-muted)]">
                  <HwLed state="ok" size="sm" pulse />
                  <span className="truncate max-w-[180px]">{taglineOverride}</span>
                </span>
              </div>
            </Link>
          </div>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1.5 hw-well rounded-xl p-1"
          >
            {links.map((item, idx) => (
              <Link
                key={`${item.href}-${idx}`}
                href={item.href}
                onClick={stopIfEditor}
                className="hw-key flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <HwLed state={idx === 0 ? 'on' : 'off'} size="sm" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {showProfile && (
              <Link
                href="/perfil"
                onClick={stopIfEditor}
                className="hw-key flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--hw-ink)]"
              >
                {profile ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                    <span className="max-w-[96px] truncate hidden sm:inline">
                      {profile.displayName}
                    </span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                    <span className="hidden sm:inline">Mi Perfil</span>
                  </>
                )}
                {favoriteBeatIds.length > 0 && (
                  <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-300 border border-rose-500/40">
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
                className="hw-key flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Admin</span>
              </Link>
            )}

            {showWhatsApp && (
              <a
                href={generalChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={stopIfEditor}
                className="hw-key-accent flex items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-1.5 text-xs font-extrabold"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{ctaLabel}</span>
              </a>
            )}
          </div>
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

export function BuilderCatalogWidget({
  props,
}: {
  props: Record<string, unknown>;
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
  const [viewMode, setViewMode] = useState<'vinyl' | 'rack'>(defaultView);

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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      {showToolbar && (
        <div className="hw-rack flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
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
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBeats.map((beat) => (
              <BeatCard
                key={beat.id}
                beat={beat}
                playlist={filteredBeats}
                whatsAppPhone={settings.whatsAppPhone}
                currencySymbol={settings.currencySymbol}
                brandName={settings.brandName}
                onSelectLicense={openLicenseModal}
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
    </section>
  );
}

export function BuilderLicensesWidget({
  props,
}: {
  props: Record<string, unknown>;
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
    <section id="licencias" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="border-t border-[var(--hw-bezel)] pt-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
            <ShieldCheck className="h-4 w-4" />
            <span>Condiciones claras para artistas y sellos</span>
          </div>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-[var(--hw-ink-muted)]">{subtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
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
    <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="border-t border-[var(--hw-bezel)] pt-10">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
          <HelpCircle className="h-4 w-4" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
          {title}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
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
    <footer className="relative mt-16 border-t border-[var(--hw-bezel)] bg-[linear-gradient(180deg,#121824_0%,#090d14_100%)] pb-32 pt-12 text-[var(--hw-ink-muted)] shadow-[inset_0_1px_0_rgba(186,230,253,0.12)]">
      <div className="hw-trim absolute top-0 left-0 right-0 h-1" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hw-rack relative rounded-2xl p-6 sm:p-8">
          <HwScrew angle={18} className="absolute top-3.5 left-3.5 hidden sm:inline-block" />
          <HwScrew angle={124} className="absolute top-3.5 right-3.5 hidden sm:inline-block" />
          <div className="grid grid-cols-1 gap-8 pt-2 md:grid-cols-4">
            <div className="space-y-3 md:col-span-1">
              <Link href="/" onClick={stopIfEditor} className="group flex items-center gap-2.5">
                <div className="hw-key-accent flex h-9 w-9 items-center justify-center rounded-xl">
                  <Disc3 className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
                </div>
                <span className="text-base font-black tracking-tight text-[var(--hw-ink)]">
                  {settings.brandName}
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                {bioOverride}
              </p>
              <HwScreen className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 text-[11px] font-bold">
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
                    onClick={openCookieSettings}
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

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--hw-bezel)] pt-5 text-xs text-[var(--hw-ink-muted)] sm:flex-row">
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
