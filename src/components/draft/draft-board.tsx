
'use client';

import * as React from 'react';
import { useDraft } from '@/hooks/use-draft';
import type { Player, Position, DraftPick } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { PositionIcon } from './icons';
import { ListChecks, History, Edit, Trash2, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const POSITIONS: Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DEF', 'LB', 'DL', 'DB'];

function EditPickDialog({ pickNumber, currentPickId, onUpdate }: { pickNumber: number, currentPickId: number, onUpdate: (newPlayerId: number) => void }) {
  const { availablePlayers, findPickByNum } = useDraft();
  const pickToEdit = findPickByNum(pickNumber);
  const allPlayers = React.useMemo(() => [pickToEdit?.player, ...availablePlayers].filter(Boolean) as Player[], [availablePlayers, pickToEdit]);
  const [selectedPlayerId, setSelectedPlayerId] = React.useState<string | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const handleUpdate = () => {
    if (selectedPlayerId) {
      onUpdate(Number(selectedPlayerId));
      setIsOpen(false);
    }
  };

  React.useEffect(() => {
    if(isOpen) {
      setSelectedPlayerId(currentPickId.toString());
    }
  }, [isOpen, currentPickId])

  if (!pickToEdit) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <Edit className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Pick {pickToEdit.round}.{pickToEdit.roundPick}</DialogTitle>
          <DialogDescription>Change the player for this draft pick.</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Select onValueChange={setSelectedPlayerId} defaultValue={currentPickId.toString()}>
            <SelectTrigger>
              <SelectValue placeholder="Select a player..." />
            </SelectTrigger>
            <SelectContent>
              {allPlayers.map((player) => (
                <SelectItem key={player.id} value={player.id.toString()}>
                  {player.rank}. {player.name} ({player.position})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleUpdate} disabled={!selectedPlayerId || selectedPlayerId === currentPickId.toString()}>
            Update Pick
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeletePickDialog({ pick, onConfirm }: { pick: DraftPick, onConfirm: () => void }) {
    if (!pick.player) return null;
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure you want to delete this pick?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will remove <strong>{pick.player.name}</strong> from the draft history and make them available again. This action only undoes the most recent pick.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm} className="bg-destructive hover:bg-destructive/90">
                        Delete Pick
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export function DraftBoard() {
  const { availablePlayers, draftHistory, draftPlayer, findTeamById, editPick, deletePick, currentPick } = useDraft();
  const [positionFilter, setPositionFilter] = React.useState<Position | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');
  const { toast } = useToast();

  const handleDraftPlayer = (playerId: number) => {
    const player = availablePlayers.find(p => p.id === playerId);
    if (player && currentPick) {
      const team = findTeamById(currentPick.teamId);
      draftPlayer(playerId);
      toast({
        title: 'Player Drafted!',
        description: `${player.name} has been drafted by ${team?.name}.`,
      });
    }
  };
  
  const handleEditPick = (pickNumber: number, newPlayerId: number) => {
    const originalPick = draftHistory.find(p => p.pickNumber === pickNumber);
    editPick(pickNumber, newPlayerId);
    toast({
        title: "Pick Edited",
        description: `Pick ${originalPick?.round}.${originalPick?.roundPick} has been updated.`
    })
  }

  const handleDeletePick = () => {
    const lastPick = draftHistory[draftHistory.length - 1];
    if (lastPick && lastPick.player) {
        deletePick();
        toast({
            title: "Pick Deleted",
            description: `${lastPick.player.name} is now available again.`,
            variant: "destructive"
        });
    }
  };

  const filteredPlayers = React.useMemo(() => {
    let players = availablePlayers;
    if (searchQuery) {
        players = players.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (positionFilter === 'ALL') {
      return players;
    }
    return players.filter(p => p.position === positionFilter);
  }, [availablePlayers, positionFilter, searchQuery]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Draft Board</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="available">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="available"><ListChecks className="mr-2"/>Available Players</TabsTrigger>
            <TabsTrigger value="history"><History className="mr-2"/>Draft History</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="mt-4">
            <div className="flex flex-col gap-4 mb-4">
               <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                      placeholder="Search players..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                  />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <Button
                  variant={positionFilter === 'ALL' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPositionFilter('ALL')}
                  className="shrink-0"
                >
                  All
                </Button>
                {POSITIONS.map(pos => (
                  <Button
                    key={pos}
                    variant={positionFilter === pos ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPositionFilter(pos)}
                    className="shrink-0"
                  >
                    {pos}
                  </Button>
                ))}
              </div>
            </div>
            <div className="max-h-[calc(100vh-280px)] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card">
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Bye</TableHead>
                    <TableHead>ADP</TableHead>
                    <TableHead>Consensus Proj</TableHead>
                    <TableHead>Injury Risk</TableHead>
                    <TableHead>3D Value</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlayers.map(player => (
                    <TableRow key={player.id}>
                      <TableCell className="font-medium">{player.rank}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <PositionIcon position={player.position} className="text-accent size-5"/>
                          <div>
                            <div className="font-semibold">{player.name}</div>
                            <div className="text-xs text-muted-foreground">{player.position} - {player.team}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{player.bye}</TableCell>
                      <TableCell>{player.adp.toFixed(2)}</TableCell>
                      <TableCell>{player.consensusProj.toFixed(1)}</TableCell>
                      <TableCell>{player.injuryRisk}</TableCell>
                      <TableCell>{player.threeDValue.toFixed(1)}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => handleDraftPlayer(player.id)}>Draft</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <div className="max-h-[calc(100vh-220px)] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card">
                  <TableRow>
                    <TableHead>Pick</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {draftHistory.map((pick, index) => {
                    const team = findTeamById(pick.teamId);
                    const isLastPick = index === draftHistory.length - 1;
                    return (
                      <TableRow key={pick.pickNumber}>
                        <TableCell className="font-mono text-muted-foreground">
                          {pick.round}.{pick.roundPick.toString().padStart(2, '0')}
                        </TableCell>
                        <TableCell>
                          {pick.player && (
                            <div className="flex items-center gap-2">
                              <PositionIcon position={pick.player.position} className="text-accent size-5"/>
                              <div>
                                <div className="font-semibold">{pick.player.name}</div>
                                <div className="text-xs text-muted-foreground">{pick.player.position} - {pick.player.team}</div>
                              </div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{team?.name}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {pick.player && (
                                <EditPickDialog 
                                    pickNumber={pick.pickNumber}
                                    currentPickId={pick.player.id} 
                                    onUpdate={(newPlayerId) => handleEditPick(pick.pickNumber, newPlayerId)} 
                                />
                            )}
                            {pick.player && isLastPick && (
                                <DeletePickDialog pick={pick} onConfirm={handleDeletePick} />
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
