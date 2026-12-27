'use client';

import React from 'react';
import { PageBuilderRenderer } from '../../modules/page-builder/components/renderer/PageBuilderRenderer';

export default function LicenciasPage() {
  return (
    <main className="min-h-screen">
      <PageBuilderRenderer slug="licencias" />
    </main>
  );
}
