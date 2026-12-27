'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Beat } from '../modules/beats/domain/beat.entity';
import { getBeatRepository } from '../modules/beats/infrastructure/beat-repository.factory';
import { BeatCatalogUseCases } from '../modules/beats/application/beats.use-cases';
import { INITIAL_BEATS } from '../modules/beats/infrastructure/mock-beats.data';
import { isSupabaseConfigured } from '../lib/supabase';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { useCustomerProfile } from '../modules/customers/context/CustomerProfileContext';
import { usePlayer } from '../modules/player/context/PlayerContext';
import { HeroSection, TempoFilter } from '../components/HeroSection';
import { BeatCard } from '../components/BeatCard';
import { BeatTrackRow } from '../components/BeatTrackRow';
import { CustomBeatBriefForm } from '../components/CustomBeatBriefForm';
import {
  Check,
  Heart,
  HelpCircle,
  LayoutGrid,
  ListMusic,
  MessageCircle,
  Music2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';

type ViewMode = 'vinyl' | 'rack';

export default function HomePage() {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const { openLicenseModal } = usePlayer();
  const [beats, setBeats] = useState<Beat[]>(
    isSupabaseConfigured ? [] : INITIAL_BEATS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [tempoFilter, setTempoFilter] = useState<TempoFilter>('all');
  const [catalogMode, setCatalogMode] = useState<'all' | 'tastes' | 'favorites'>(
    'all'
  );
  const [viewMode, setViewMode] = useState<ViewMode>('vinyl');

  const catalogUseCases = useMemo(
    () => new BeatCatalogUseCases(getBeatRepository()),
    []
  );

  useEffect(() => {
    let active = true;
    catalogUseCases
      .listBeats()
      .then((data) => {
        if (!active) return;
        if (isSupabaseConfigured || (data && data.length > 0)) {
          setBeats(data || []);
        }
      })
      .catch((err) => {
        console.error('Error loading beats:', err);
      });
    return () => {
      active = false;
    };
  }, [catalogUseCases]);

  const availableGenres = useMemo(() => {
    const genres = Array.from(new Set(beats.map((b) => b.genre)));
    return ['Todos', ...genres];
  }, [beats]);

  const filteredBeats = useMemo(() => {
    return beats.filter((beat) => {
      if (beat.isAvailable === false) return false;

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
        selectedGenre === 'Todos' ||
        beat.genre.toLowerCase() === selectedGenre.toLowerCase();

      if (tempoFilter === 'slow' && beat.bpm >= 100) return false;
      if (tempoFilter === 'mid' && (beat.bpm < 100 || beat.bpm > 130)) return false;
      if (tempoFilter === 'fast' && beat.bpm <= 130) return false;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        beat.title.toLowerCase().includes(q) ||
        beat.producer.toLowerCase().includes(q) ||
        beat.musicalKey.toLowerCase().includes(q) ||
        beat.bpm.toString().includes(q) ||
        beat.tags.some((tag) => tag.toLowerCase().includes(q));

      return matchesGenre && matchesSearch;
    });
  }, [beats, selectedGenre, tempoFilter, searchQuery, catalogMode, favoriteBeatIds, profile]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedGenre !== 'Todos' ||
    tempoFilter !== 'all' ||
    catalogMode !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('Todos');
    setTempoFilter('all');
    setCatalogMode('all');
  };

  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  return (
    <main className="min-h-screen pb-36">
      {/* Hero Header & Search */}
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        availableGenres={availableGenres}
        tempoFilter={tempoFilter}
        onTempoChange={setTempoFilter}
      />

      {/* Catalog Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="hw-rack flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="hw-well flex h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-accent)]">
              <Music2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-[var(--hw-ink)] leading-tight">
                Catálogo de Beats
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
              <span>
                Para mis Gustos
                {profile && profile.favoriteGenres.length > 0
                  ? ` (${profile.favoriteGenres.join(', ')})`
                  : ''}
              </span>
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

            {/* View mode switcher: Vinyl Cards vs Rack List */}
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
                onClick={resetFilters}
                className="hw-key flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {/* Beats Grid / Rack List */}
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
            <button
              type="button"
              onClick={resetFilters}
              className="hw-key-accent mt-5 rounded-xl px-4 py-2 text-xs font-extrabold"
            >
              Restablecer filtros
            </button>
          </div>
        )}
      </section>

      {/* License Tiers Comparison Section */}
      <section
        id="licencias"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="border-t border-[var(--hw-bezel)] pt-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
              <ShieldCheck className="h-4 w-4" />
              <span>Condiciones claras para artistas y sellos</span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)] sm:text-3xl">
              Licencias y Derechos de Uso
            </h2>
            <p className="mt-2 text-sm text-[var(--hw-ink-muted)]">
              Cada instrumental de {settings.brandName} puede licenciarse según la etapa de tu proyecto. Selecciona cualquier beat del catálogo para ver su cotización exacta.
            </p>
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
                      <p className="font-bold text-[var(--hw-ink)]">
                        {tier.format}
                      </p>
                      <p className="text-[var(--hw-ink-muted)]">
                        {tier.streamLimit}
                      </p>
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
                        `¡Hola ${settings.producerName}! Quiero consultar por la ${tier.name} (${settings.currencySymbol}${tier.defaultPrice}) en ${settings.brandName}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${
                        tier.isPopular ? 'hw-key-accent' : 'hw-key'
                      } flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Consultar {tier.name.split(' ')[1] || ''}</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      {settings.faqItems && settings.faqItems.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-20">
          <div className="border-t border-[var(--hw-bezel)] pt-14">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
              <HelpCircle className="h-4 w-4" />
              <span>Resuelve tus dudas antes de grabar</span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
              Preguntas Frecuentes sobre Licencias y Entregas
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {settings.faqItems.map((item, idx) => (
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
      )}

      {/* Custom Beat Brief Section */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="border-t border-[var(--hw-bezel)] pt-14">
          <CustomBeatBriefForm />
        </div>
      </section>
    </main>
  );
}
