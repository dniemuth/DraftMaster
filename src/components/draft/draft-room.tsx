
'use client';

import { TeamRosters } from '@/components/draft/team-rosters';
import { DraftBoard } from '@/components/draft/draft-board';
import { AISuggester } from '@/components/draft/ai-suggester';
import { DraftIdDisplay } from './draft-id-display';

export function DraftRoom() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4 p-4 min-h-screen">
      <div className="flex flex-col gap-4">
        <DraftIdDisplay />
        <AISuggester />
        <TeamRosters />
      </div>
      <div>
        <DraftBoard />
      </div>
    </div>
  );
}
