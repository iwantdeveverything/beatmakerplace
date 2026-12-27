'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Heart,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Music,
  Share2,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../../modules/auth/context/AuthContext';
import { useCustomerProfile } from '../../modules/customers/context/CustomerProfileContext';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import {
  AVAILABLE_GENRES,
  AVAILABLE_MOODS,
  CUSTOMER_ROLES,
  CustomerProfile,
  CustomerRole,
  CustomerSocialLinks,
  normalizeSocialUrl,
  toggleStringSelection,
} from '../../modules/customers/domain/customer-profile.entity';
import { Beat } from '../../modules/beats/domain/beat.entity';
import { getBeatRepository } from '../../modules/beats/infrastructure/beat-repository.factory';
import { BeatCatalogUseCases } from '../../modules/beats/application/beats.use-cases';
import { INITIAL_BEATS } from '../../modules/beats/infrastructure/mock-beats.data';
import { isSupabaseConfigured } from '../../lib/supabase';
import { BeatCard } from '../../components/BeatCard';
import { usePlayer } from '../../modules/player/context/PlayerContext';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../modules/security/components/TurnstileField';

type AuthMode = 'register' | 'login';

export default function CustomerProfilePage() {
  const {
    user,
    loading: authLoading,
    error: authError,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    clearError,
  } = useAuth();
  const {
    profile,
    communityProfiles,
    favoriteBeatIds,
    updateProfile,
  } = useCustomerProfile();
  const { settings } = useStoreSettings();
  const { openLicenseModal } = usePlayer();

  // Auth form states
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authTurnstileToken, setAuthTurnstileToken] = useState('');
  const [authTurnstileResetKey, setAuthTurnstileResetKey] = useState(0);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Profile form Turnstile state
  const [profileTurnstileToken, setProfileTurnstileToken] = useState('');
  const [profileTurnstileResetKey, setProfileTurnstileResetKey] = useState(0);
  const [savingProfile, setSavingProfile] = useState(false);

  // Catalog beats for Favorites & Recommendations
  const [beats, setBeats] = useState<Beat[]>(
    isSupabaseConfigured ? [] : INITIAL_BEATS
  );

  // Profile editor draft states
  const [draft, setDraft] = useState<Partial<CustomerProfile> | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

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

  const activeProfile: CustomerProfile | null = useMemo(() => {
    if (!profile) return null;
    if (!draft) return profile;
    return {
      ...profile,
      ...draft,
      socialLinks: {
        ...profile.socialLinks,
        ...(draft.socialLinks || {}),
      },
    };
  }, [profile, draft]);

  const favoriteBeats = useMemo(
    () => beats.filter((b) => favoriteBeatIds.includes(b.id)),
    [beats, favoriteBeatIds]
  );

  const recommendedBeats = useMemo(() => {
    const genres = activeProfile?.favoriteGenres || [];
    if (genres.length === 0) return beats.slice(0, 4);
    return beats.filter((b) =>
      genres.some((g) => g.toLowerCase() === b.genre.toLowerCase())
    );
  }, [beats, activeProfile]);

  const showToast = (msg: string) => {
    setSaveError(null);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingAuth || authLoading) return;
    setSaveError(null);
    setSubmittingAuth(true);
    const action = authMode === 'register' ? 'customer_register' : 'customer_login';
    try {
      await verifyTurnstileOrThrow(authTurnstileToken, action);

      if (authMode === 'register') {
        await registerWithEmail(authEmail, authPassword, authName);
        showToast('Cuenta de artista creada. Ya puedes personalizar tu perfil y tus redes.');
      } else {
        await loginWithEmail(authEmail, authPassword);
        showToast('Bienvenido de nuevo a tu perfil.');
      }
    } catch (err) {
      if (err instanceof Error && !authError) {
        setSaveError(err.message);
      }
    } finally {
      setSubmittingAuth(false);
      setAuthTurnstileResetKey((prev) => prev + 1);
    }
  };

  const handleGoogleAuth = async () => {
    if (submittingAuth || authLoading) return;
    setSubmittingAuth(true);
    try {
      await loginWithGoogle();
      showToast('¡Sesión iniciada con Google!');
    } catch {
      // surfaced via authError
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleToggleGenre = async (genre: string) => {
    if (!activeProfile) return;
    const nextGenres = toggleStringSelection(
      activeProfile.favoriteGenres,
      genre
    );
    try {
      await updateProfile({ favoriteGenres: nextGenres });
      showToast(`Gustos actualizados: ${nextGenres.join(', ') || 'Ninguno'}`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Error al actualizar géneros'
      );
    }
  };

  const handleToggleMood = async (mood: string) => {
    if (!activeProfile) return;
    const nextMoods = toggleStringSelection(activeProfile.favoriteMoods, mood);
    try {
      await updateProfile({ favoriteMoods: nextMoods });
      showToast(`Estilos actualizados: ${nextMoods.join(', ') || 'Ninguno'}`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Error al actualizar estilos'
      );
    }
  };

  const handleSaveProfileForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || savingProfile) return;
    setSaveError(null);
    setSavingProfile(true);
    try {
      await verifyTurnstileOrThrow(profileTurnstileToken, 'profile_save');

      await updateProfile({
        displayName: activeProfile.displayName,
        handle: activeProfile.handle,
        role: activeProfile.role,
        bio: activeProfile.bio,
        socialLinks: activeProfile.socialLinks,
        isPublicProfile: activeProfile.isPublicProfile,
      });
      setDraft(null);
      showToast('Tu perfil y redes sociales se guardaron correctamente.');
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Error al guardar tu perfil'
      );
    } finally {
      setSavingProfile(false);
      setProfileTurnstileResetKey((prev) => prev + 1);
    }
  };

  const handleShareProfile = async () => {
    if (!activeProfile) return;
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/perfil?artist=${encodeURIComponent(
            activeProfile.handle
          )}`
        : 'http://localhost:3000/perfil';

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast(`Link de perfil copiado: ${shareUrl}`);
      } else {
        showToast(`Comparte tu perfil: ${shareUrl}`);
      }
    } catch {
      showToast(`Comparte tu perfil: ${shareUrl}`);
    }
  };

  const updateSocialDraft = (
    key: keyof CustomerSocialLinks,
    value: string
  ) => {
    if (!activeProfile) return;
    setDraft({
      ...(draft || {}),
      socialLinks: {
        ...activeProfile.socialLinks,
        [key]: value,
      },
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16 pb-36">
      {/* Feedback Notifications */}
      {toastMessage && (
        <div className="hw-screen flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-teal-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-950/75 px-4 py-3 text-xs font-bold text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* SECTION 1: UNREGISTERED / LOGIN OR ARTIST PROFILE DASHBOARD */}
      {!user || !activeProfile ? (
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Left Pitch & Benefits */}
          <div className="lg:col-span-7 space-y-6">
            <span className="hw-screen inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Comunidad Oficial · {settings.brandName}</span>
            </span>

            <h1 className="text-3xl font-black tracking-tight text-[var(--hw-ink)] sm:text-5xl">
              Crea tu Perfil de Artista, guarda tus Beats Favoritos y comparte tus Redes
            </h1>

            <p className="text-sm sm:text-base text-[var(--hw-ink-muted)] leading-relaxed">
              Regístrate gratis en segundos para armar tu lista de instrumentales favoritas, elegir tus géneros musicales preferidos y publicar tu tarjeta de artista con enlaces a tu Spotify, Instagram, YouTube y TikTok.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
              <div className="hw-rack hw-rack-interactive rounded-2xl p-5 space-y-2">
                <Music className="h-5 w-5 text-[var(--hw-accent)]" />
                <h2 className="text-sm font-extrabold text-[var(--hw-ink)]">
                  Elige tus Gustos
                </h2>
                <p className="text-xs text-[var(--hw-ink-muted)]">
                  Selecciona tus géneros y vibes favoritas (Trap, Drill, Boom Bap, R&B, Reggaeton) para filtrar el catálogo a tu medida.
                </p>
              </div>

              <div className="hw-rack hw-rack-interactive rounded-2xl p-5 space-y-2">
                <Heart className="h-5 w-5 text-rose-400" />
                <h2 className="text-sm font-extrabold text-[var(--hw-ink)]">
                  Marca tus Favoritos
                </h2>
                <p className="text-xs text-[var(--hw-ink-muted)]">
                  Guarda con un corazón todos los beats que te inspiren para escucharlos en tu sesión de grabación y licenciarlos cuando quieras.
                </p>
              </div>

              <div className="hw-rack hw-rack-interactive rounded-2xl p-5 space-y-2">
                <Share2 className="h-5 w-5 text-teal-400" />
                <h2 className="text-sm font-extrabold text-[var(--hw-ink)]">
                  Comparte tus Redes
                </h2>
                <p className="text-xs text-[var(--hw-ink-muted)]">
                  Muestra tu Instagram, Spotify, YouTube y TikTok en la comunidad de {settings.brandName} para conectar con productores y otros artistas.
                </p>
              </div>
            </div>

            {/* Guest Favorites Preview if they already hearted beats */}
            {favoriteBeats.length > 0 && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/10 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-rose-400 fill-current" />
                    <h3 className="text-sm font-bold text-white">
                      Beats que ya marcaste como favoritos ({favoriteBeats.length})
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-400">
                    Regístrate para guardarlos en tu cuenta permanente
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {favoriteBeats.map((beat) => (
                    <BeatCard
                      key={beat.id}
                      beat={beat}
                      playlist={favoriteBeats}
                      whatsAppPhone={settings.whatsAppPhone}
                      currencySymbol={settings.currencySymbol}
                      brandName={settings.brandName}
                      onSelectLicense={openLicenseModal}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Auth Card: Register / Login */}
          <div className="hw-rack lg:col-span-5 overflow-hidden rounded-3xl">
            <div className="hw-trim h-1.5 w-full" aria-hidden="true" />
            <div className="p-7">
            {/* Mode Switcher */}
            <div className="hw-well grid grid-cols-2 gap-2 rounded-xl p-1.5 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  clearError();
                }}
                className={`hw-key flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold ${
                  authMode === 'register'
                    ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Crear Cuenta</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  clearError();
                }}
                className={`hw-key flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold ${
                  authMode === 'login'
                    ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Iniciar Sesión</span>
              </button>
            </div>

            {authError && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/40 p-3.5 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Nombre Artístico o Alias *
                  </label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Ej: Nova Killa"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Correo Electrónico *
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="artista@estudio.com"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Contraseña (mín. 6 caracteres) *
                </label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <TurnstileField
                action={authMode === 'register' ? 'customer_register' : 'customer_login'}
                onTokenChange={setAuthTurnstileToken}
                resetKey={authTurnstileResetKey}
              />

              <button
                type="submit"
                disabled={submittingAuth || authLoading}
                className="hw-key-accent w-full rounded-xl py-3 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
              >
                {authMode === 'register'
                  ? 'Registrarme y Crear mi Perfil'
                  : 'Ingresar a mi Perfil'}
              </button>
            </form>

            <div className="relative my-5 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--hw-bezel)]" />
              </div>
              <span className="relative bg-[#151c29] px-3 text-[11px] uppercase text-[var(--hw-ink-muted)]">
                o continuar rápido con
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={submittingAuth || authLoading}
              className="hw-key flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-[var(--hw-ink)]"
            >
              <span>Continuar con Google</span>
            </button>
            </div>
          </div>
        </section>
      ) : (
        /* AUTHENTICATED CUSTOMER PROFILE DASHBOARD */
        <div className="space-y-12">
          {/* Profile Header & Shareable Social Card */}
          <section className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-2xl font-black text-zinc-950 shadow-lg shadow-amber-500/20">
                  {activeProfile.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-white">
                      {activeProfile.displayName}
                    </h1>
                    <span className="font-mono text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
                      {activeProfile.handle}
                    </span>
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                      {CUSTOMER_ROLES.find((r) => r.id === activeProfile.role)
                        ?.label || 'Artista'}
                    </span>
                  </div>
                  <p className="max-w-2xl text-xs sm:text-sm text-zinc-400">
                    {activeProfile.bio}
                  </p>

                  {/* Active Social Links Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {Object.entries(activeProfile.socialLinks).map(
                      ([platform, val]) => {
                        if (!val) return null;
                        const url = normalizeSocialUrl(
                          platform as keyof CustomerSocialLinks,
                          val
                        );
                        if (!url) return null;
                        return (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
                          >
                            <Globe className="h-3 w-3 text-amber-400" />
                            <span className="capitalize">{platform}:</span>
                            <span className="font-mono text-zinc-400">
                              {val}
                            </span>
                            <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                          </a>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShareProfile}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Compartir mi Perfil</span>
                </button>

                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-red-500/40 hover:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </section>

          {/* Two Columns: Musical Tastes + Social & Profile Editor */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Musical Tastes (Genres & Moods) */}
            <div className="lg:col-span-5 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-7 space-y-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                  Preferencias Musicales
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Elige tus Gustos y Sonidos
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Selecciona los géneros y climas que buscas para tus canciones. Se guardan al instante y personalizan tus recomendaciones.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Géneros Favoritos ({activeProfile.favoriteGenres.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_GENRES.map((genre) => {
                    const selected =
                      activeProfile.favoriteGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => handleToggleGenre(genre)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          selected
                            ? 'border-amber-500 bg-amber-500 text-zinc-950 shadow-sm'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        {selected ? `✓ ${genre}` : genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-zinc-800/80">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Vibes / Estilos de Producción ({activeProfile.favoriteMoods.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_MOODS.map((mood) => {
                    const selected = activeProfile.favoriteMoods.includes(mood);
                    return (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => handleToggleMood(mood)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                          selected
                            ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        {selected ? `★ ${mood}` : mood}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Social Networks & Bio Form */}
            <form
              onSubmit={handleSaveProfileForm}
              className="lg:col-span-7 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-7 space-y-5"
            >
              <div className="border-b border-zinc-800 pb-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                  Identidad & Redes Sociales
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Comparte tus Redes y tu Proyecto Musical
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Completa tus redes para que el productor y otros artistas puedan escuchar tus temas y conectar contigo.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Nombre Artístico *
                  </label>
                  <input
                    type="text"
                    required
                    value={activeProfile.displayName}
                    onChange={(e) =>
                      setDraft({
                        ...(draft || {}),
                        displayName: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Usuario / Handle
                  </label>
                  <input
                    type="text"
                    value={activeProfile.handle}
                    onChange={(e) =>
                      setDraft({
                        ...(draft || {}),
                        handle: e.target.value,
                      })
                    }
                    placeholder="@tu_nombre"
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-amber-400 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Rol en la Industria
                  </label>
                  <select
                    value={activeProfile.role}
                    onChange={(e) =>
                      setDraft({
                        ...(draft || {}),
                        role: e.target.value as CustomerRole,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  >
                    {CUSTOMER_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Biografía / Qué estás buscando producir
                </label>
                <textarea
                  rows={2}
                  value={activeProfile.bio}
                  onChange={(e) =>
                    setDraft({ ...(draft || {}), bio: e.target.value })
                  }
                  placeholder="Cuenta qué estilo haces, en qué ciudad estás y qué tipo de beats buscas..."
                  className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                />
              </div>

              {/* Social Links Inputs */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400">
                    Instagram (@usuario o link)
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.instagram || ''}
                    onChange={(e) =>
                      updateSocialDraft('instagram', e.target.value)
                    }
                    placeholder="@tu.instagram"
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Spotify (Link de artista o perfil)
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.spotify || ''}
                    onChange={(e) =>
                      updateSocialDraft('spotify', e.target.value)
                    }
                    placeholder="https://open.spotify.com/artist/..."
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    YouTube (@canal o URL)
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.youtube || ''}
                    onChange={(e) =>
                      updateSocialDraft('youtube', e.target.value)
                    }
                    placeholder="@tucanal"
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    TikTok (@usuario)
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.tiktok || ''}
                    onChange={(e) =>
                      updateSocialDraft('tiktok', e.target.value)
                    }
                    placeholder="@tutiktok"
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    SoundCloud
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.soundcloud || ''}
                    onChange={(e) =>
                      updateSocialDraft('soundcloud', e.target.value)
                    }
                    placeholder="soundcloud.com/tu-perfil"
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Sitio Web / Linktree / EPK
                  </label>
                  <input
                    type="text"
                    value={activeProfile.socialLinks.website || ''}
                    onChange={(e) =>
                      updateSocialDraft('website', e.target.value)
                    }
                    placeholder="https://linktr.ee/tuartista"
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <TurnstileField
                action="profile_save"
                onTokenChange={setProfileTurnstileToken}
                resetKey={profileTurnstileResetKey}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-800">
                <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeProfile.isPublicProfile}
                    onChange={(e) =>
                      setDraft({
                        ...(draft || {}),
                        isPublicProfile: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-amber-500"
                  />
                  <span>
                    Mostrar mi perfil y redes en la Comunidad de Artistas
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="hw-key-accent rounded-xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
                >
                  {savingProfile ? 'Guardando...' : 'Guardar Perfil y Redes'}
                </button>
              </div>
            </form>
          </section>

          {/* Favorite Beats Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500 fill-current" />
                <h2 className="text-xl font-bold text-white">
                  Mis Beats Favoritos ({favoriteBeats.length})
                </h2>
              </div>
              <Link
                href="/"
                className="text-xs font-semibold text-amber-400 hover:text-amber-300"
              >
                Explorar catálogo completo →
              </Link>
            </div>

            {favoriteBeats.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {favoriteBeats.map((beat) => (
                  <BeatCard
                    key={beat.id}
                    beat={beat}
                    playlist={favoriteBeats}
                    whatsAppPhone={settings.whatsAppPhone}
                    currencySymbol={settings.currencySymbol}
                    brandName={settings.brandName}
                    onSelectLicense={openLicenseModal}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center space-y-3">
                <Heart className="mx-auto h-8 w-8 text-zinc-600" />
                <p className="text-sm font-semibold text-zinc-300">
                  Todavía no marcaste beats como favoritos
                </p>
                <p className="text-xs text-zinc-500">
                  Toca el ícono del corazón (♥) en cualquier beat de las recomendaciones de abajo o en el catálogo principal.
                </p>
              </div>
            )}
          </section>

          {/* Personalized Recommendations Based on Chosen Tastes */}
          <section className="space-y-6">
            <div className="border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <h2 className="text-xl font-bold text-white">
                  Beats Recomendados según tus Gustos (
                  {activeProfile.favoriteGenres.join(', ') || 'Todos'})
                </h2>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Selección automática del catálogo que coincide con los géneros que elegiste en tu perfil:
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendedBeats.map((beat) => (
                <BeatCard
                  key={beat.id}
                  beat={beat}
                  playlist={recommendedBeats}
                  whatsAppPhone={settings.whatsAppPhone}
                  currencySymbol={settings.currencySymbol}
                  brandName={settings.brandName}
                  onSelectLicense={openLicenseModal}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: PUBLIC ARTIST & CUSTOMER COMMUNITY DIRECTORY */}
      <section className="border-t border-[var(--hw-bezel)] pt-14 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
              <Users className="h-4 w-4" />
              <span>Networking Musical & Redes Sociales</span>
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
              Comunidad de Artistas y Clientes en {settings.brandName}
            </h2>
            <p className="text-xs text-[var(--hw-ink-muted)]">
              Conoce qué géneros escuchan otros artistas de la plataforma y visita sus redes sociales oficiales.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {communityProfiles.map((member) => (
            <div
              key={member.uid}
              className="hw-rack hw-rack-interactive flex flex-col justify-between rounded-2xl p-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="hw-key-accent flex h-10 w-10 items-center justify-center rounded-xl font-black">
                      {member.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
                          {member.displayName}
                        </h3>
                        <UserCheck className="h-3.5 w-3.5 text-teal-400" />
                      </div>
                      <span className="font-mono text-[11px] text-[var(--hw-ink-muted)]">
                        {member.handle} ·{' '}
                        {CUSTOMER_ROLES.find((r) => r.id === member.role)
                          ?.label || 'Artista'}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-mono text-rose-300">
                    <Heart className="h-3 w-3 fill-current" />
                    {member.favoriteBeatIds.length}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                  {member.bio}
                </p>

                {/* Member Tastes */}
                <div className="flex flex-wrap gap-1.5">
                  {member.favoriteGenres.map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300"
                    >
                      {g}
                    </span>
                  ))}
                  {member.favoriteMoods.map((m) => (
                    <span
                      key={m}
                      className="rounded-md border border-white/10 bg-[#0b1019] px-2 py-0.5 text-[10px] text-[var(--hw-ink-muted)]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              {/* Member Social Links */}
              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--hw-bezel)] pt-3">
                {Object.entries(member.socialLinks).map(([platform, val]) => {
                  if (!val) return null;
                  const url = normalizeSocialUrl(
                    platform as keyof CustomerSocialLinks,
                    val
                  );
                  if (!url) return null;
                  return (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hw-key inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[var(--hw-ink)] hover:text-[var(--hw-accent)]"
                    >
                      <span className="capitalize">{platform}</span>
                      <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
