
'use client';

import { useDraft } from '@/hooks/use-draft';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { PositionIcon } from './icons';
import { Swords, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TeamRosters() {
  const { teams, userTeamId, currentPick } = useDraft();

  if (teams.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Swords className="text-primary" />
                Teams
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground text-center italic py-2">No teams configured yet.</p>
            </CardContent>
        </Card>
    )
  }

  const currentPickingTeamId = currentPick?.teamId;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Swords className="text-primary" />
          Teams
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue={`item-${userTeamId}`}>
          {teams.map(team => (
            <AccordionItem 
              value={`item-${team.id}`} 
              key={team.id}
              className={cn(
                team.id === currentPickingTeamId && 'bg-primary/10 rounded-md'
              )}
            >
              <AccordionTrigger>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{team.owner.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <div className="font-semibold flex items-center gap-2">
                        {team.name}
                        {team.id === userTeamId && <Star className="size-4 text-accent fill-current" />}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {team.owner}
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {team.roster.length > 0 ? (
                  <ul className="space-y-2 pl-4">
                    {team.roster.map(player => (
                      <li key={player.id} className="text-sm flex items-center gap-2">
                        <PositionIcon position={player.position} className="text-accent size-4"/>
                        <span>{player.name}</span>
                        <span className="text-muted-foreground">({player.team})</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground text-center italic py-2">No players drafted yet.</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
