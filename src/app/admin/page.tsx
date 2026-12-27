'use client';

import React from 'react';
import { AdminGuard } from '../../modules/auth/components/AdminGuard';
import { AdminWorkspace } from '../../modules/admin/components/AdminWorkspace';

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminWorkspace />
    </AdminGuard>
  );
}
