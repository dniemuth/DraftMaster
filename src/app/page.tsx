
'use client';

import * as React from 'react';
import { DraftRoom } from '@/components/draft/draft-room';
import { DraftProvider, useDraft } from '@/hooks/use-draft';
import { PreDraftSetup } from '@/components/draft/pre-draft-setup';

function DraftManager() {
  const { isDraftStarted } = useDraft();
  
  if (!isDraftStarted) {
    return <PreDraftSetup />;
  }
  
  return <DraftRoom />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <DraftProvider>
        <DraftManager />
      </DraftProvider>
    </main>
  );
}
