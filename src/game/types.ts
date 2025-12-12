export type GamePhase = 'lobby' | 'running' | 'ended';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Point {
  x: number;
  y: number;
}

export interface AppleState {
  position: Point;
}

export interface SnakeState {
  body: Point[];
  direction: Direction;
  pendingDirection?: Direction;
  alive: boolean;
}

export interface PlayerState {
  id: string;
  name?: string;
  score: number;
  snake: SnakeState;
}

export interface GameRoomConfig {
  id: string;
  width: number;
  height: number;
  tickMs: number;
  initialSnakeLength: number;
  appleCount: number;
}

export interface GameRoomSnapshot {
  roomId: string;
  tick: number;
  phase: GamePhase;
  width: number;
  height: number;
  apples: Point[];
  players: Array<{
    id: string;
    name?: string;
    score: number;
    alive: boolean;
    direction: Direction;
    body: Point[];
  }>;
}
