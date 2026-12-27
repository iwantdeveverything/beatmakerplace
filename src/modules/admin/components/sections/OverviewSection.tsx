'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  LayoutTemplate,
  Music2,
  Pause,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { Beat } from '../../../beats/domain/beat.entity';
import type { StoreSettings } from '../../../settings/domain/store-settings.entity';
import {
  computeCatalogMetrics,
  type AdminSectionId,
} from '../../domain/admin-catalog.helpers';
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminCardHeader,
  AdminEmptyState,
} from '../ui/AdminPrimitives';

export interface OverviewSectionProps {
  beats: Beat[];
  loading: boolean;
  settings: StoreSettings;
  currentBeatId: string | null;
  isPlaying: boolean;
  onPlayToggle: (beat: Beat) => void;
  onCreateBeat: () => void;
  onEditBeat: (beat: Beat) => void;
  onNavigate: (section: AdminSectionId) => void;
}

export function OverviewSection({
  beats,
  loading,
  settings,
  currentBeatId,
  isPlaying,
  onPlayToggle,
  onCreateBeat,
  onEditBeat,
  onNavigate,
}: OverviewSectionProps) {
  const metrics = useMemo(
    () => computeCatalogMetrics(beats, settings),
    [beats, settings]
  );

  const recentBeats = useMemo(() => {
    return [...beats]
      .sort(
        (a, b) =>
          (Date.parse(b.createdAt || '') || 0) -
          (Date.parse(a.createdAt || '') || 0)
      )
      .slice(0, 5);
  }, [beats]);

  const completedSteps = metrics.setupChecklist.filter((item) => item.done).length;
  const totalSteps = metrics.setupChecklist.length;
  const readinessPercent = Math.round((completedSteps / totalSteps) * 100);

  const priceRangeLabel =
    metrics.minStandardPrice !== null && metrics.maxExclusivePrice !== null
      ? `${settings.currencySymbol}${metrics.minStandardPrice.toFixed(0)} – ${settings.currencySymbol}${metrics.maxExclusivePrice.toFixed(0)}`
      : '—';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <AdminCard className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#22d3ee]">
            {settings.producerName} · {settings.currencyCode || 'USD'}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-[#eef4ff] sm:text-2xl">
            Bienvenido a tu estudio
          </h2>
          <p className="max-w-xl text-xs leading-relaxed text-[#8ea1bd] sm:text-sm">
            Gestiona tu catálogo de instrumentales, ajusta tus planes de licencia y mantén lista tu tienda para recibir pedidos por WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminButton variant="primary" size="sm" onClick={onCreateBeat}>
            <Plus className="h-4 w-4" />
            <span>Nuevo beat</span>
          </AdminButton>
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={() => onNavigate('licenses')}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Editar licencias</span>
          </AdminButton>
          <Link
            href="/admin/builder"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(148,184,224,0.2)] bg-[#131b29] px-3 text-xs font-medium text-[#eef4ff] transition-colors hover:border-[rgba(148,184,224,0.36)] hover:bg-[#192334]"
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            <span>Editor visual</span>
          </Link>
        </div>
      </AdminCard>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Beats en catálogo"
          value={loading ? '—' : String(metrics.totalBeats)}
          detail={
            loading
              ? 'Cargando catálogo...'
              : `${metrics.availableCount} disponibles · ${metrics.soldCount} ocultos`
          }
          icon={<Music2 className="h-4 w-4 text-[#22d3ee]" />}
        />
        <KpiCard
          label="Destacados en portada"
          value={loading ? '—' : String(metrics.featuredCount)}
          detail="Visibles como selección principal"
          icon={<Sparkles className="h-4 w-4 text-amber-400" />}
        />
        <KpiCard
          label="Rango de precios"
          value={loading ? '—' : priceRangeLabel}
          detail="Desde MP3 base hasta exclusiva"
          icon={<Tag className="h-4 w-4 text-teal-400" />}
          mono
        />
        <KpiCard
          label="Planes de licencia"
          value={String(settings.licenseTiers.length)}
          detail={
            metrics.recommendedTierName
              ? `Recomendada: ${metrics.recommendedTierName}`
              : 'Sin licencia destacada'
          }
          icon={<ShieldCheck className="h-4 w-4 text-[#67e8f9]" />}
        />
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recent Catalog */}
        <AdminCard className="lg:col-span-7">
          <AdminCardHeader
            title="Catálogo reciente"
            description="Últimos instrumentales registrados en tu tienda."
            action={
              <AdminButton
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('catalog')}
              >
                <span>Ver todo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </AdminButton>
            }
          />

          <div className="mt-4">
            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((key) => (
                  <div
                    key={key}
                    className="h-16 animate-pulse rounded-xl border border-[rgba(148,184,224,0.08)] bg-[#0b1019]"
                  />
                ))}
              </div>
            ) : recentBeats.length === 0 ? (
              <AdminEmptyState
                icon={<Music2 className="h-5 w-5" />}
                title="Tu catálogo está vacío"
                description="Agrega tu primer beat pegando un enlace de YouTube o cargando los datos manualmente."
                action={
                  <AdminButton
                    variant="primary"
                    size="sm"
                    onClick={onCreateBeat}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publicar primer beat</span>
                  </AdminButton>
                }
              />
            ) : (
              <div className="divide-y divide-[rgba(148,184,224,0.08)]">
                {recentBeats.map((beat) => {
                  const isActive = currentBeatId === beat.id;
                  const isBeatPlaying = isActive && isPlaying;
                  return (
                    <div
                      key={beat.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onPlayToggle(beat)}
                          aria-label={
                            isBeatPlaying
                              ? `Pausar ${beat.title}`
                              : `Reproducir ${beat.title}`
                          }
                          className="group relative h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14]"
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
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-[#eef4ff]">
                              {beat.title}
                            </p>
                            {beat.isFeatured ? (
                              <AdminBadge tone="amber">Destacado</AdminBadge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#8ea1bd]">
                            <span className="font-mono tabular-nums text-[#67e8f9]">
                              {beat.bpm} BPM
                            </span>
                            <span>·</span>
                            <span>{beat.musicalKey}</span>
                            <span>·</span>
                            <span>{beat.genre}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="hidden text-right sm:block">
                          <p className="font-mono text-xs font-semibold tabular-nums text-[#eef4ff]">
                            {settings.currencySymbol}
                            {beat.priceStandard.toFixed(2)}
                          </p>
                          <p className="text-[10px] text-[#7c90ad]">
                            {beat.isAvailable === false ? 'Oculto' : 'Disponible'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onEditBeat(beat)}
                          aria-label={`Editar ${beat.title}`}
                          title="Editar beat"
                          className="rounded-lg p-2 text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#22d3ee]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </AdminCard>

        {/* Right: Readiness Checklist & Genre Distribution */}
        <div className="space-y-6 lg:col-span-5">
          <AdminCard>
            <AdminCardHeader
              title="Salud de tu tienda"
              description={`${completedSteps} de ${totalSteps} recomendaciones completadas (${readinessPercent}%).`}
            />
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#131b29]">
              <div
                className="h-full rounded-full bg-[#22d3ee] transition-all duration-300"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>

            <ul className="mt-4 space-y-2">
              {metrics.setupChecklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.targetSection)}
                    className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-transparent px-2.5 py-2 text-left transition-colors hover:border-[rgba(148,184,224,0.14)] hover:bg-[#131b29]/70"
                  >
                    {item.done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-medium ${
                          item.done ? 'text-[#cbd5e1]' : 'text-[#eef4ff]'
                        }`}
                      >
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#7c90ad]">
                        {item.description}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </AdminCard>

          <AdminCard>
            <AdminCardHeader
              title="Distribución por género"
              description="Resumen de estilos presentes en tu catálogo."
            />
            <div className="mt-4 space-y-3">
              {metrics.genreBreakdown.length === 0 ? (
                <p className="text-xs text-[#7c90ad]">
                  Publica beats para visualizar la distribución por género.
                </p>
              ) : (
                metrics.genreBreakdown.slice(0, 6).map((item) => (
                  <div key={item.genre} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#cbd5e1]">
                        {item.genre}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#8ea1bd]">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#131b29]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-teal-400"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
  mono?: boolean;
}

function KpiCard({ label, value, detail, icon, mono }: KpiCardProps) {
  return (
    <AdminCard className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#8ea1bd]">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(148,184,224,0.12)] bg-[#0b1019]">
          {icon}
        </div>
      </div>
      <p
        className={`mt-3 text-2xl font-semibold tracking-tight text-[#eef4ff] tabular-nums ${
          mono ? 'font-mono text-xl sm:text-2xl' : ''
        }`}
      >
        {value}
      </p>
      <p className="mt-1 truncate text-[11px] text-[#7c90ad]">{detail}</p>
    </AdminCard>
  );
}
