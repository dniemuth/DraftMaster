
export type Position = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF' | 'LB' | 'DL' | 'DB';

export interface Player {
  id: number;
  name: string;
  position: Position;
  team: string; // NFL team abbreviation
  bye: number;
  rank: number;
  adp: number;
  injuryRisk: string;
  threeDValue: number;
  consensusProj: number;
}

export interface Team {
  id: number;
  name: string;
  owner: string;
  roster: Player[];
}

export interface DraftPick {
  pickNumber: number;
  round: number;
  roundPick: number;
  teamId: number;
  player?: Player;
}

export interface DraftSettings {
  totalRounds: number;
  order: 'snake' | 'linear';
  timePerPick: number; // in seconds
}

export interface DraftState {
  id: string;
  teams: Team[];
  draftHistory: DraftPick[];
  userTeamId: number | null;
  isDraftStarted: boolean;
}
