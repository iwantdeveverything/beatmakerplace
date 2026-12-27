'use client';

import React from 'react';
import { AdminGuard } from '../../../modules/auth/components/AdminGuard';
import { BuilderStudio } from '../../../modules/page-builder/components/studio/BuilderStudio';

export default function AdminBuilderPage() {
  return (
    <AdminGuard>
      <BuilderStudio />
    </AdminGuard>
  );
}
