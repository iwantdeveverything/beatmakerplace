'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import type { Beat } from '../../beats/domain/beat.entity';
import { getBeatRepository } from '../../beats/infrastructure/beat-repository.factory';
import {
  BeatCatalogUseCases,
  type UpsertBeatCommand,
} from '../../beats/application/beats.use-cases';
import { fetchYouTubeMetadata } from '../../beats/infrastructure/youtube-importer.service';
import { isSupabaseConfigured } from '../../../lib/supabase';
import { useAuth } from '../../auth/context/AuthContext';
import { usePlayer } from '../../player/context/PlayerContext';
import { useStoreSettings } from '../../settings/context/StoreSettingsContext';
import type {
  LicenseTierTemplate,
  StoreSettings,
} from '../../settings/domain/store-settings.entity';
import {
  areStoreSettingsEqual,
  type AdminSectionId,
} from '../domain/admin-catalog.helpers';
import { AdminShell, type AdminToast } from './AdminShell';
import { AdminButton } from './ui/AdminPrimitives';
import { AdminSecurityConfirmModal } from './AdminSecurityConfirmModal';
import { AdminDeleteConfirmModal } from './AdminDeleteConfirmModal';
import { OverviewSection } from './sections/OverviewSection';
import { CatalogSection } from './sections/CatalogSection';
import { BeatEditorDrawer } from './sections/BeatEditorDrawer';
import { LicensesSection } from './sections/LicensesSection';
import { StoreBrandSection } from './sections/StoreBrandSection';
import { AnalyticsPrivacySection } from './sections/AnalyticsPrivacySection';

type SecurityRequest =
  | {
      kind: 'youtube_import';
      url: string;
      onLoaded: (meta: {
        videoId: string;
        url: string;
        title: string;
        thumbnailUrl: string;
        suggestedBpm?: number;
        suggestedKey?: string;
      }) => void;
    }
  | {
      kind: 'beat_save';
      command: UpsertBeatCommand;
      isEditing: boolean;
    }
  | {
      kind: 'licenses_save';
      snapshot: StoreSettings;
    }
  | {
      kind: 'branding_save';
      snapshot: StoreSettings;
    };

type DeleteRequest =
  | { kind: 'beat'; beat: Beat }
  | { kind: 'license'; tier: LicenseTierTemplate; index: number };

interface BeatDrawerState {
  open: boolean;
  mode: 'create' | 'edit' | 'duplicate';
  beat: Beat | null;
}

export function AdminWorkspace() {
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useStoreSettings();
  const {
    currentBeat,
    isPlaying,
    playBeat,
    togglePlay,
    openLicenseModal,
  } = usePlayer();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [beats, setBeats] = useState<Beat[]>([]);
  const [loadingBeats, setLoadingBeats] = useState<boolean>(true);
  const [storeDraft, setStoreDraft] = useState<StoreSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [deletingBusy, setDeletingBusy] = useState<boolean>(false);

  const [drawerState, setDrawerState] = useState<BeatDrawerState>({
    open: false,
    mode: 'create',
    beat: null,
  });
  const [securityRequest, setSecurityRequest] = useState<SecurityRequest | null>(
    null
  );
  const [deleteRequest, setDeleteRequest] = useState<DeleteRequest | null>(null);
  const [toast, setToast] = useState<AdminToast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const catalogUseCases = useMemo(
    () => new BeatCatalogUseCases(getBeatRepository()),
    []
  );

  const currentDraft = storeDraft ?? settings;
  const hasUnsavedChanges = useMemo(
    () => storeDraft !== null && !areStoreSettingsEqual(storeDraft, settings),
    [storeDraft, settings]
  );

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const refreshBeats = useCallback(async () => {
    try {
      const loaded = await catalogUseCases.listBeats();
      setBeats(loaded);
    } catch (err) {
      console.error('Error loading beats:', err);
      showToast('error', 'No se pudo cargar el catálogo de beats.');
    } finally {
      setLoadingBeats(false);
    }
  }, [catalogUseCases, showToast]);

  useEffect(() => {
    let active = true;
    catalogUseCases
      .listBeats()
      .then((loaded) => {
        if (active) {
          setBeats(loaded);
          setLoadingBeats(false);
        }
      })
      .catch((err) => {
        console.error('Error loading beats:', err);
        if (active) {
          setLoadingBeats(false);
          showToast('error', 'No se pudo cargar el catálogo de beats.');
        }
      });

    return () => {
      active = false;
    };
  }, [catalogUseCases, showToast]);

  const handlePlayToggle = useCallback(
    (beat: Beat) => {
      if (currentBeat?.id === beat.id) {
        togglePlay();
      } else {
        playBeat(beat, beats);
      }
    },
    [currentBeat?.id, togglePlay, playBeat, beats]
  );

  const handleOpenCreateBeat = useCallback(() => {
    setDrawerState({ open: true, mode: 'create', beat: null });
  }, []);

  const handleOpenEditBeat = useCallback((beat: Beat) => {
    setDrawerState({ open: true, mode: 'edit', beat });
  }, []);

  const handleOpenDuplicateBeat = useCallback((beat: Beat) => {
    setDrawerState({ open: true, mode: 'duplicate', beat });
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerState((prev) => ({ ...prev, open: false }));
  }, []);

  const handleDiscardSettings = useCallback(() => {
    setStoreDraft(null);
    showToast('success', 'Cambios descartados.');
  }, [showToast]);

  const handleSecurityVerified = useCallback(async () => {
    if (!securityRequest) return;

    if (securityRequest.kind === 'youtube_import') {
      const meta = await fetchYouTubeMetadata(securityRequest.url);
      if (!meta) {
        throw new Error('No se pudo reconocer un enlace válido de YouTube.');
      }
      securityRequest.onLoaded(meta);
      setSecurityRequest(null);
      showToast('success', 'Datos importados desde YouTube.');
      return;
    }

    if (securityRequest.kind === 'beat_save') {
      await catalogUseCases.upsertBeat(securityRequest.command);
      await refreshBeats();
      const wasEditing = securityRequest.isEditing;
      setSecurityRequest(null);
      setDrawerState((prev) => ({ ...prev, open: false }));
      showToast(
        'success',
        wasEditing
          ? 'Cambios guardados en el instrumental.'
          : 'Instrumental publicado en tu catálogo.'
      );
      return;
    }

    if (securityRequest.kind === 'licenses_save') {
      setSavingSettings(true);
      try {
        await updateSettings(securityRequest.snapshot);
        setStoreDraft(null);
        setSecurityRequest(null);
        showToast('success', 'Planes de licencia actualizados.');
      } finally {
        setSavingSettings(false);
      }
      return;
    }

    if (securityRequest.kind === 'branding_save') {
      setSavingSettings(true);
      try {
        await updateSettings(securityRequest.snapshot);
        setStoreDraft(null);
        setSecurityRequest(null);
        showToast('success', 'Configuración de la tienda guardada.');
      } finally {
        setSavingSettings(false);
      }
    }
  }, [securityRequest, catalogUseCases, refreshBeats, updateSettings, showToast]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteRequest || deletingBusy) return;

    if (deleteRequest.kind === 'beat') {
      setDeletingBusy(true);
      try {
        await catalogUseCases.deleteBeat(deleteRequest.beat.id);
        await refreshBeats();
        if (drawerState.open && drawerState.beat?.id === deleteRequest.beat.id) {
          setDrawerState((prev) => ({ ...prev, open: false }));
        }
        setDeleteRequest(null);
        showToast('success', 'Instrumental eliminado del catálogo.');
      } catch (err) {
        console.error(err);
        showToast('error', 'No se pudo eliminar el instrumental.');
      } finally {
        setDeletingBusy(false);
      }
      return;
    }

    if (deleteRequest.kind === 'license') {
      if (currentDraft.licenseTiers.length <= 1) {
        setDeleteRequest(null);
        showToast(
          'error',
          'Debe existir al menos un nivel de licencia configurado.'
        );
        return;
      }
      const nextTiers = currentDraft.licenseTiers.filter(
        (_, idx) => idx !== deleteRequest.index
      );
      setStoreDraft({ ...currentDraft, licenseTiers: nextTiers });
      setDeleteRequest(null);
      showToast(
        'success',
        'Licencia quitada del borrador. Guarda para aplicar los cambios.'
      );
    }
  }, [
    deleteRequest,
    deletingBusy,
    catalogUseCases,
    refreshBeats,
    drawerState.open,
    drawerState.beat,
    currentDraft,
    showToast,
  ]);

  const securityModalCopy = useMemo(() => {
    if (!securityRequest) {
      return {
        action: 'admin_beat_save' as const,
        title: '',
        description: '',
        confirmLabel: 'Confirmar',
      };
    }

    switch (securityRequest.kind) {
      case 'youtube_import':
        return {
          action: 'admin_youtube_import' as const,
          title: 'Detectar datos de YouTube',
          description:
            'Completa la verificación de seguridad para importar título, portada, BPM y escala.',
          confirmLabel: 'Importar datos',
        };
      case 'beat_save':
        return {
          action: 'admin_beat_save' as const,
          title: securityRequest.isEditing
            ? 'Guardar cambios del beat'
            : 'Publicar nuevo beat',
          description: `Completa la verificación de seguridad para guardar “${securityRequest.command.title}”.`,
          confirmLabel: securityRequest.isEditing
            ? 'Guardar cambios'
            : 'Publicar beat',
        };
      case 'licenses_save':
        return {
          action: 'admin_licenses_save' as const,
          title: 'Guardar planes de licencia',
          description:
            'Completa la verificación de seguridad para actualizar las licencias visibles en tu tienda.',
          confirmLabel: 'Guardar licencias',
        };
      case 'branding_save':
        return {
          action: 'admin_branding_save' as const,
          title: 'Guardar configuración de tienda',
          description:
            'Completa la verificación de seguridad para aplicar los cambios en tu tienda.',
          confirmLabel: 'Guardar cambios',
        };
    }
  }, [securityRequest]);

  const headerAction =
    activeSection === 'overview' || activeSection === 'catalog' ? (
      <AdminButton variant="primary" size="sm" onClick={handleOpenCreateBeat}>
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Nuevo beat</span>
      </AdminButton>
    ) : null;

  return (
    <div className="min-h-screen">
      <AdminShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        beatsCount={beats.length}
        licensesCount={currentDraft.licenseTiers.length}
        settings={settings}
        user={user}
        onLogout={logout}
        isCloudConnected={isSupabaseConfigured}
        hasUnsavedChanges={hasUnsavedChanges}
        hasBottomPlayer={Boolean(currentBeat)}
        headerAction={headerAction}
        toast={toast}
        onDismissToast={() => setToast(null)}
      >
        {activeSection === 'overview' ? (
          <OverviewSection
            beats={beats}
            loading={loadingBeats}
            settings={settings}
            currentBeatId={currentBeat?.id ?? null}
            isPlaying={isPlaying}
            onPlayToggle={handlePlayToggle}
            onCreateBeat={handleOpenCreateBeat}
            onEditBeat={handleOpenEditBeat}
            onNavigate={setActiveSection}
          />
        ) : null}

        {activeSection === 'catalog' ? (
          <CatalogSection
            beats={beats}
            loading={loadingBeats}
            settings={settings}
            currentBeatId={currentBeat?.id ?? null}
            isPlaying={isPlaying}
            onPlayToggle={handlePlayToggle}
            onPreviewBuyerView={openLicenseModal}
            onCreateBeat={handleOpenCreateBeat}
            onEditBeat={handleOpenEditBeat}
            onDuplicateBeat={handleOpenDuplicateBeat}
            onDeleteBeat={(beat) => setDeleteRequest({ kind: 'beat', beat })}
          />
        ) : null}

        {activeSection === 'licenses' ? (
          <LicensesSection
            draft={currentDraft}
            isDirty={hasUnsavedChanges}
            saving={savingSettings}
            hasBottomPlayer={Boolean(currentBeat)}
            onChangeDraft={setStoreDraft}
            onDiscard={handleDiscardSettings}
            onRequestSave={() =>
              setSecurityRequest({
                kind: 'licenses_save',
                snapshot: currentDraft,
              })
            }
            onRequestDeleteTier={(tier, index) =>
              setDeleteRequest({ kind: 'license', tier, index })
            }
          />
        ) : null}

        {activeSection === 'store' ? (
          <StoreBrandSection
            draft={currentDraft}
            isDirty={hasUnsavedChanges}
            saving={savingSettings}
            hasBottomPlayer={Boolean(currentBeat)}
            onChangeDraft={setStoreDraft}
            onDiscard={handleDiscardSettings}
            onRequestSave={() =>
              setSecurityRequest({
                kind: 'branding_save',
                snapshot: currentDraft,
              })
            }
          />
        ) : null}

        {activeSection === 'analytics' ? (
          <AnalyticsPrivacySection
            draft={currentDraft}
            isDirty={hasUnsavedChanges}
            saving={savingSettings}
            hasBottomPlayer={Boolean(currentBeat)}
            onChangeDraft={setStoreDraft}
            onDiscard={handleDiscardSettings}
            onRequestSave={() =>
              setSecurityRequest({
                kind: 'branding_save',
                snapshot: currentDraft,
              })
            }
          />
        ) : null}
      </AdminShell>

      <BeatEditorDrawer
        open={drawerState.open}
        mode={drawerState.mode}
        initialBeat={drawerState.beat}
        settings={settings}
        isPlayingBeatId={isPlaying && currentBeat ? currentBeat.id : null}
        onPlayToggle={handlePlayToggle}
        onRequestYouTubeImport={(url, onLoaded) =>
          setSecurityRequest({ kind: 'youtube_import', url, onLoaded })
        }
        onRequestSave={(command) =>
          setSecurityRequest({
            kind: 'beat_save',
            command,
            isEditing: drawerState.mode === 'edit',
          })
        }
        onClose={handleCloseDrawer}
      />

      <AdminSecurityConfirmModal
        open={securityRequest !== null}
        action={securityModalCopy.action}
        title={securityModalCopy.title}
        description={securityModalCopy.description}
        confirmLabel={securityModalCopy.confirmLabel}
        onCancel={() => setSecurityRequest(null)}
        onVerified={handleSecurityVerified}
      />

      <AdminDeleteConfirmModal
        open={deleteRequest !== null}
        title={
          deleteRequest?.kind === 'license'
            ? 'Eliminar plan de licencia'
            : 'Eliminar instrumental'
        }
        itemLabel={
          deleteRequest?.kind === 'license'
            ? deleteRequest.tier.name
            : deleteRequest?.kind === 'beat'
              ? deleteRequest.beat.title
              : ''
        }
        description={
          deleteRequest?.kind === 'license'
            ? 'Se quitará del borrador actual. Recuerda guardar los cambios para aplicarlo en la tienda.'
            : 'El instrumental dejará de aparecer en tu catálogo y esta acción no se puede deshacer.'
        }
        confirmLabel={
          deleteRequest?.kind === 'license' ? 'Quitar plan' : 'Eliminar beat'
        }
        busy={deletingBusy}
        onCancel={() => {
          if (!deletingBusy) setDeleteRequest(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
