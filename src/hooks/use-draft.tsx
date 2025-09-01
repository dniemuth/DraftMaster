
'use client';

import * as React from 'react';
import { PLAYERS, TEAMS as DEFAULT_TEAMS } from '@/lib/data';
import type { Player, Team, DraftPick, DraftSettings, DraftState } from '@/types';
import { produce } from 'immer';
import { saveDraft, loadDraft } from '@/services/draft-service';
import { useToast } from './use-toast';
import { nanoid } from 'nanoid';

// --- DRAFT SETTINGS ---
const DRAFT_SETTINGS: DraftSettings = {
  totalRounds: 15,
  order: 'snake',
  timePerPick: 90,
};

// --- DRAFT LOGIC ---
const generatePickOrder = (teams: Team[], settings: DraftSettings): DraftPick[] => {
  const picks: DraftPick[] = [];
  const { totalRounds, order } = settings;
  const numTeams = teams.length;

  if (numTeams === 0) return [];

  for (let round = 1; round <= totalRounds; round++) {
    const roundOrder = [...teams];
    if (order === 'snake' && round % 2 === 0) {
      roundOrder.reverse();
    }
    roundOrder.forEach((team, roundPickIndex) => {
      picks.push({
        round,
        pickNumber: (round - 1) * numTeams + (roundPickIndex + 1),
        roundPick: roundPickIndex + 1,
        teamId: team.id,
      });
    });
  }
  return picks;
};

// --- CONTEXT ---
interface DraftContextValue {
  settings: DraftSettings;
  teams: Team[];
  availablePlayers: Player[];
  draftHistory: DraftPick[];
  isDraftStarted: boolean;
  userTeamId: number | null;
  pickOrder: DraftPick[];
  currentPick: DraftPick | null;
  draftId: string | null;
  draftPlayer: (playerId: number) => void;
  editPick: (pickNumber: number, newPlayerId: number) => void;
  deletePick: () => void;
  findTeamById: (teamId: number) => Team | undefined;
  findPickByNum: (pickNum: number) => DraftPick | undefined;
  addTeam: (team: Team) => void;
  removeTeam: (teamId: number) => void;
  setUserTeamId: (teamId: number) => void;
  startDraft: (existingDraftId?: string) => Promise<void>;
  setDraftId: (id: string | null) => void;
}

const DraftContext = React.createContext<DraftContextValue | null>(null);

export const useDraft = () => {
  const context = React.useContext(DraftContext);
  if (!context) {
    throw new Error('useDraft must be used within a DraftProvider');
  }
  return context;
};

// --- PROVIDER ---
export const DraftProvider = ({ children }: { children: React.ReactNode }) => {
  const { toast } = useToast();
  const [draftId, setDraftId] = React.useState<string | null>(null);
  const [availablePlayers, setAvailablePlayers] = React.useState<Player[]>(() => [...PLAYERS].sort((a, b) => a.rank - b.rank));
  const [teams, setTeams] = React.useState<Team[]>([]);
  const [userTeamId, setUserTeamId] = React.useState<number | null>(null);
  const [draftHistory, setDraftHistory] = React.useState<DraftPick[]>([]);
  const [isDraftStarted, setIsDraftStarted] = React.useState(false);

  const settings = { ...DRAFT_SETTINGS, totalRounds: teams.length > 0 ? Math.floor(150 / teams.length) : 0 };
  
  const pickOrder = React.useMemo(() => generatePickOrder(teams, settings), [teams, settings]);

  const currentPick = React.useMemo(() => {
    if (!isDraftStarted) return null;
    const currentPickNumber = draftHistory.length + 1;
    return pickOrder.find(p => p.pickNumber === currentPickNumber) || null;
  }, [draftHistory, pickOrder, isDraftStarted]);
  
  const getDraftState = React.useCallback((): DraftState => {
    return {
      id: draftId!,
      teams,
      draftHistory,
      userTeamId,
      isDraftStarted,
    };
  }, [draftId, teams, draftHistory, userTeamId, isDraftStarted]);

  React.useEffect(() => {
    if (draftId && isDraftStarted) {
      saveDraft(getDraftState()).catch(error => {
        console.error("Failed to save draft:", error);
        toast({
          title: "Save Failed",
          description: "Could not save draft progress to the database.",
          variant: "destructive"
        })
      });
    }
  }, [draftId, teams, draftHistory, userTeamId, isDraftStarted, getDraftState, toast]);

  const addTeam = (team: Team) => {
    setTeams(produce(draft => {
        draft.push(team);
    }));
  }

  const removeTeam = (teamId: number) => {
    setTeams(produce(draft => {
        const index = draft.findIndex(t => t.id === teamId);
        if (index !== -1) {
            draft.splice(index, 1);
        }
    }));
    if (userTeamId === teamId) {
        setUserTeamId(null);
    }
  }

  const startDraft = async (existingDraftId?: string) => {
    if (existingDraftId) {
      try {
        const loadedState = await loadDraft(existingDraftId);
        if (loadedState) {
          setDraftId(loadedState.id);
          setTeams(loadedState.teams);
          setDraftHistory(loadedState.draftHistory);
          setUserTeamId(loadedState.userTeamId);
          setIsDraftStarted(true);

          const draftedPlayerIds = new Set(loadedState.draftHistory.map(p => p.player?.id).filter(Boolean));
          setAvailablePlayers(PLAYERS.filter(p => !draftedPlayerIds.has(p.id)).sort((a,b) => a.rank - b.rank));
          
          toast({ title: "Draft Loaded", description: `Successfully loaded draft ${existingDraftId}.` });
        } else {
          toast({ title: "Load Failed", description: `No draft found with ID ${existingDraftId}.`, variant: "destructive" });
        }
      } catch (error) {
        console.error(error);
        toast({ title: "Load Error", description: "Could not load the draft from the database.", variant: "destructive" });
      }
    } else {
      const newDraftId = nanoid(8);
      setDraftId(newDraftId);
      setIsDraftStarted(true);
      toast({ title: "New Draft Started!", description: `Your Draft ID is ${newDraftId}. Save it to continue later.` });
    }
  }

  const draftPlayer = (playerId: number) => {
    if (!currentPick) return;
    
    const player = availablePlayers.find(p => p.id === playerId);
    if (!player) return;

    const newPick: DraftPick = {
      ...currentPick,
      player,
    };
    
    setDraftHistory(produce(draft => {
        draft.push(newPick);
    }));
    
    setTeams(produce(draft => {
        const team = draft.find(t => t.id === newPick.teamId);
        if (team) {
          team.roster.push(player);
        }
    }));

    setAvailablePlayers(produce(draft => {
        const index = draft.findIndex(p => p.id === playerId);
        if (index !== -1) {
            draft.splice(index, 1);
        }
    }));
  };

  const editPick = (pickNumber: number, newPlayerId: number) => {
    const oldPick = draftHistory.find(p => p.pickNumber === pickNumber);
    const newPlayer = PLAYERS.find(p => p.id === newPlayerId);

    if (!oldPick || !oldPick.player || !newPlayer) return;
    
    const oldPlayerId = oldPick.player.id;
    const oldPlayer = PLAYERS.find(p => p.id === oldPlayerId);

    setDraftHistory(produce(draft => {
        const pickIndex = draft.findIndex(p => p.pickNumber === pickNumber);
        if(pickIndex !== -1) {
            draft[pickIndex].player = newPlayer;
        }
    }));

    setTeams(produce(draft => {
        const newPlayerTeam = draft.find(t => t.roster.some(p => p.id === newPlayerId));
        if (newPlayerTeam) {
            const playerIndex = newPlayerTeam.roster.findIndex(p => p.id === newPlayerId);
            newPlayerTeam.roster.splice(playerIndex, 1);
        }
        const teamOfPick = draft.find(t => t.id === oldPick.teamId);
        if (teamOfPick) {
            const playerIndex = teamOfPick.roster.findIndex(p => p.id === oldPlayerId);
            if (playerIndex !== -1) {
                teamOfPick.roster.splice(playerIndex, 1);
            }
            teamOfPick.roster.push(newPlayer);
        }
    }));

    setAvailablePlayers(produce(draft => {
        const newPlayerIndex = draft.findIndex(p => p.id === newPlayerId);
        if (newPlayerIndex !== -1) {
            draft.splice(newPlayerIndex, 1);
        }
        if (oldPlayer) {
            draft.push(oldPlayer);
            draft.sort((a,b) => a.rank - b.rank);
        }
    }));
  }

  const deletePick = () => {
    const lastPick = draftHistory[draftHistory.length - 1];
    if (!lastPick || !lastPick.player) return;

    const playerToReturn = lastPick.player;
    
    setDraftHistory(produce(draft => {
        draft.pop();
    }));

    setTeams(produce(draft => {
        const team = draft.find(t => t.id === lastPick.teamId);
        if (team) {
            const playerIndex = team.roster.findIndex(p => p.id === playerToReturn.id);
            if (playerIndex !== -1) {
                team.roster.splice(playerIndex, 1);
            }
        }
    }));
    
    setAvailablePlayers(produce(draft => {
        draft.push(playerToReturn);
        draft.sort((a,b) => a.rank - b.rank);
    }));
  };
  
  const findTeamById = (teamId: number) => teams.find(t => t.id === teamId);
  const findPickByNum = (pickNum: number) => draftHistory.find(p => p.pickNumber === pickNum);

  const value: DraftContextValue = {
    settings,
    teams,
    availablePlayers,
    draftHistory: [...draftHistory].sort((a, b) => a.pickNumber - b.pickNumber),
    isDraftStarted,
    userTeamId,
    pickOrder,
    currentPick,
    draftId,
    draftPlayer,
    editPick,
    deletePick,
    findTeamById,
    findPickByNum,
    addTeam,
    removeTeam,
    setUserTeamId,
    startDraft,
    setDraftId,
  };

  return (
    <DraftContext.Provider value={value}>{children}</DraftContext.Provider>
  );
};
