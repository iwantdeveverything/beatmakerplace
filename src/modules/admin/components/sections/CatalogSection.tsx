'use client';

import React, { useMemo, useState } from 'react';
import {
  Copy,
  Eye,
  Music2,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Beat } from '../../../beats/domain/beat.entity';
import type { StoreSettings } from '../../../settings/domain/store-settings.entity';
import {
  filterAndSortBeats,
  type BeatSortOption,
  type BeatStatusFilter,
} from '../../domain/admin-catalog.helpers';
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminInput,
  AdminSelect,
} from '../ui/AdminPrimitives';

export interface CatalogSectionProps {
  beats: Beat[];
  loading: boolean;
  settings: StoreSettings;
  currentBeatId: string | null;
  isPlaying: boolean;
  onPlayToggle: (beat: Beat) => void;
  onPreviewBuyerView: (beat: Beat) => void;
  onCreateBeat: () => void;
  onEditBeat: (beat: Beat) => void;
  onDuplicateBeat: (beat: Beat) => void;
  onDeleteBeat: (beat: Beat) => void;
}

const STATUS_FILTERS: Array<{ id: BeatStatusFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'available', label: 'Disponibles' },
  { id: 'featured', label: 'Destacados' },
  { id: 'sold', label: 'Ocultos' },
];

export function CatalogSection({
  beats,
  loading,
  settings,
  currentBeatId,
  isPlaying,
  onPlayToggle,
  onPreviewBuyerView,
  onCreateBeat,
  onEditBeat,
  onDuplicateBeat,
  onDeleteBeat,
}: CatalogSectionProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<BeatStatusFilter>('all');
  const [genre, setGenre] = useState('all');
  const [sortBy, setSortBy] = useState<BeatSortOption>('newest');

  const availableGenres = useMemo(() => {
    const unique = new Set(beats.map((beat) => beat.genre.trim()).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'es'));
  }, [beats]);

  const filteredBeats = useMemo(
    () => filterAndSortBeats(beats, { query, genre, status, sortBy }),
    [beats, query, genre, status, sortBy]
  );

  const hasActiveFilters =
    query.trim().length > 0 || status !== 'all' || genre !== 'all';

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
    setGenre('all');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <AdminCard className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
            <AdminInput
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, productor, escala o tag..."
              aria-label="Buscar beats en el catálogo"
              className="pl-10 pr-9"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#7c90ad] hover:text-[#eef4ff]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminSelect
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              aria-label="Filtrar por género"
              className="w-auto min-w-[140px] py-2 text-xs"
            >
              <option value="all">Todos los géneros</option>
              {availableGenres.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </AdminSelect>

            <AdminSelect
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as BeatSortOption)}
              aria-label="Ordenar catálogo"
              className="w-auto min-w-[155px] py-2 text-xs"
            >
              <option value="newest">Más recientes</option>
              <option value="title">Título (A–Z)</option>
              <option value="bpm_asc">BPM (menor a mayor)</option>
              <option value="bpm_desc">BPM (mayor a menor)</option>
              <option value="price_asc">Precio (menor a mayor)</option>
              <option value="price_desc">Precio (mayor a menor)</option>
            </AdminSelect>

            <AdminButton variant="primary" size="sm" onClick={onCreateBeat} className="h-9">
              <Plus className="h-4 w-4" />
              <span>Nuevo beat</span>
            </AdminButton>
          </div>
        </div>

        {/* Status Segmented Control & Results Count */}
        <div className="mt-3 flex flex-col gap-3 border-t border-[rgba(148,184,224,0.08)] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filtrar por estado"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#090d14] p-1"
          >
            {STATUS_FILTERS.map((item) => {
              const active = status === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatus(item.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1a2436] text-[#eef4ff] shadow-xs'
                      : 'text-[#8ea1bd] hover:text-[#eef4ff]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#7c90ad]">
            <span className="font-mono tabular-nums">
              {filteredBeats.length} de {beats.length}{' '}
              {beats.length === 1 ? 'beat' : 'beats'}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer font-medium text-[#22d3ee] hover:underline"
              >
                Limpiar filtros
              </button>
            ) : null}
          </div>
        </div>
      </AdminCard>

      {/* Catalog List / Table */}
      <AdminCard padded={false} className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="h-16 animate-pulse rounded-xl border border-[rgba(148,184,224,0.08)] bg-[#0b1019]"
              />
            ))}
          </div>
        ) : beats.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={<Music2 className="h-5 w-5" />}
              title="Aún no hay beats publicados"
              description="Crea tu primer instrumental importándolo directamente desde YouTube o ingresando los datos paso a paso."
              action={
                <AdminButton variant="primary" size="sm" onClick={onCreateBeat}>
                  <Plus className="h-4 w-4" />
                  <span>Publicar primer beat</span>
                </AdminButton>
              }
            />
          </div>
        ) : filteredBeats.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={<Search className="h-5 w-5" />}
              title="Sin resultados para tu búsqueda"
              description="Prueba ajustando el texto de búsqueda, el género o el filtro de estado."
              action={
                <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                  Mostrar todo el catálogo
                </AdminButton>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[rgba(148,184,224,0.1)] bg-[#0b1019] text-[11px] font-semibold tracking-wide text-[#7c90ad] uppercase">
                  <th className="px-5 py-3">Instrumental</th>
                  <th className="px-4 py-3">Especificaciones</th>
                  <th className="px-4 py-3">Precios</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(148,184,224,0.08)]">
                {filteredBeats.map((beat) => {
                  const isActive = currentBeatId === beat.id;
                  const isBeatPlaying = isActive && isPlaying;
                  const visibleTags = beat.tags.slice(0, 3);
                  const hiddenTagsCount = Math.max(
                    0,
                    beat.tags.length - visibleTags.length
                  );

                  return (
                    <tr
                      key={beat.id}
                      className={`transition-colors hover:bg-[#131b29]/45 ${
                        isActive ? 'bg-[rgba(34,211,238,0.04)]' : ''
                      }`}
                    >
                      {/* Title + Thumbnail */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => onPlayToggle(beat)}
                            aria-label={
                              isBeatPlaying
                                ? `Pausar ${beat.title}`
                                : `Reproducir ${beat.title}`
                            }
                            className={`group relative h-12 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-[#090d14] ${
                              isActive
                                ? 'border-[#22d3ee]/60'
                                : 'border-[rgba(148,184,224,0.16)]'
                            }`}
                          >
                            {beat.coverUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={beat.coverUrl}
                                alt={beat.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#5e7491]">
                                <Music2 className="h-4 w-4" />
                              </div>
                            )}
                            <span
                              className={`absolute inset-0 flex items-center justify-center bg-[#04070d]/55 transition-opacity ${
                                isActive
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {isBeatPlaying ? (
                                <Pause className="h-4 w-4 fill-current text-[#22d3ee]" />
                              ) : (
                                <Play className="ml-0.5 h-4 w-4 fill-current text-white" />
                              )}
                            </span>
                          </button>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#eef4ff]">
                              {beat.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#8ea1bd]">
                              Prod. {beat.producer}
                            </p>
                            {visibleTags.length > 0 ? (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                {visibleTags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-md border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-1.5 py-0.5 text-[10px] text-[#8ea1bd]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                                {hiddenTagsCount > 0 ? (
                                  <span className="text-[10px] text-[#64748b]">
                                    +{hiddenTagsCount}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      {/* Specs */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-semibold tabular-nums text-[#67e8f9]">
                              {beat.bpm} BPM
                            </span>
                            <span className="text-[#475569]">·</span>
                            <span className="text-[#cbd5e1]">
                              {beat.musicalKey}
                            </span>
                          </div>
                          <AdminBadge tone="neutral">{beat.genre}</AdminBadge>
                        </div>
                      </td>

                      {/* Prices */}
                      <td className="px-4 py-3.5 align-middle font-mono text-xs tabular-nums">
                        <div className="space-y-0.5">
                          <p className="text-[#eef4ff]">
                            <span className="text-[#7c90ad]">MP3 </span>
                            {settings.currencySymbol}
                            {beat.priceStandard.toFixed(2)}
                            <span className="mx-1.5 text-[#334155]">·</span>
                            <span className="text-[#7c90ad]">WAV </span>
                            {settings.currencySymbol}
                            {(beat.priceWav ?? 49.99).toFixed(2)}
                          </p>
                          <p className="text-[11px] text-[#8ea1bd]">
                            <span className="text-[#64748b]">Stems </span>
                            {settings.currencySymbol}
                            {(beat.priceStems ?? 99.99).toFixed(2)}
                            <span className="mx-1.5 text-[#334155]">·</span>
                            <span className="text-[#64748b]">Excl </span>
                            {settings.currencySymbol}
                            {(beat.priceExclusive ?? 249.99).toFixed(2)}
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex flex-col items-start gap-1.5">
                          {beat.isAvailable === false ? (
                            <AdminBadge tone="rose">Oculto / Vendido</AdminBadge>
                          ) : (
                            <AdminBadge tone="teal">Disponible</AdminBadge>
                          )}
                          {beat.isFeatured ? (
                            <AdminBadge tone="amber">
                              <Sparkles className="h-3 w-3" />
                              <span>Destacado</span>
                            </AdminBadge>
                          ) : null}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right align-middle">
                        <div className="inline-flex items-center gap-1">
                          <RowIconButton
                            label={`Vista cliente de ${beat.title}`}
                            title="Vista cliente (selector de licencias)"
                            onClick={() => onPreviewBuyerView(beat)}
                          >
                            <Eye className="h-4 w-4" />
                          </RowIconButton>
                          <RowIconButton
                            label={`Editar ${beat.title}`}
                            title="Editar"
                            onClick={() => onEditBeat(beat)}
                          >
                            <Pencil className="h-4 w-4" />
                          </RowIconButton>
                          <RowIconButton
                            label={`Duplicar ${beat.title}`}
                            title="Duplicar"
                            onClick={() => onDuplicateBeat(beat)}
                          >
                            <Copy className="h-4 w-4" />
                          </RowIconButton>
                          <RowIconButton
                            label={`Eliminar ${beat.title}`}
                            title="Eliminar"
                            destructive
                            onClick={() => onDeleteBeat(beat)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </RowIconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}

interface RowIconButtonProps {
  label: string;
  title: string;
  destructive?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function RowIconButton({
  label,
  title,
  destructive,
  onClick,
  children,
}: RowIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={title}
      className={`cursor-pointer rounded-lg p-2 transition-colors ${
        destructive
          ? 'text-[#7c90ad] hover:bg-rose-500/15 hover:text-rose-300'
          : 'text-[#8ea1bd] hover:bg-[#192334] hover:text-[#22d3ee]'
      }`}
    >
      {children}
    </button>
  );
}
