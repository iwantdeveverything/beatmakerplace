'use client';

import React from 'react';
import { usePlayer } from '../modules/player/context/PlayerContext';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { LicenseSelectModal } from './LicenseSelectModal';

export function GlobalLicenseDrawer() {
  const { licensingBeat, closeLicenseModal } = usePlayer();
  const { settings } = useStoreSettings();

  return (
    <LicenseSelectModal
      beat={licensingBeat}
      settings={settings}
      onClose={closeLicenseModal}
    />
  );
}
