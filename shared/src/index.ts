// Shared types for the realtime game
export interface Player {
  id: string;
  name: string;
  position: Position;
  score: number;
  isConnected: boolean;
}

export interface Position {
  x: number;
  y: number;
  z?: number;
}

export interface GameState {
  players: Player[];
  gameStatus: 'waiting' | 'playing' | 'paused' | 'finished';
  timestamp: number;
}

export interface GameEvent {
  type: GameEventType;
  payload: unknown;
  timestamp: number;
  playerId?: string;
}

export enum GameEventType {
  PLAYER_JOIN = 'player_join',
  PLAYER_LEAVE = 'player_leave',
  PLAYER_MOVE = 'player_move',
  PLAYER_UPDATE = 'player_update',
  GAME_START = 'game_start',
  GAME_END = 'game_end',
  GAME_STATE_UPDATE = 'game_state_update',
  PLAYER_SCORE = 'player_score'
}

export interface PlayerMoveEvent {
  playerId: string;
  position: Position;
}

export interface PlayerJoinEvent {
  playerName: string;
}

export interface PlayerLeaveEvent {
  playerId: string;
}

export interface ServerMessage {
  type: string;
  data: unknown;
  timestamp: number;
}

export interface ClientMessage {
  type: string;
  data: unknown;
}

export type SocketEvents = {
  // Client to server events
  playerJoin: (data: PlayerJoinEvent) => void;
  playerLeave: (data: PlayerLeaveEvent) => void;
  playerMove: (data: PlayerMoveEvent) => void;
  
  // Server to client events
  gameStateUpdate: (data: GameState) => void;
  playerJoined: (data: Player) => void;
  playerLeft: (data: { playerId: string }) => void;
  playerMoved: (data: PlayerMoveEvent) => void;
  error: (data: { message: string }) => void;
};

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
