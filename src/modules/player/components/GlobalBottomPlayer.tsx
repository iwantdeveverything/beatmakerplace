'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useStoreSettings } from '../../settings/context/StoreSettingsContext';
import { generateWhatsAppLink } from '../../beats/domain/beat.entity';
import {
  DEFAULT_PLAYER_APPEARANCE,
  type PlayerAppearanceConfig,
  resolveEffectivePlayerConfig,
} from '../domain/player-appearance.entity';
import type { PlayerContextMode } from '../domain/player-visibility.helpers';
import {
  GlobalBottomPlayerView,
  type PlayerMotionPhase,
} from './GlobalBottomPlayerView';
import { ShareBeatModal } from '../../../components/ShareBeatModal';

interface GlobalBottomPlayerProps {
  whatsAppPhone?: string;
  contextMode?: Exclude<PlayerContextMode, 'editor'>;
  config?: PlayerAppearanceConfig;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function GlobalBottomPlayer({
  whatsAppPhone,
  contextMode = 'storefront',
  config,
}: GlobalBottomPlayerProps) {
  const { settings } = useStoreSettings();
  const effectivePhone = whatsAppPhone || settings.whatsAppPhone;
  const effectiveConfig = resolveEffectivePlayerConfig(
    config ?? DEFAULT_PLAYER_APPEARANCE,
    contextMode
  );

  const {
    currentBeat,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    isLooping,
    isPlayerMinimized,
    togglePlay,
    toggleLoop,
    seekTo,
    setVolume,
    toggleMute,
    playNext,
    playPrevious,
    setPlayerMinimized,
    closePlayer,
    openLicenseModal,
  } = usePlayer();

  const [motionPhase, setMotionPhase] = useState<PlayerMotionPhase>('enter');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const scheduleEnterSettle = useCallback(() => {
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
    }
    if (
      effectiveConfig.enterAnimation === 'none' ||
      prefersReducedMotion()
    ) {
      return;
    }
    setMotionPhase('enter');
    enterTimerRef.current = setTimeout(() => {
      setMotionPhase('idle');
      enterTimerRef.current = null;
    }, effectiveConfig.animationDurationMs + 40);
  }, [effectiveConfig.enterAnimation, effectiveConfig.animationDurationMs]);

  const runWithExitAnimation = useCallback(
    (onDone: () => void) => {
      clearTimers();
      if (
        effectiveConfig.exitAnimation === 'none' ||
        prefersReducedMotion()
      ) {
        onDone();
        return;
      }
      setMotionPhase('exit');
      exitTimerRef.current = setTimeout(() => {
        exitTimerRef.current = null;
        onDone();
        scheduleEnterSettle();
      }, effectiveConfig.animationDurationMs);
    },
    [
      clearTimers,
      effectiveConfig.exitAnimation,
      effectiveConfig.animationDurationMs,
      scheduleEnterSettle,
    ]
  );

  const handleMinimize = useCallback(() => {
    runWithExitAnimation(() => setPlayerMinimized(true));
  }, [runWithExitAnimation, setPlayerMinimized]);

  const handleExpand = useCallback(() => {
    runWithExitAnimation(() => setPlayerMinimized(false));
  }, [runWithExitAnimation, setPlayerMinimized]);

  const handleClose = useCallback(() => {
    runWithExitAnimation(() => closePlayer());
  }, [runWithExitAnimation, closePlayer]);

  if (!currentBeat) return null;

  const whatsAppLink = generateWhatsAppLink(
    effectivePhone,
    currentBeat,
    'Standard',
    {
      price: currentBeat.priceStandard,
      currencySymbol: settings.currencySymbol,
      brandName: settings.brandName,
    }
  );

  return (
    <>
      <GlobalBottomPlayerView
        beat={currentBeat}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        isLooping={isLooping}
        isMinimized={isPlayerMinimized}
        config={effectiveConfig}
        currencySymbol={settings.currencySymbol}
        whatsAppLink={whatsAppLink}
        contextMode={contextMode}
        motionPhase={motionPhase}
        onTogglePlay={togglePlay}
        onSeek={seekTo}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
        onToggleLoop={toggleLoop}
        onPlayNext={playNext}
        onPlayPrevious={playPrevious}
        onOpenLicense={() => openLicenseModal(currentBeat)}
        onShare={() => setIsShareOpen(true)}
        onMinimize={handleMinimize}
        onExpand={handleExpand}
        onClose={handleClose}
      />

      <ShareBeatModal
        beat={isShareOpen ? currentBeat : null}
        brandName={settings.brandName}
        currencySymbol={settings.currencySymbol}
        onClose={() => setIsShareOpen(false)}
      />
    </>
  );
}
