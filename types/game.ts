export interface Position {
  row: number;
  col: number;
}

export interface Player {
  id: number;
  position: Position;
  color: string;
  wallsRemaining: number;
}

export type WallOrientation = 'horizontal' | 'vertical';

export interface Wall {
  row: number;
  col: number;
  orientation: WallOrientation;
  playerId: number;
}

export interface GameState {
  board: (number | null)[][];
  currentPlayer: number;
  players: Player[];
  walls: Wall[];
  selectedCell: Position | null;
  placingWall: boolean;
  gameOver: boolean;
  winner: number | null;
}