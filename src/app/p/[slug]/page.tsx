import React, { Suspense } from 'react';
import { CustomBuilderPageClient } from './CustomBuilderPageClient';

export default function CustomBuilderPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--hw-bezel)] border-t-[var(--hw-accent)]" />
        </main>
      }
    >
      <CustomBuilderPageClient />
    </Suspense>
  );
}
