'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Crown,
  Disc3,
  Eye,
  FileAudio,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  LicenseTierTemplate,
  StoreSettings,
} from '../../../settings/domain/store-settings.entity';
import {
  LICENSE_FORMAT_PRESETS,
  STREAM_LIMIT_PRESETS,
  createEmptyLicenseTier,
  duplicateLicenseTier,
  reorderList,
} from '../../domain/admin-catalog.helpers';
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminField,
  AdminInput,
  AdminSwitch,
  AdminUnsavedBar,
} from '../ui/AdminPrimitives';

export interface LicensesSectionProps {
  draft: StoreSettings;
  isDirty: boolean;
  saving: boolean;
  hasBottomPlayer: boolean;
  onChangeDraft: (next: StoreSettings) => void;
  onDiscard: () => void;
  onRequestSave: () => void;
  onRequestDeleteTier: (tier: LicenseTierTemplate, index: number) => void;
}

function getTierIcon(id: string) {
  switch (id) {
    case 'mp3':
      return <Disc3 className="h-4 w-4" />;
    case 'wav':
      return <FileAudio className="h-4 w-4" />;
    case 'stems':
      return <Layers className="h-4 w-4" />;
    case 'exclusive':
      return <Crown className="h-4 w-4" />;
    default:
      return <Sparkles className="h-4 w-4" />;
  }
}

export function LicensesSection({
  draft,
  isDirty,
  saving,
  hasBottomPlayer,
  onChangeDraft,
  onDiscard,
  onRequestSave,
  onRequestDeleteTier,
}: LicensesSectionProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>(
    draft.licenseTiers[0]?.id ?? ''
  );
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [newFeatureText, setNewFeatureText] = useState('');

  const selectedIndex = useMemo(() => {
    const found = draft.licenseTiers.findIndex((t) => t.id === selectedTierId);
    return found >= 0 ? found : 0;
  }, [draft.licenseTiers, selectedTierId]);

  const selectedTier = draft.licenseTiers[selectedIndex] ?? null;

  const updateTierAt = (index: number, patch: Partial<LicenseTierTemplate>) => {
    const nextTiers = draft.licenseTiers.map((tier, idx) =>
      idx === index ? { ...tier, ...patch } : tier
    );
    onChangeDraft({ ...draft, licenseTiers: nextTiers });
  };

  const handleAddTier = () => {
    const nextTier = createEmptyLicenseTier(draft.licenseTiers);
    onChangeDraft({
      ...draft,
      licenseTiers: [...draft.licenseTiers, nextTier],
    });
    setSelectedTierId(nextTier.id);
    setEditorMode('edit');
  };

  const handleDuplicateTier = () => {
    if (!selectedTier) return;
    const clone = duplicateLicenseTier(selectedTier, draft.licenseTiers);
    const nextTiers = [...draft.licenseTiers];
    nextTiers.splice(selectedIndex + 1, 0, clone);
    onChangeDraft({ ...draft, licenseTiers: nextTiers });
    setSelectedTierId(clone.id);
    setEditorMode('edit');
  };

  const handleMoveTier = (fromIndex: number, toIndex: number) => {
    const reordered = reorderList(draft.licenseTiers, fromIndex, toIndex);
    onChangeDraft({ ...draft, licenseTiers: reordered });
  };

  const handleAddFeature = () => {
    if (!selectedTier) return;
    const trimmed = newFeatureText.trim();
    if (!trimmed) return;
    updateTierAt(selectedIndex, {
      features: [...selectedTier.features, trimmed],
    });
    setNewFeatureText('');
  };

  const handleUpdateFeature = (featureIndex: number, value: string) => {
    if (!selectedTier) return;
    const nextFeatures = selectedTier.features.map((item, idx) =>
      idx === featureIndex ? value : item
    );
    updateTierAt(selectedIndex, { features: nextFeatures });
  };

  const handleMoveFeature = (fromIndex: number, toIndex: number) => {
    if (!selectedTier) return;
    updateTierAt(selectedIndex, {
      features: reorderList(selectedTier.features, fromIndex, toIndex),
    });
  };

  const handleRemoveFeature = (featureIndex: number) => {
    if (!selectedTier) return;
    updateTierAt(selectedIndex, {
      features: selectedTier.features.filter((_, idx) => idx !== featureIndex),
    });
  };

  if (!selectedTier) {
    return null;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Master List Column */}
        <AdminCard className="h-fit p-4 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h2 className="text-sm font-semibold text-[#eef4ff]">
                Planes configurados
              </h2>
              <p className="text-[11px] text-[#7c90ad]">
                {draft.licenseTiers.length}{' '}
                {draft.licenseTiers.length === 1 ? 'plan activo' : 'planes activos'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {draft.licenseTiers.map((tier, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={tier.id}
                  className={`rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-[#22d3ee]/45 bg-[rgba(34,211,238,0.08)]'
                      : 'border-[rgba(148,184,224,0.12)] bg-[#0b1019] hover:border-[rgba(148,184,224,0.24)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className="flex w-full cursor-pointer items-start gap-3 p-3 text-left"
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        isSelected
                          ? 'border-[#22d3ee]/40 bg-[#22d3ee]/15 text-[#22d3ee]'
                          : 'border-[rgba(148,184,224,0.14)] bg-[#131b29] text-[#8ea1bd]'
                      }`}
                    >
                      {getTierIcon(tier.id)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#eef4ff]">
                          {tier.name || 'Sin nombre'}
                        </p>
                        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#67e8f9]">
                          {draft.currencySymbol}
                          {Number(tier.defaultPrice || 0).toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#7c90ad]">
                        {tier.format || 'Sin formato definido'}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {tier.isPopular ? (
                          <AdminBadge tone="amber" className="px-2 py-0 text-[10px]">
                            Recomendada
                          </AdminBadge>
                        ) : (
                          <span className="text-[10px] text-[#5e7491]">
                            Posición {idx + 1}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Compact Reorder Strip */}
                  <div className="flex items-center justify-end gap-1 border-t border-[rgba(148,184,224,0.08)] px-2 py-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveTier(idx, idx - 1)}
                      aria-label={`Mover ${tier.name} arriba`}
                      className="cursor-pointer rounded p-1 text-[#7c90ad] transition-colors hover:bg-[#192334] hover:text-[#eef4ff] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.licenseTiers.length - 1}
                      onClick={() => handleMoveTier(idx, idx + 1)}
                      aria-label={`Mover ${tier.name} abajo`}
                      className="cursor-pointer rounded p-1 text-[#7c90ad] transition-colors hover:bg-[#192334] hover:text-[#eef4ff] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <AdminButton
            variant="secondary"
            size="sm"
            onClick={handleAddTier}
            className="mt-4 w-full justify-center"
          >
            <Plus className="h-4 w-4" />
            <span>Nueva licencia</span>
          </AdminButton>
        </AdminCard>

        {/* Detail Editor Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Selected Tier Action Header */}
          <AdminCard className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#22d3ee]/30 bg-[#22d3ee]/10 text-[#22d3ee]">
                {getTierIcon(selectedTier.id)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-[#eef4ff]">
                  {selectedTier.name || 'Licencia sin título'}
                </h2>
                <p className="truncate text-xs text-[#7c90ad]">
                  {selectedTier.tagline || 'Agrega una descripción breve para tus clientes.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('edit')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    editorMode === 'edit'
                      ? 'bg-[#1a2436] text-[#eef4ff]'
                      : 'text-[#8ea1bd] hover:text-[#eef4ff]'
                  }`}
                >
                  <Pencil className="h-3 w-3" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    editorMode === 'preview'
                      ? 'bg-[#1a2436] text-[#eef4ff]'
                      : 'text-[#8ea1bd] hover:text-[#eef4ff]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>Vista previa</span>
                </button>
              </div>

              <AdminButton
                variant="secondary"
                size="sm"
                onClick={handleDuplicateTier}
                title="Duplicar licencia"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Duplicar</span>
              </AdminButton>

              {draft.licenseTiers.length > 1 ? (
                <AdminButton
                  variant="ghost"
                  size="sm"
                  onClick={() => onRequestDeleteTier(selectedTier, selectedIndex)}
                  className="text-rose-300 hover:bg-rose-500/15 hover:text-rose-200"
                  title="Eliminar licencia"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Eliminar</span>
                </AdminButton>
              ) : null}
            </div>
          </AdminCard>

          {editorMode === 'edit' ? (
            <div className="space-y-5">
              {/* Card 1: Identity & Price */}
              <AdminCard className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#eef4ff]">
                    Identidad y precio base
                  </h3>
                  <p className="text-xs text-[#7c90ad]">
                    Define cómo se presenta este plan en tu catálogo y el precio sugerido por defecto.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <AdminField
                    label="Nombre de la licencia"
                    htmlFor="tier-name"
                    required
                    className="sm:col-span-2"
                  >
                    <AdminInput
                      id="tier-name"
                      type="text"
                      value={selectedTier.name}
                      onChange={(e) =>
                        updateTierAt(selectedIndex, { name: e.target.value })
                      }
                      placeholder="Ej: Licencia Studio (WAV Master)"
                    />
                  </AdminField>

                  <AdminField
                    label={`Precio base (${draft.currencySymbol})`}
                    htmlFor="tier-price"
                    required
                  >
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-semibold text-[#7c90ad]">
                        {draft.currencySymbol}
                      </span>
                      <AdminInput
                        id="tier-price"
                        type="number"
                        step="0.01"
                        min={0}
                        value={
                          Number.isNaN(selectedTier.defaultPrice)
                            ? ''
                            : selectedTier.defaultPrice
                        }
                        onChange={(e) =>
                          updateTierAt(selectedIndex, {
                            defaultPrice:
                              e.target.value === '' ? 0 : Number(e.target.value),
                          })
                        }
                        className="pl-9 font-mono tabular-nums"
                      />
                    </div>
                  </AdminField>
                </div>

                <AdminField
                  label="Subtítulo comercial"
                  htmlFor="tier-tagline"
                  hint="Aparece debajo del título cuando el artista compara licencias."
                >
                  <AdminInput
                    id="tier-tagline"
                    type="text"
                    value={selectedTier.tagline}
                    onChange={(e) =>
                      updateTierAt(selectedIndex, { tagline: e.target.value })
                    }
                    placeholder="Ej: Calidad de estudio sin compresión para lanzamientos comerciales"
                  />
                </AdminField>

                <div className="rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4">
                  <AdminSwitch
                    id="tier-popular-switch"
                    checked={Boolean(selectedTier.isPopular)}
                    onChange={(checked) =>
                      updateTierAt(selectedIndex, { isPopular: checked })
                    }
                    label="Licencia recomendada"
                    description="Destaca esta opción con una insignia visual para orientar la decisión del comprador."
                  />
                </div>
              </AdminCard>

              {/* Card 2: Deliverables & Scope */}
              <AdminCard className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#eef4ff]">
                    Entregables y alcance
                  </h3>
                  <p className="text-xs text-[#7c90ad]">
                    Especifica los archivos que entregas y el límite de uso comercial.
                  </p>
                </div>

                <AdminField label="Formato de archivos" htmlFor="tier-format">
                  <AdminInput
                    id="tier-format"
                    type="text"
                    value={selectedTier.format}
                    onChange={(e) =>
                      updateTierAt(selectedIndex, { format: e.target.value })
                    }
                    placeholder="Ej: WAV 24-bit + MP3 320kbps"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {LICENSE_FORMAT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          updateTierAt(selectedIndex, { format: preset })
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                          selectedTier.format === preset
                            ? 'border-[#22d3ee]/45 bg-[#22d3ee]/12 text-[#67e8f9]'
                            : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] hover:border-[rgba(148,184,224,0.28)] hover:text-[#eef4ff]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </AdminField>

                <AdminField
                  label="Límite de reproducciones / alcance"
                  htmlFor="tier-stream-limit"
                >
                  <AdminInput
                    id="tier-stream-limit"
                    type="text"
                    value={selectedTier.streamLimit}
                    onChange={(e) =>
                      updateTierAt(selectedIndex, {
                        streamLimit: e.target.value,
                      })
                    }
                    placeholder="Ej: Hasta 100,000 reproducciones"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {STREAM_LIMIT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          updateTierAt(selectedIndex, { streamLimit: preset })
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                          selectedTier.streamLimit === preset
                            ? 'border-[#22d3ee]/45 bg-[#22d3ee]/12 text-[#67e8f9]'
                            : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] hover:border-[rgba(148,184,224,0.28)] hover:text-[#eef4ff]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </AdminField>
              </AdminCard>

              {/* Card 3: Checklist Benefits Editor */}
              <AdminCard className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#eef4ff]">
                    Beneficios incluidos
                  </h3>
                  <p className="text-xs text-[#7c90ad]">
                    Agrega, edita o reordena cada punto que aparecerá en la ficha de licencia.
                  </p>
                </div>

                {selectedTier.features.length > 0 ? (
                  <ul className="space-y-2">
                    {selectedTier.features.map((feature, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-center gap-2 rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-2"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-teal-500/12 text-teal-400">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) =>
                            handleUpdateFeature(fIdx, e.target.value)
                          }
                          aria-label={`Beneficio ${fIdx + 1}`}
                          className="min-w-0 flex-1 bg-transparent px-1 py-1 text-xs text-[#eef4ff] outline-none"
                        />
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            disabled={fIdx === 0}
                            onClick={() => handleMoveFeature(fIdx, fIdx - 1)}
                            aria-label={`Subir beneficio ${fIdx + 1}`}
                            className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-[#192334] hover:text-[#eef4ff] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={fIdx === selectedTier.features.length - 1}
                            onClick={() => handleMoveFeature(fIdx, fIdx + 1)}
                            aria-label={`Bajar beneficio ${fIdx + 1}`}
                            className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-[#192334] hover:text-[#eef4ff] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(fIdx)}
                            aria-label={`Eliminar beneficio ${fIdx + 1}`}
                            className="cursor-pointer rounded p-1 text-[#7c90ad] hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-[rgba(148,184,224,0.16)] bg-[#0b1019] px-4 py-5 text-center text-xs text-[#7c90ad]">
                    Todavía no hay beneficios en este plan. Agrega el primero abajo.
                  </p>
                )}

                <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                  <AdminInput
                    type="text"
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Ej: Entrega inmediata vía WhatsApp / Drive"
                    className="flex-1 text-xs"
                  />
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    onClick={handleAddFeature}
                    disabled={!newFeatureText.trim()}
                    className="h-10 shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Agregar beneficio</span>
                  </AdminButton>
                </div>
              </AdminCard>
            </div>
          ) : (
            /* Buyer Preview Mode */
            <AdminCard className="space-y-5">
              <div className="flex items-center justify-between border-b border-[rgba(148,184,224,0.1)] pb-3">
                <span className="text-xs font-medium text-[#8ea1bd]">
                  Así lo verá el artista al elegir esta licencia
                </span>
                <AdminBadge tone="cyan">Vista previa</AdminBadge>
              </div>

              <div className="rounded-2xl border border-[#22d3ee]/40 bg-[#0b1019] p-5 shadow-[0_12px_32px_rgba(34,211,238,0.08)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22d3ee] text-[#041820]">
                      {getTierIcon(selectedTier.id)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#eef4ff]">
                          {selectedTier.name || 'Licencia sin título'}
                        </h3>
                        {selectedTier.isPopular ? (
                          <AdminBadge tone="rose">
                            <Sparkles className="h-3 w-3" />
                            <span>Recomendada</span>
                          </AdminBadge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-[#8ea1bd]">
                        {selectedTier.format} · {selectedTier.streamLimit}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold tabular-nums text-[#22d3ee]">
                      {draft.currencySymbol}
                      {Number(selectedTier.defaultPrice || 0).toFixed(2)}
                    </p>
                    <p className="font-mono text-[10px] text-[#7c90ad]">
                      {draft.currencyCode || 'USD'}
                    </p>
                  </div>
                </div>

                {selectedTier.tagline ? (
                  <p className="mt-4 text-xs leading-relaxed text-[#cbd5e1]">
                    {selectedTier.tagline}
                  </p>
                ) : null}

                <div className="mt-4 border-t border-[rgba(148,184,224,0.1)] pt-4">
                  <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#7c90ad] uppercase">
                    Incluye
                  </p>
                  <ul className="space-y-2">
                    {selectedTier.features.filter(Boolean).map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-[#eef4ff]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </AdminCard>
          )}
        </div>
      </div>

      <AdminUnsavedBar
        visible={isDirty}
        message="Tienes cambios sin guardar en tus licencias"
        onDiscard={onDiscard}
        onSave={onRequestSave}
        saveLabel="Guardar licencias"
        saving={saving}
        hasBottomPlayer={hasBottomPlayer}
      />
    </div>
  );
}
