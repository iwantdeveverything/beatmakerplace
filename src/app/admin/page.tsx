'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Beat,
  extractYouTubeVideoId,
  getYouTubeThumbnail,
} from '../../modules/beats/domain/beat.entity';
import { getBeatRepository } from '../../modules/beats/infrastructure/beat-repository.factory';
import { BeatCatalogUseCases } from '../../modules/beats/application/beats.use-cases';
import { fetchYouTubeMetadata } from '../../modules/beats/infrastructure/youtube-importer.service';
import { isSupabaseConfigured } from '../../lib/supabase';
import { usePlayer } from '../../modules/player/context/PlayerContext';
import { AdminGuard } from '../../modules/auth/components/AdminGuard';
import { useAuth } from '../../modules/auth/context/AuthContext';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import {
  LicenseTierTemplate,
  StoreSettings,
} from '../../modules/settings/domain/store-settings.entity';
import { YouTubeIcon } from '../../components/icons/YouTubeIcon';
import { HwLed, HwRack, HwScreen } from '../../components/hardware';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../modules/security/components/TurnstileField';
import {
  ArrowLeft,
  PlusCircle,
  Play,
  Pause,
  Trash2,
  CheckCircle,
  Cloud,
  HardDrive,
  Sparkles,
  Phone,
  Music,
  LogOut,
  User as UserIcon,
  Pencil,
  Store,
  ShieldCheck,
  Terminal,
  X,
  LayoutTemplate,
} from 'lucide-react';

const COMMON_KEYS = [
  'C Minor',
  'C Major',
  'C# Minor',
  'C# Major',
  'D Minor',
  'D Major',
  'D# Minor',
  'D# Major',
  'E Minor',
  'E Major',
  'F Minor',
  'F Major',
  'F# Minor',
  'F# Major',
  'G Minor',
  'G Major',
  'G# Minor',
  'G# Major',
  'A Minor',
  'A Major',
  'A# Minor',
  'A# Major',
  'B Minor',
  'B Major',
];

const GENRES = [
  'Trap',
  'Boom Bap',
  'Drill',
  'R&B',
  'Synthwave',
  'Reggaeton',
  'Afrobeat',
];

type AdminTab = 'catalog' | 'branding' | 'licenses';

function AdminDashboard() {
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useStoreSettings();
  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');

  const [beats, setBeats] = useState<Beat[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [importingUrl, setImportingUrl] = useState<string>('');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [isSavingBeat, setIsSavingBeat] = useState<boolean>(false);
  const [isSavingBranding, setIsSavingBranding] = useState<boolean>(false);
  const [isSavingLicenses, setIsSavingLicenses] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Per-form Turnstile states
  const [importToken, setImportToken] = useState('');
  const [importResetKey, setImportResetKey] = useState(0);

  const [beatToken, setBeatToken] = useState('');
  const [beatResetKey, setBeatResetKey] = useState(0);

  const [brandingToken, setBrandingToken] = useState('');
  const [brandingResetKey, setBrandingResetKey] = useState(0);

  const [licensesToken, setLicensesToken] = useState('');
  const [licensesResetKey, setLicensesResetKey] = useState(0);

  // Beat Form State (Create + Edit)
  const [editingBeatId, setEditingBeatId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | undefined>(
    undefined
  );
  const [title, setTitle] = useState('');
  const [producer, setProducer] = useState(settings.producerName || 'BeatMaker');
  const [bpm, setBpm] = useState<number>(140);
  const [musicalKey, setMusicalKey] = useState('C Minor');
  const [genre, setGenre] = useState('Trap');
  const [tagsInput, setTagsInput] = useState('');
  const [priceStandard, setPriceStandard] = useState<number>(29.99);
  const [priceWav, setPriceWav] = useState<number>(49.99);
  const [priceStems, setPriceStems] = useState<number>(99.99);
  const [priceExclusive, setPriceExclusive] = useState<number>(199.99);
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [youtubeVideoId, setYoutubeVideoId] = useState<string>('');
  const [youtubeUrl, setYoutubeUrl] = useState<string>('');
  const [coverUrl, setCoverUrl] = useState<string>('');

  const [storeDraft, setStoreDraft] = useState<StoreSettings | null>(null);
  const currentStoreDraft = storeDraft ?? settings;

  const { currentBeat, isPlaying, playBeat, togglePlay } = usePlayer();
  const catalogUseCases = useMemo(
    () => new BeatCatalogUseCases(getBeatRepository()),
    []
  );

  const loadBeats = async () => {
    try {
      setLoading(true);
      const data = await catalogUseCases.listBeats();
      setBeats(data);
    } catch (e) {
      console.error('Error loading beats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    catalogUseCases
      .listBeats()
      .then((data) => {
        if (active) {
          setBeats(data);
          setLoading(false);
        }
      })
      .catch((e) => {
        console.error('Error loading beats:', e);
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [catalogUseCases]);

  const showToast = (msg: string) => {
    setErrorMessage(null);
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setFeedbackMessage(null);
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  const resetBeatForm = () => {
    setEditingBeatId(null);
    setEditingCreatedAt(undefined);
    setTitle('');
    setProducer(settings.producerName || 'BeatMaker');
    setBpm(140);
    setMusicalKey('C Minor');
    setGenre('Trap');
    setImportingUrl('');
    setYoutubeVideoId('');
    setYoutubeUrl('');
    setCoverUrl('');
    setTagsInput('');
    setPriceStandard(29.99);
    setPriceWav(49.99);
    setPriceStems(99.99);
    setPriceExclusive(199.99);
    setIsFeatured(false);
    setIsAvailable(true);
  };

  const handleStartEditBeat = (beat: Beat) => {
    setEditingBeatId(beat.id);
    setEditingCreatedAt(beat.createdAt);
    setTitle(beat.title);
    setProducer(beat.producer);
    setBpm(beat.bpm);
    setMusicalKey(beat.musicalKey);
    setGenre(beat.genre);
    setTagsInput(beat.tags.join(', '));
    setPriceStandard(beat.priceStandard);
    setPriceWav(beat.priceWav ?? 49.99);
    setPriceStems(beat.priceStems ?? 99.99);
    setPriceExclusive(beat.priceExclusive ?? 199.99);
    setIsFeatured(Boolean(beat.isFeatured));
    setIsAvailable(beat.isAvailable !== false);
    setYoutubeVideoId(beat.youtubeVideoId);
    setYoutubeUrl(beat.youtubeUrl);
    setCoverUrl(beat.coverUrl || getYouTubeThumbnail(beat.youtubeVideoId));
    setActiveTab('catalog');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleImportYouTube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importingUrl.trim() || isImporting) return;

    setIsImporting(true);
    try {
      await verifyTurnstileOrThrow(importToken, 'admin_youtube_import');
      const meta = await fetchYouTubeMetadata(importingUrl.trim());
      if (meta) {
        setYoutubeVideoId(meta.videoId);
        setYoutubeUrl(meta.url);
        setTitle(meta.title);
        setCoverUrl(meta.thumbnailUrl);
        if (meta.suggestedBpm) setBpm(meta.suggestedBpm);
        if (meta.suggestedKey) setMusicalKey(meta.suggestedKey);
        showToast('Metadata de YouTube importada automáticamente.');
      } else {
        showError('No se pudo reconocer un enlace válido de YouTube.');
      }
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : 'Error al consultar el video de YouTube.'
      );
    } finally {
      setIsImporting(false);
      setImportResetKey((prev) => prev + 1);
    }
  };

  const handleManualVideoIdChange = (id: string) => {
    const cleanId = extractYouTubeVideoId(id) || id.trim();
    setYoutubeVideoId(cleanId);
    setYoutubeUrl(`https://www.youtube.com/watch?v=${cleanId}`);
    setCoverUrl(getYouTubeThumbnail(cleanId));
  };

  const handleSaveBeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBeat) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSavingBeat(true);
    try {
      await verifyTurnstileOrThrow(beatToken, 'admin_beat_save');
      await catalogUseCases.upsertBeat({
        id: editingBeatId || undefined,
        title,
        producer: producer || settings.producerName || 'BeatMaker',
        bpm: Number(bpm) || 120,
        musicalKey,
        genre,
        tags: tags.length > 0 ? tags : ['Instrumental'],
        youtubeUrl:
          youtubeUrl || `https://www.youtube.com/watch?v=${youtubeVideoId}`,
        youtubeVideoId,
        coverUrl: coverUrl || getYouTubeThumbnail(youtubeVideoId),
        priceStandard: Number(priceStandard) || 29.99,
        priceWav: Number(priceWav) || 49.99,
        priceStems: Number(priceStems) || 99.99,
        priceExclusive: Number(priceExclusive) || 199.99,
        isAvailable,
        isFeatured,
        createdAt: editingCreatedAt,
      });

      await loadBeats();
      const wasEditing = Boolean(editingBeatId);
      resetBeatForm();
      showToast(
        wasEditing
          ? 'Cambios guardados en el instrumental.'
          : 'Instrumental publicado en tu catálogo.'
      );
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al guardar el instrumental.'
      );
    } finally {
      setIsSavingBeat(false);
      setBeatResetKey((prev) => prev + 1);
    }
  };

  const handleDeleteBeat = async (id: string, beatTitle: string) => {
    if (confirm(`¿Estás seguro de que quieres eliminar "${beatTitle}"?`)) {
      try {
        await catalogUseCases.deleteBeat(id);
        await loadBeats();
        if (editingBeatId === id) {
          resetBeatForm();
        }
        showToast('Instrumental eliminado del catálogo.');
      } catch (err) {
        console.error(err);
        showError('Error al eliminar el instrumental.');
      }
    }
  };

  const handleSaveBrandingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBranding) return;
    setIsSavingBranding(true);
    try {
      await verifyTurnstileOrThrow(brandingToken, 'admin_branding_save');
      const saved = await updateSettings(currentStoreDraft);
      setStoreDraft(saved);
      showToast(
        'Identidad y datos de contacto guardados y sincronizados con la tienda.'
      );
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : 'Error al guardar la configuración de la tienda.'
      );
    } finally {
      setIsSavingBranding(false);
      setBrandingResetKey((prev) => prev + 1);
    }
  };

  const handleSaveLicenseSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingLicenses) return;
    setIsSavingLicenses(true);
    try {
      await verifyTurnstileOrThrow(licensesToken, 'admin_licenses_save');
      const saved = await updateSettings(currentStoreDraft);
      setStoreDraft(saved);
      showToast('Planes de licencia actualizados correctamente.');
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : 'Error al guardar los planes de licencia.'
      );
    } finally {
      setIsSavingLicenses(false);
      setLicensesResetKey((prev) => prev + 1);
    }
  };

  const handleLicenseTierChange = (
    index: number,
    patch: Partial<LicenseTierTemplate>
  ) => {
    const nextTiers = currentStoreDraft.licenseTiers.map((tier, idx) =>
      idx === index ? { ...tier, ...patch } : tier
    );
    setStoreDraft({ ...currentStoreDraft, licenseTiers: nextTiers });
  };

  const handleAddLicenseTier = () => {
    const newId = `custom-${Date.now().toString(36)}`;
    const nextTier: LicenseTierTemplate = {
      id: newId,
      name: 'Nueva Licencia',
      tagline: 'Describe el alcance de esta licencia',
      defaultPrice: 79.99,
      format: 'WAV 24-bit',
      streamLimit: 'Hasta 250,000 reproducciones',
      features: ['Archivo WAV 24-bit sin marcas', 'Uso comercial en plataformas'],
      isPopular: false,
    };
    setStoreDraft({
      ...currentStoreDraft,
      licenseTiers: [...currentStoreDraft.licenseTiers, nextTier],
    });
  };

  const handleRemoveLicenseTier = (index: number) => {
    if (currentStoreDraft.licenseTiers.length <= 1) {
      showError('Debe existir al menos un nivel de licencia configurado.');
      return;
    }
    const nextTiers = currentStoreDraft.licenseTiers.filter(
      (_, idx) => idx !== index
    );
    setStoreDraft({ ...currentStoreDraft, licenseTiers: nextTiers });
  };

  return (
    <div className="min-h-screen text-[var(--hw-ink)] pb-36">
      {/* Top Studio Control Header */}
      <div className="border-b border-[var(--hw-bezel)] bg-[rgba(14,19,29,0.78)] px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="hw-key inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ver Tienda ({settings.brandName})</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {isSupabaseConfigured ? (
              <HwScreen className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-bold text-teal-300">
                <HwLed state="ok" size="sm" pulse />
                <Cloud className="h-3.5 w-3.5" />
                <span>Supabase Live</span>
              </HwScreen>
            ) : (
              <HwScreen
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-bold"
                title="Audita tu entorno vía pnpm env:doctor"
              >
                <HwLed state="on" size="sm" pulse />
                <HardDrive className="h-3.5 w-3.5" />
                <span>Modo Local</span>
              </HwScreen>
            )}

            {user && (
              <div className="flex items-center gap-2 pl-2 border-l border-[var(--hw-bezel)]">
                <div className="hw-well hidden sm:flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-[var(--hw-ink)]">
                  <UserIcon className="w-3.5 h-3.5 text-[var(--hw-accent)]" />
                  <span className="max-w-[150px] truncate font-mono">
                    {user.email || user.displayName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Cerrar sesión"
                  className="hw-key flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-rose-300"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Title & Hardware Tab Rack */}
        <HwRack trim className="flex flex-col gap-4 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="hw-label-silk text-[var(--hw-accent)]">
              Studio Desk · CMS
            </span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--hw-ink)] sm:text-3xl">
              Panel SaaS del Beatmaker
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--hw-ink-muted)]">
              Administra tu catálogo de instrumentales, tu identidad White-Label y los contratos de licencias.
            </p>
          </div>

          <div className="hw-well flex flex-wrap gap-1.5 rounded-xl p-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`hw-key flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                activeTab === 'catalog'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <HwLed state={activeTab === 'catalog' ? 'on' : 'off'} size="sm" />
              <Music className="h-3.5 w-3.5" />
              <span>Catálogo ({beats.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('branding')}
              className={`hw-key flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                activeTab === 'branding'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <HwLed state={activeTab === 'branding' ? 'on' : 'off'} size="sm" />
              <Store className="h-3.5 w-3.5" />
              <span>Marca & WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('licenses')}
              className={`hw-key flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                activeTab === 'licenses'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <HwLed state={activeTab === 'licenses' ? 'on' : 'off'} size="sm" />
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Licencias</span>
            </button>

            <Link
              href="/admin/builder"
              className="hw-key-accent flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold"
            >
              <LayoutTemplate className="h-3.5 w-3.5" />
              <span>Editor Visual WYSIWYG</span>
            </Link>
          </div>
        </HwRack>

        {/* Notifications */}
        {feedbackMessage && (
          <HwScreen className="flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold">
            <CheckCircle className="h-4 w-4 text-teal-400 flex-shrink-0" />
            <span>{feedbackMessage}</span>
          </HwScreen>
        )}

        {errorMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-950/75 px-4 py-3 text-xs font-bold text-rose-200">
            <X className="h-4 w-4 text-rose-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* TAB 1: CATALOG MANAGEMENT */}
        {activeTab === 'catalog' && (
          <>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {/* Left Column: YouTube Importer & Beat Upsert Form */}
              <div className="space-y-6 lg:col-span-2">
                {/* YouTube Quick Importer Card */}
                <HwRack trim className="p-6">
                  <div className="flex items-center gap-2 border-b border-[var(--hw-bezel)] pb-3">
                    <YouTubeIcon className="h-5 w-5 text-rose-500" />
                    <h2 className="text-base font-extrabold text-[var(--hw-ink)]">
                      Importar Beat desde YouTube (Zero-Storage)
                    </h2>
                  </div>
                  <p className="mt-2 text-xs text-[var(--hw-ink-muted)]">
                    Pega el enlace de tu beat publicado en YouTube para detectar automáticamente título, portada, BPM y escala musical.
                  </p>

                  <form
                    onSubmit={handleImportYouTube}
                    className="mt-4 space-y-3"
                  >
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={importingUrl}
                        onChange={(e) => setImportingUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="hw-well flex-1 rounded-lg border border-[var(--hw-bezel)] px-3.5 py-2 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none focus:border-[var(--hw-accent)]"
                      />
                      <button
                        type="submit"
                        disabled={isImporting || !importingUrl.trim()}
                        className="hw-key-coral flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-50"
                      >
                        {isImporting ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          <>
                            <YouTubeIcon className="h-4 w-4" />
                            <span>Cargar Video</span>
                          </>
                        )}
                      </button>
                    </div>
                    <TurnstileField
                      action="admin_youtube_import"
                      onTokenChange={setImportToken}
                      resetKey={importResetKey}
                    />
                  </form>
                </HwRack>

                {/* Beat Create / Edit Form */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-md">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div className="flex items-center gap-2">
                      {editingBeatId ? (
                        <Pencil className="h-5 w-5 text-amber-400" />
                      ) : (
                        <PlusCircle className="h-5 w-5 text-amber-500" />
                      )}
                      <h2 className="text-base font-semibold text-white">
                        {editingBeatId
                          ? `Editando Beat: ${title}`
                          : 'Publicar Nuevo Beat'}
                      </h2>
                    </div>

                    {editingBeatId && (
                      <button
                        type="button"
                        onClick={resetBeatForm}
                        className="flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancelar edición</span>
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveBeat} className="mt-5 space-y-4">
                    {youtubeVideoId && (
                      <div className="flex items-center gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverUrl || getYouTubeThumbnail(youtubeVideoId)}
                          alt="Preview"
                          className="h-16 w-24 object-cover rounded border border-zinc-800"
                        />
                        <div className="text-xs space-y-1">
                          <span className="font-semibold text-white block">
                            Video Vinculado:
                          </span>
                          <span className="font-mono text-amber-400 block">
                            {youtubeVideoId}
                          </span>
                          <span className="text-zinc-500">
                            Thumbnail y streaming sincronizados con YouTube
                          </span>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-zinc-300">
                        Título del Beat *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Ej: Midnight Tokyo (Hard Trap Beat)"
                        className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          ID o URL de YouTube *
                        </label>
                        <input
                          type="text"
                          required
                          value={youtubeVideoId}
                          onChange={(e) =>
                            handleManualVideoIdChange(e.target.value)
                          }
                          placeholder="Ej: jfKfPfyJRdk"
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Productor
                        </label>
                        <input
                          type="text"
                          value={producer}
                          onChange={(e) => setProducer(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          BPM (Tempo)
                        </label>
                        <input
                          type="number"
                          min="40"
                          max="300"
                          value={bpm}
                          onChange={(e) => setBpm(Number(e.target.value))}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white font-mono outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Escala Musical
                        </label>
                        <select
                          value={musicalKey}
                          onChange={(e) => setMusicalKey(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                        >
                          {COMMON_KEYS.map((k) => (
                            <option key={k} value={k}>
                              {k}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Género
                        </label>
                        <select
                          value={genre}
                          onChange={(e) => setGenre(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                        >
                          {GENRES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* 4-Tier Pricing Matrix */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          MP3 Lease ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={priceStandard}
                          onChange={(e) =>
                            setPriceStandard(Number(e.target.value))
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white font-mono outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          WAV Master ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={priceWav}
                          onChange={(e) => setPriceWav(Number(e.target.value))}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white font-mono outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Stems ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={priceStems}
                          onChange={(e) => setPriceStems(Number(e.target.value))}
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white font-mono outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">
                          Exclusiva ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={priceExclusive}
                          onChange={(e) =>
                            setPriceExclusive(Number(e.target.value))
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white font-mono outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300">
                        Tags (separados por coma)
                      </label>
                      <input
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        placeholder="Dark, 808, Hard, Drake, Metro Boomin"
                        className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-6 pt-1">
                      <label
                        htmlFor="isFeatured"
                        className="text-xs font-medium text-zinc-300 flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          id="isFeatured"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-amber-500 focus:ring-amber-500"
                        />
                        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                        <span>Destacar en portada</span>
                      </label>

                      <label
                        htmlFor="isAvailable"
                        className="text-xs font-medium text-zinc-300 flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          id="isAvailable"
                          checked={isAvailable}
                          onChange={(e) => setIsAvailable(e.target.checked)}
                          className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span>Disponible para la venta</span>
                      </label>
                    </div>

                    <TurnstileField
                      action="admin_beat_save"
                      onTokenChange={setBeatToken}
                      resetKey={beatResetKey}
                    />

                    <div className="pt-3">
                      <button
                        type="submit"
                        disabled={isSavingBeat}
                        className="hw-key-accent w-full rounded-xl py-2.5 text-xs font-extrabold disabled:opacity-50"
                      >
                        {isSavingBeat
                          ? 'Guardando...'
                          : editingBeatId
                            ? 'Guardar Cambios del Beat'
                            : 'Publicar Beat en la Tienda'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Store Quick Summary & Autonomous Env Status */}
              <div className="space-y-6">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-md space-y-4">
                  <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
                    <Phone className="h-5 w-5 text-emerald-500" />
                    <h2 className="text-base font-semibold text-white">
                      Resumen White-Label Activo
                    </h2>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Marca:</span>
                      <span className="font-semibold text-white">
                        {settings.brandName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Productor:</span>
                      <span className="font-semibold text-white">
                        {settings.producerName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">WhatsApp Checkout:</span>
                      <span className="font-mono text-emerald-400">
                        +{settings.whatsAppPhone}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Moneda:</span>
                      <span className="font-mono text-amber-400">
                        {settings.currencySymbol} ({settings.currencyCode || 'USD'})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Google Tag Manager:</span>
                      <span className="font-mono text-zinc-200">
                        {settings.gtmContainerId || 'Sin configurar'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Banner GDPR Cookies:</span>
                      <span className="font-semibold text-emerald-400">
                        {settings.cookieBannerEnabled !== false
                          ? 'Activo (Consent v2)'
                          : 'Desactivado'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('branding')}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
                  >
                    Personalizar Marca y WhatsApp
                  </button>
                </div>

                {/* Autonomous Environment Management Card */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-xs text-zinc-400 space-y-3">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-1.5">
                    <Terminal className="h-4 w-4 text-amber-500" />
                    <span>Gestión Autónoma de Variables (.env)</span>
                  </h3>
                  <p>
                    Este SaaS incluye <code className="text-amber-400">env-manager</code> y políticas RLS en Postgres (<code className="text-amber-400">supabase/migrations/</code>) listas para producción.
                  </p>
                  <pre className="rounded bg-zinc-950 p-2.5 font-mono text-[11px] text-zinc-300 overflow-x-auto border border-zinc-800">
{`pnpm env:doctor
pnpm env:status`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Existing Beats Management List */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Beats en Catálogo
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {beats.length}{' '}
                    {beats.length === 1
                      ? 'beat registrado'
                      : 'beats registrados'}{' '}
                    · Haz clic en el lápiz para editar precios o metadatos
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm text-zinc-500">
                  Cargando catálogo...
                </div>
              ) : beats.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500">
                  Todavía no cargaste ningún beat. Importa el primero desde YouTube arriba.
                </div>
              ) : (
                <div className="mt-4 divide-y divide-zinc-800/80">
                  {beats.map((beat) => {
                    const isThisBeatActive = currentBeat?.id === beat.id;
                    const isThisPlaying = isThisBeatActive && isPlaying;

                    return (
                      <div
                        key={beat.id}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              if (isThisBeatActive) togglePlay();
                              else playBeat(beat, beats);
                            }}
                            className="relative h-12 w-20 flex-shrink-0 overflow-hidden rounded bg-zinc-950 border border-zinc-800 group"
                            title={isThisPlaying ? 'Pausar' : 'Reproducir'}
                          >
                            {beat.coverUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={beat.coverUrl}
                                alt={beat.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-zinc-600">
                                <Music className="h-4 w-4" />
                              </div>
                            )}
                            <div
                              className={`absolute inset-0 flex items-center justify-center bg-zinc-950/40 transition ${
                                isThisBeatActive
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {isThisPlaying ? (
                                <Pause className="h-4 w-4 text-amber-400 fill-current" />
                              ) : (
                                <Play className="h-4 w-4 text-white fill-current ml-0.5" />
                              )}
                            </div>
                          </button>

                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-semibold text-white">
                                {beat.title}
                              </h4>
                              {beat.isFeatured && (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                  Destacado
                                </span>
                              )}
                              {beat.isAvailable === false && (
                                <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-red-300">
                                  Oculto / Vendido
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                              <span className="font-mono text-amber-400">
                                {beat.bpm} BPM
                              </span>
                              <span>•</span>
                              <span className="font-mono">
                                {beat.musicalKey}
                              </span>
                              <span>•</span>
                              <span className="text-zinc-500">{beat.genre}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 justify-between sm:justify-end">
                          <div className="text-right font-mono text-xs">
                            <span className="block font-bold text-amber-400">
                              MP3: {settings.currencySymbol}
                              {beat.priceStandard}
                            </span>
                            <span className="block text-zinc-500">
                              Excl: {settings.currencySymbol}
                              {beat.priceExclusive ?? 199.99}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditBeat(beat)}
                              aria-label={`Editar ${beat.title}`}
                              title="Editar beat"
                              className="rounded p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-amber-400"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteBeat(beat.id, beat.title)
                              }
                              aria-label={`Eliminar ${beat.title}`}
                              title="Eliminar beat"
                              className="rounded p-1.5 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: WHITE-LABEL BRANDING & STORE CONFIG */}
        {activeTab === 'branding' && (
          <form
            onSubmit={handleSaveBrandingSettings}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-md space-y-6"
          >
            <div className="border-b border-zinc-800 pb-4">
              <h2 className="text-lg font-bold text-white">
                Identidad White-Label de tu Tienda
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Personaliza el nombre de tu estudio, textos de portada, moneda y número de WhatsApp para recibir pedidos directos desde cualquier dispositivo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Nombre de la Marca / Tienda *
                </label>
                <input
                  type="text"
                  required
                  value={currentStoreDraft.brandName}
                  onChange={(e) =>
                    setStoreDraft({ ...currentStoreDraft, brandName: e.target.value })
                  }
                  placeholder="Ej: Krono Studio Beats"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Nombre Artístico del Productor *
                </label>
                <input
                  type="text"
                  required
                  value={currentStoreDraft.producerName}
                  onChange={(e) =>
                    setStoreDraft({
                      ...currentStoreDraft,
                      producerName: e.target.value,
                    })
                  }
                  placeholder="Ej: KronoBeats"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  WhatsApp para Ventas (con código de país, sin +) *
                </label>
                <input
                  type="text"
                  required
                  value={currentStoreDraft.whatsAppPhone}
                  onChange={(e) =>
                    setStoreDraft({
                      ...currentStoreDraft,
                      whatsAppPhone: e.target.value,
                    })
                  }
                  placeholder="5491122334455"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Símbolo de Moneda *
                  </label>
                  <input
                    type="text"
                    required
                    value={currentStoreDraft.currencySymbol}
                    onChange={(e) =>
                      setStoreDraft({
                        ...currentStoreDraft,
                        currencySymbol: e.target.value,
                      })
                    }
                    placeholder="$"
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Código Moneda
                  </label>
                  <input
                    type="text"
                    value={currentStoreDraft.currencyCode || 'USD'}
                    onChange={(e) =>
                      setStoreDraft({
                        ...currentStoreDraft,
                        currencyCode: e.target.value,
                      })
                    }
                    placeholder="USD"
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Subtítulo corto de barra (Tagline)
                </label>
                <input
                  type="text"
                  value={currentStoreDraft.tagline || ''}
                  onChange={(e) =>
                    setStoreDraft({ ...currentStoreDraft, tagline: e.target.value })
                  }
                  placeholder="Official Producer Store"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Etiqueta Superior Hero
                </label>
                <input
                  type="text"
                  value={currentStoreDraft.heroBadgeText || ''}
                  onChange={(e) =>
                    setStoreDraft({
                      ...currentStoreDraft,
                      heroBadgeText: e.target.value,
                    })
                  }
                  placeholder="Catálogo oficial · Licencias directas"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Título Principal de Portada (Hero Title) *
              </label>
              <input
                type="text"
                required
                value={currentStoreDraft.heroTitle}
                onChange={(e) =>
                  setStoreDraft({ ...currentStoreDraft, heroTitle: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Descripción de Portada (Hero Subtitle) *
              </label>
              <textarea
                rows={3}
                required
                value={currentStoreDraft.heroSubtitle}
                onChange={(e) =>
                  setStoreDraft({ ...currentStoreDraft, heroSubtitle: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>

            {/* Google Tag Manager & Cookie Consent v2 Configuration */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Analítica Google Tag Manager (GTM) & Cookies GDPR
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Configura tu contenedor GTM (`GTM-XXXXXXX`) y el banner de consentimiento compatible con Google Consent Mode v2.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Google Tag Manager Container ID (opcional)
                  </label>
                  <input
                    type="text"
                    value={currentStoreDraft.gtmContainerId || ''}
                    onChange={(e) =>
                      setStoreDraft({
                        ...currentStoreDraft,
                        gtmContainerId: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="GTM-XXXXXXX"
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-mono text-amber-400 placeholder-zinc-600 outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-2 sm:pt-5">
                  <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentStoreDraft.cookieBannerEnabled !== false}
                      onChange={(e) =>
                        setStoreDraft({
                          ...currentStoreDraft,
                          cookieBannerEnabled: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-amber-500 focus:ring-amber-500"
                    />
                    <span>
                      Mostrar Banner GDPR de Cookies (Google Consent Mode v2)
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <TurnstileField
              action="admin_branding_save"
              onTokenChange={setBrandingToken}
              resetKey={brandingResetKey}
            />

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSavingBranding}
                className="hw-key-accent rounded-xl px-6 py-2.5 text-xs font-extrabold disabled:opacity-50"
              >
                {isSavingBranding
                  ? 'Guardando...'
                  : 'Guardar Configuración White-Label'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: LICENSE TIER TEMPLATES EDITOR */}
        {activeTab === 'licenses' && (
          <form
            onSubmit={handleSaveLicenseSettings}
            className="space-y-6"
          >
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Plantillas de Licencias y Entregables
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Define el nombre, precio base, formato de entrega y derechos incluidos en cada nivel de licencia de tu tienda.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddLicenseTier}
                    className="hw-key inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--hw-accent)]"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Agregar Licencia</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingLicenses}
                    className="hw-key-accent rounded-xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
                  >
                    {isSavingLicenses
                      ? 'Guardando...'
                      : 'Guardar Plantillas de Licencias'}
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                {currentStoreDraft.licenseTiers.map((tier, idx) => (
                  <div
                    key={tier.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2.5">
                      <span className="font-mono text-xs uppercase text-amber-400 font-semibold">
                        Tier: {tier.id}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(tier.isPopular)}
                            onChange={(e) =>
                              handleLicenseTierChange(idx, {
                                isPopular: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 text-amber-500"
                          />
                          <span>Marcar como Recomendada</span>
                        </label>
                        {currentStoreDraft.licenseTiers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLicenseTier(idx)}
                            aria-label={`Eliminar licencia ${tier.name}`}
                            title="Eliminar licencia"
                            className="rounded p-1 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-zinc-400">
                          Nombre de la Licencia
                        </label>
                        <input
                          type="text"
                          value={tier.name}
                          onChange={(e) =>
                            handleLicenseTierChange(idx, {
                              name: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400">
                          Precio Base ({currentStoreDraft.currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.defaultPrice}
                          onChange={(e) =>
                            handleLicenseTierChange(idx, {
                              defaultPrice: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-mono text-white outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs text-zinc-400">
                          Formato de Archivos
                        </label>
                        <input
                          type="text"
                          value={tier.format}
                          onChange={(e) =>
                            handleLicenseTierChange(idx, {
                              format: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400">
                          Límite de Streams / Alcance
                        </label>
                        <input
                          type="text"
                          value={tier.streamLimit}
                          onChange={(e) =>
                            handleLicenseTierChange(idx, {
                              streamLimit: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400">
                        Beneficios incluidos (uno por línea)
                      </label>
                      <textarea
                        rows={4}
                        value={tier.features.join('\n')}
                        onChange={(e) =>
                          handleLicenseTierChange(idx, {
                            features: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <TurnstileField
                  action="admin_licenses_save"
                  onTokenChange={setLicensesToken}
                  resetKey={licensesResetKey}
                />
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}
