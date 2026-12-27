'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Music2,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  extractYouTubeVideoId,
  getYouTubeThumbnail,
  validateBeatInput,
  type Beat,
} from '../../../beats/domain/beat.entity';
import type { UpsertBeatCommand } from '../../../beats/application/beats.use-cases';
import type { StoreSettings } from '../../../settings/domain/store-settings.entity';
import { YouTubeIcon } from '../../../../components/icons/YouTubeIcon';
import {
  BEAT_GENRES,
  MUSICAL_KEYS,
  getDefaultBeatPrices,
} from '../../domain/admin-catalog.helpers';
import {
  AdminBadge,
  AdminButton,
  AdminField,
  AdminInput,
  AdminSelect,
  AdminSwitch,
} from '../ui/AdminPrimitives';

type DrawerTab = 'details' | 'pricing' | 'visibility';

export interface BeatEditorDrawerProps {
  open: boolean;
  mode: 'create' | 'edit' | 'duplicate';
  initialBeat: Beat | null;
  settings: StoreSettings;
  isPlayingBeatId: string | null;
  onPlayToggle?: (beat: Beat) => void;
  onRequestYouTubeImport: (
    url: string,
    onLoaded: (meta: {
      videoId: string;
      url: string;
      title: string;
      thumbnailUrl: string;
      suggestedBpm?: number;
      suggestedKey?: string;
    }) => void
  ) => void;
  onRequestSave: (command: UpsertBeatCommand) => void;
  onClose: () => void;
}

export function BeatEditorDrawer(props: BeatEditorDrawerProps) {
  if (!props.open) return null;
  const resetKey = `${props.mode}-${props.initialBeat?.id ?? 'new'}`;
  return <BeatEditorDrawerInner key={resetKey} {...props} />;
}

function BeatEditorDrawerInner({
  mode,
  initialBeat,
  settings,
  isPlayingBeatId,
  onPlayToggle,
  onRequestYouTubeImport,
  onRequestSave,
  onClose,
}: BeatEditorDrawerProps) {
  const defaultPrices = useMemo(() => getDefaultBeatPrices(settings), [settings]);

  const [activeTab, setActiveTab] = useState<DrawerTab>('details');
  const [importUrl, setImportUrl] = useState('');
  const [title, setTitle] = useState(() =>
    initialBeat
      ? mode === 'duplicate'
        ? `${initialBeat.title} (Copia)`
        : initialBeat.title
      : ''
  );
  const [producer, setProducer] = useState(
    () => initialBeat?.producer ?? settings.producerName ?? 'BeatMaker'
  );
  const [youtubeVideoId, setYoutubeVideoId] = useState(
    () => initialBeat?.youtubeVideoId ?? ''
  );
  const [youtubeUrl, setYoutubeUrl] = useState(
    () => initialBeat?.youtubeUrl ?? ''
  );
  const [coverUrl, setCoverUrl] = useState(() =>
    initialBeat
      ? initialBeat.coverUrl || getYouTubeThumbnail(initialBeat.youtubeVideoId)
      : ''
  );
  const [bpm, setBpm] = useState<number>(() => initialBeat?.bpm ?? 140);
  const [musicalKey, setMusicalKey] = useState<string>(
    () => initialBeat?.musicalKey ?? 'C Minor'
  );
  const [genre, setGenre] = useState<string>(() => initialBeat?.genre ?? 'Trap');
  const [tags, setTags] = useState<string[]>(() =>
    initialBeat ? [...initialBeat.tags] : []
  );
  const [tagDraft, setTagDraft] = useState('');
  const [priceStandard, setPriceStandard] = useState<number>(
    () => initialBeat?.priceStandard ?? defaultPrices.priceStandard
  );
  const [priceWav, setPriceWav] = useState<number>(
    () => initialBeat?.priceWav ?? defaultPrices.priceWav
  );
  const [priceStems, setPriceStems] = useState<number>(
    () => initialBeat?.priceStems ?? defaultPrices.priceStems
  );
  const [priceExclusive, setPriceExclusive] = useState<number>(
    () => initialBeat?.priceExclusive ?? defaultPrices.priceExclusive
  );
  const [isAvailable, setIsAvailable] = useState<boolean>(() =>
    initialBeat ? (mode === 'duplicate' ? true : initialBeat.isAvailable !== false) : true
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(() =>
    initialBeat ? (mode === 'duplicate' ? false : Boolean(initialBeat.isFeatured)) : false
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleVideoInput = (raw: string) => {
    const extracted = extractYouTubeVideoId(raw);
    const cleanId = extracted || raw.trim();
    setYoutubeVideoId(cleanId);
    if (cleanId) {
      setYoutubeUrl(`https://www.youtube.com/watch?v=${cleanId}`);
      if (/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) {
        setCoverUrl(getYouTubeThumbnail(cleanId));
      }
    } else {
      setYoutubeUrl('');
      setCoverUrl('');
    }
  };

  const handleTriggerYouTubeImport = () => {
    const targetUrl = importUrl.trim();
    if (!targetUrl) return;
    if (!extractYouTubeVideoId(targetUrl)) {
      setFormError('Ingresa una URL o ID válido de YouTube para detectar los datos.');
      return;
    }
    setFormError(null);
    onRequestYouTubeImport(targetUrl, (meta) => {
      setYoutubeVideoId(meta.videoId);
      setYoutubeUrl(meta.url);
      if (meta.title) setTitle(meta.title);
      if (meta.thumbnailUrl) setCoverUrl(meta.thumbnailUrl);
      if (meta.suggestedBpm) setBpm(meta.suggestedBpm);
      if (meta.suggestedKey) setMusicalKey(meta.suggestedKey);
      setImportUrl('');
    });
  };

  const commitTagsFromInput = (rawValue: string) => {
    const parts = rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    setTags((prev) => {
      const existingLower = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const part of parts) {
        if (next.length >= 20) break;
        if (!existingLower.has(part.toLowerCase())) {
          existingLower.add(part.toLowerCase());
          next.push(part);
        }
      }
      return next;
    });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitTagsFromInput(tagDraft);
      setTagDraft('');
    } else if (e.key === 'Backspace' && !tagDraft && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  };

  const handleApplyLicenseDefaults = () => {
    setPriceStandard(defaultPrices.priceStandard);
    setPriceWav(defaultPrices.priceWav);
    setPriceStems(defaultPrices.priceStems);
    setPriceExclusive(defaultPrices.priceExclusive);
  };

  const hasInvertedPrices =
    priceWav < priceStandard ||
    priceStems < priceWav ||
    priceExclusive < priceStems;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTags = [...tags];
    if (tagDraft.trim()) {
      for (const extra of tagDraft
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)) {
        if (
          cleanTags.length < 20 &&
          !cleanTags.some((t) => t.toLowerCase() === extra.toLowerCase())
        ) {
          cleanTags.push(extra);
        }
      }
    }

    const validation = validateBeatInput({
      title,
      producer: producer || settings.producerName || 'BeatMaker',
      bpm: Number(bpm),
      youtubeVideoId,
      priceStandard: Number(priceStandard),
      priceWav: Number(priceWav),
      priceStems: Number(priceStems),
      priceExclusive: Number(priceExclusive),
    });

    if (!validation.valid) {
      setFormError(validation.error || 'Revisa los campos obligatorios.');
      setActiveTab('details');
      return;
    }

    setFormError(null);
    const cleanId = youtubeVideoId.trim();
    onRequestSave({
      id: mode === 'edit' && initialBeat ? initialBeat.id : undefined,
      title: title.trim(),
      producer: (producer || settings.producerName || 'BeatMaker').trim(),
      bpm: Number(bpm) || 120,
      musicalKey,
      genre,
      tags: cleanTags.length > 0 ? cleanTags : ['Instrumental'],
      youtubeUrl: youtubeUrl.trim() || `https://www.youtube.com/watch?v=${cleanId}`,
      youtubeVideoId: cleanId,
      coverUrl: coverUrl.trim() || getYouTubeThumbnail(cleanId),
      priceStandard: Number(priceStandard),
      priceWav: Number(priceWav),
      priceStems: Number(priceStems),
      priceExclusive: Number(priceExclusive),
      isAvailable,
      isFeatured,
      createdAt: mode === 'edit' ? initialBeat?.createdAt : undefined,
    });
  };

  const drawerHeading =
    mode === 'edit'
      ? 'Editar beat'
      : mode === 'duplicate'
        ? 'Duplicar beat'
        : 'Nuevo beat';

  const isPreviewPlaying =
    mode === 'edit' && initialBeat && isPlayingBeatId === initialBeat.id;

  const tabs: Array<{ id: DrawerTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'details',
      label: '1. Audio y Datos',
      icon: <Music2 className="h-3.5 w-3.5" />,
    },
    {
      id: 'pricing',
      label: '2. Precios',
      icon: <Tag className="h-3.5 w-3.5" />,
    },
    {
      id: 'visibility',
      label: '3. Visibilidad',
      icon: <Eye className="h-3.5 w-3.5" />,
    },
  ];

  const tabIndex = tabs.findIndex((t) => t.id === activeTab);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#04070d]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="beat-editor-drawer-title"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col border-l border-[rgba(148,184,224,0.18)] bg-[#0c111a] shadow-[-24px_0_60px_rgba(0,0,0,0.65)]"
      >
        {/* Sticky Drawer Header */}
        <div className="shrink-0 border-b border-[rgba(148,184,224,0.12)] px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <AdminBadge tone={mode === 'edit' ? 'amber' : 'cyan'}>
                  {mode === 'edit'
                    ? 'Edición'
                    : mode === 'duplicate'
                      ? 'Copia nueva'
                      : 'Publicación'}
                </AdminBadge>
              </div>
              <h2
                id="beat-editor-drawer-title"
                className="mt-2 truncate text-lg font-semibold tracking-tight text-[#eef4ff]"
              >
                {drawerHeading}
                {title ? `: ${title}` : ''}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar editor de beat"
              className="rounded-xl p-2 text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 3 Non-blocking Step Tabs */}
          <div
            role="tablist"
            aria-label="Pasos del editor de beat"
            className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl border border-[rgba(148,184,224,0.12)] bg-[#090d14] p-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1a2436] text-[#eef4ff] shadow-xs'
                      : 'text-[#8ea1bd] hover:text-[#eef4ff]'
                  }`}
                >
                  <span className={active ? 'text-[#22d3ee]' : 'text-[#64748b]'}>
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {formError ? (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          ) : null}

          {/* Tab 1: Audio & Details */}
          {activeTab === 'details' ? (
            <div className="space-y-5">
              {/* YouTube Quick Import */}
              <div className="rounded-2xl border border-[rgba(244,63,94,0.2)] bg-[rgba(244,63,94,0.05)] p-4">
                <div className="flex items-center gap-2">
                  <YouTubeIcon className="h-4 w-4 text-rose-500" />
                  <h3 className="text-xs font-semibold text-[#eef4ff]">
                    Autocompletar desde YouTube
                  </h3>
                </div>
                <p className="mt-1 text-[11px] text-[#8ea1bd]">
                  Pega el enlace del video para importar título, portada y detectar BPM o escala automáticamente.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <AdminInput
                    type="url"
                    value={importUrl}
                    onChange={(e) => setImportUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 text-xs"
                  />
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    onClick={handleTriggerYouTubeImport}
                    disabled={!importUrl.trim()}
                    className="h-10 shrink-0 border-rose-500/30 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25"
                  >
                    <YouTubeIcon className="h-3.5 w-3.5" />
                    <span>Detectar datos</span>
                  </AdminButton>
                </div>
              </div>

              {/* Linked Video Preview */}
              {youtubeVideoId ? (
                <div className="flex items-center gap-3.5 rounded-xl border border-[rgba(148,184,224,0.14)] bg-[#090d14] p-3">
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#0e141f]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverUrl || getYouTubeThumbnail(youtubeVideoId)}
                      alt="Miniatura del video vinculado"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-teal-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Audio vinculado</span>
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-[#cbd5e1]">
                      ID: {youtubeVideoId}
                    </p>
                  </div>
                  {mode === 'edit' && initialBeat && onPlayToggle ? (
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      onClick={() => onPlayToggle(initialBeat)}
                    >
                      {isPreviewPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      <span>{isPreviewPlaying ? 'Pausar' : 'Probar'}</span>
                    </AdminButton>
                  ) : null}
                </div>
              ) : null}

              <AdminField label="Título del beat" htmlFor="beat-title" required>
                <AdminInput
                  id="beat-title"
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Midnight Tokyo (Hard Trap Beat)"
                />
              </AdminField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AdminField label="Productor" htmlFor="beat-producer" required>
                  <AdminInput
                    id="beat-producer"
                    type="text"
                    required
                    value={producer}
                    onChange={(e) => setProducer(e.target.value)}
                    placeholder={settings.producerName || 'Tu nombre artístico'}
                  />
                </AdminField>

                <AdminField
                  label="ID o URL de YouTube"
                  htmlFor="beat-youtube-id"
                  required
                >
                  <AdminInput
                    id="beat-youtube-id"
                    type="text"
                    required
                    value={youtubeVideoId}
                    onChange={(e) => handleVideoInput(e.target.value)}
                    placeholder="Ej: jfKfPfyJRdk"
                    className="font-mono"
                  />
                </AdminField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <AdminField label="BPM (Tempo)" htmlFor="beat-bpm" required>
                  <AdminInput
                    id="beat-bpm"
                    type="number"
                    min={40}
                    max={300}
                    required
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="font-mono tabular-nums"
                  />
                </AdminField>

                <AdminField label="Escala musical" htmlFor="beat-key">
                  <AdminSelect
                    id="beat-key"
                    value={musicalKey}
                    onChange={(e) => setMusicalKey(e.target.value)}
                  >
                    {MUSICAL_KEYS.map((keyOption) => (
                      <option key={keyOption} value={keyOption}>
                        {keyOption}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>

                <AdminField label="Género" htmlFor="beat-genre">
                  <AdminSelect
                    id="beat-genre"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                  >
                    {BEAT_GENRES.map((genreOption) => (
                      <option key={genreOption} value={genreOption}>
                        {genreOption}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>
              </div>

              {/* Interactive Tag Chips */}
              <AdminField
                label="Etiquetas (Tags)"
                htmlFor="beat-tag-input"
                hint="Escribe una etiqueta y presiona Enter o coma. Máximo 20 etiquetas."
              >
                <div className="rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#090d14] p-2.5 focus-within:border-[#22d3ee] focus-within:ring-2 focus-within:ring-[rgba(34,211,238,0.18)]">
                  {tags.length > 0 ? (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {tags.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1 rounded-lg border border-[rgba(34,211,238,0.28)] bg-[rgba(34,211,238,0.1)] px-2.5 py-1 text-xs font-medium text-[#67e8f9]"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(item)}
                            aria-label={`Quitar etiqueta ${item}`}
                            className="cursor-pointer rounded p-0.5 text-[#67e8f9]/70 hover:text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <input
                    id="beat-tag-input"
                    type="text"
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => {
                      if (tagDraft.trim()) {
                        commitTagsFromInput(tagDraft);
                        setTagDraft('');
                      }
                    }}
                    placeholder={
                      tags.length === 0
                        ? 'Dark, 808, Melódico, Urbano...'
                        : 'Añadir otra etiqueta...'
                    }
                    className="w-full bg-transparent px-1 py-0.5 text-sm text-[#eef4ff] placeholder-[#5e7491] outline-none"
                  />
                </div>
              </AdminField>
            </div>
          ) : null}

          {/* Tab 2: Pricing */}
          {activeTab === 'pricing' ? (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 rounded-2xl border border-[rgba(148,184,224,0.12)] bg-[#0b1019] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  <div>
                    <p className="text-xs font-semibold text-[#eef4ff]">
                      Precios por nivel de licencia
                    </p>
                    <p className="text-[11px] text-[#8ea1bd]">
                      Valores expresados en {settings.currencyCode || 'USD'} ({settings.currencySymbol}).
                    </p>
                  </div>
                </div>
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={handleApplyLicenseDefaults}
                >
                  Usar precios base de mis licencias
                </AdminButton>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <PriceCard
                  id="price-standard"
                  label="MP3 Lease (Básica)"
                  hint="Ideal para demos y lanzamientos independientes."
                  currencySymbol={settings.currencySymbol}
                  value={priceStandard}
                  onChange={setPriceStandard}
                />
                <PriceCard
                  id="price-wav"
                  label="WAV Master (Studio)"
                  hint="Calidad sin compresión para plataformas comerciales."
                  currencySymbol={settings.currencySymbol}
                  value={priceWav}
                  onChange={setPriceWav}
                />
                <PriceCard
                  id="price-stems"
                  label="Trackout Stems (Pro)"
                  hint="Pistas separadas para mezcla y master profesional."
                  currencySymbol={settings.currencySymbol}
                  value={priceStems}
                  onChange={setPriceStems}
                />
                <PriceCard
                  id="price-exclusive"
                  label="Derechos Exclusivos"
                  hint="Retira el instrumental de la tienda para un solo artista."
                  currencySymbol={settings.currencySymbol}
                  value={priceExclusive}
                  onChange={setPriceExclusive}
                />
              </div>

              {hasInvertedPrices ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Revisa la escalera de precios: uno de los planes superiores tiene un precio menor que un plan básico.
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Tab 3: Visibility & Preview */}
          {activeTab === 'visibility' ? (
            <div className="space-y-5">
              <div className="space-y-3 rounded-2xl border border-[rgba(148,184,224,0.14)] bg-[#0b1019] p-4 sm:p-5">
                <AdminSwitch
                  id="beat-available-switch"
                  checked={isAvailable}
                  onChange={setIsAvailable}
                  label="Disponible para la venta"
                  description="Si desactivas esta opción, el instrumental quedará oculto o marcado como vendido."
                />
                <div className="border-t border-[rgba(148,184,224,0.08)] pt-4">
                  <AdminSwitch
                    id="beat-featured-switch"
                    checked={isFeatured}
                    onChange={setIsFeatured}
                    label="Destacar en portada"
                    description="Resalta este instrumental en las primeras posiciones del catálogo público."
                  />
                </div>
              </div>

              {/* Storefront Preview Card */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#8ea1bd]">
                  Vista previa en catálogo
                </p>
                <div className="flex items-center gap-4 rounded-2xl border border-[rgba(148,184,224,0.16)] bg-[#0e141f] p-4">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#090d14]">
                    {youtubeVideoId ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={coverUrl || getYouTubeThumbnail(youtubeVideoId)}
                        alt={title || 'Vista previa'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#5e7491]">
                        <Music2 className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[#eef4ff]">
                        {title || 'Título del instrumental'}
                      </p>
                      {isFeatured ? (
                        <AdminBadge tone="amber">
                          <Sparkles className="h-3 w-3" />
                          <span>Destacado</span>
                        </AdminBadge>
                      ) : null}
                      {!isAvailable ? (
                        <AdminBadge tone="rose">Oculto</AdminBadge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[#8ea1bd]">
                      {producer || settings.producerName} · {bpm || 140} BPM ·{' '}
                      {musicalKey} · {genre}
                    </p>
                    {tags.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {tags.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="rounded border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-1.5 py-0.5 text-[10px] text-[#8ea1bd]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block text-[10px] text-[#7c90ad]">Desde</span>
                    <span className="font-mono text-base font-semibold tabular-nums text-[#22d3ee]">
                      {settings.currencySymbol}
                      {(Number(priceStandard) || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[rgba(148,184,224,0.12)] bg-[#090d14]/90 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <AdminButton variant="ghost" size="sm" onClick={onClose}>
              Cancelar
            </AdminButton>
            {tabIndex > 0 ? (
              <AdminButton
                variant="secondary"
                size="sm"
                onClick={() => setActiveTab(tabs[tabIndex - 1].id)}
              >
                Anterior
              </AdminButton>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {tabIndex < tabs.length - 1 ? (
              <AdminButton
                variant="secondary"
                size="sm"
                onClick={() => setActiveTab(tabs[tabIndex + 1].id)}
              >
                Siguiente paso
              </AdminButton>
            ) : null}
            <AdminButton type="submit" variant="primary" size="sm">
              {mode === 'edit' ? 'Guardar cambios' : 'Publicar beat'}
            </AdminButton>
          </div>
        </div>
      </form>
    </div>
  );
}

interface PriceCardProps {
  id: string;
  label: string;
  hint: string;
  currencySymbol: string;
  value: number;
  onChange: (value: number) => void;
}

function PriceCard({
  id,
  label,
  hint,
  currencySymbol,
  value,
  onChange,
}: PriceCardProps) {
  return (
    <div className="rounded-2xl border border-[rgba(148,184,224,0.14)] bg-[#0b1019] p-4">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#eef4ff]"
      >
        {label}
      </label>
      <p className="mt-0.5 text-[11px] leading-relaxed text-[#7c90ad]">{hint}</p>
      <div className="relative mt-3">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-semibold text-[#7c90ad]">
          {currencySymbol}
        </span>
        <AdminInput
          id={id}
          type="number"
          step="0.01"
          min={0}
          value={Number.isNaN(value) ? '' : value}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
          className="pl-9 font-mono tabular-nums"
        />
      </div>
    </div>
  );
}
