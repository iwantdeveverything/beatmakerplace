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
import { HeroSection } from '../components/HeroSection';
import { BeatCard } from '../components/BeatCard';
import { LicenseSelectModal } from '../components/LicenseSelectModal';
import {
  Check,
  Heart,
  HelpCircle,
  MessageCircle,
  Music2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';

export default function HomePage() {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const [beats, setBeats] = useState<Beat[]>(
    isSupabaseConfigured ? [] : INITIAL_BEATS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [catalogMode, setCatalogMode] = useState<'all' | 'tastes' | 'favorites'>(
    'all'
  );
  const [licensingBeat, setLicensingBeat] = useState<Beat | null>(null);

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
  }, [beats, selectedGenre, searchQuery, catalogMode, favoriteBeatIds, profile]);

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

            {(searchQuery ||
              selectedGenre !== 'Todos' ||
              catalogMode !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('Todos');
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

        {/* Beats Grid */}
        {filteredBeats.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBeats.map((beat) => (
              <BeatCard
                key={beat.id}
                beat={beat}
                playlist={filteredBeats}
                whatsAppPhone={settings.whatsAppPhone}
                currencySymbol={settings.currencySymbol}
                brandName={settings.brandName}
                onSelectLicense={(chosenBeat) => setLicensingBeat(chosenBeat)}
              />
            ))}
          </div>
        ) : (
          <div className="hw-rack mt-10 flex flex-col items-center justify-center rounded-2xl p-12 text-center">
            <div className="hw-well flex h-16 w-16 items-center justify-center rounded-2xl text-[var(--hw-accent)]">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--hw-ink)]">
              No se encontraron beats
            </h3>
            <p className="mt-1 text-sm text-[var(--hw-ink-muted)]">
              Probá con otro término de búsqueda o seleccioná otro género musical.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('Todos');
                setCatalogMode('all');
              }}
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
        <div className="border-t border-zinc-800/80 pt-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Condiciones claras para artistas independientes y sellos</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Licencias y Derechos de Uso
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Cada instrumental de {settings.brandName} puede licenciarse según la etapa de tu proyecto. Seleccioná cualquier beat del catálogo para ver su cotización exacta.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {settings.licenseTiers.map((tier) => (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  tier.isPopular
                    ? 'border-amber-500/60 bg-zinc-900/90 ring-1 ring-amber-500/30'
                    : 'border-zinc-800/80 bg-zinc-900/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">
                      {tier.name}
                    </h3>
                    {tier.isPopular && (
                      <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                        Más elegida
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400">{tier.tagline}</p>

                  <div className="mt-4 flex items-baseline gap-1 border-b border-zinc-800 pb-4">
                    <span className="text-xs text-zinc-500">Base</span>
                    <span className="font-mono text-2xl font-extrabold text-amber-400">
                      {settings.currencySymbol}
                      {tier.defaultPrice}
                    </span>
                    <span className="text-xs font-mono text-zinc-500">
                      {settings.currencyCode || 'USD'}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1 text-xs text-zinc-300">
                    <p className="font-medium text-white">{tier.format}</p>
                    <p className="text-zinc-400">{tier.streamLimit}</p>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {tier.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-zinc-300"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800/80">
                  <a
                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                      `¡Hola ${settings.producerName}! Quiero consultar por la ${tier.name} (${settings.currencySymbol}${tier.defaultPrice}) en ${settings.brandName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Consultar {tier.name.split(' ')[1] || ''}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      {settings.faqItems && settings.faqItems.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-20">
          <div className="border-t border-zinc-800/80 pt-14">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
              <HelpCircle className="h-4 w-4" />
              <span>Resolvé tus dudas antes de grabar</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Preguntas Frecuentes sobre Licencias y Entregas
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {settings.faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5"
                >
                  <h3 className="text-sm font-semibold text-white">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* License Selection Modal */}
      <LicenseSelectModal
        beat={licensingBeat}
        settings={settings}
        onClose={() => setLicensingBeat(null)}
      />
    </main>
  );
}
