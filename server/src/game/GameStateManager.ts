import { Player, GameState, Position, GameEventType } from '@realtime-game/shared';
import { v4 as uuidv4 } from 'uuid';

export class GameStateManager {
  private gameState: GameState;
  private players: Map<string, Player> = new Map();

  constructor() {
    this.gameState = {
      players: [],
      gameStatus: 'waiting',
      timestamp: Date.now(),
    };
  }

  // Player management
  addPlayer(playerName: string): Player {
    const player: Player = {
      id: uuidv4(),
      name: playerName,
      position: { x: 0, y: 0 },
      score: 0,
      isConnected: true,
    };

    this.players.set(player.id, player);
    this.updateGameState();
    
    return player;
  }

  removePlayer(playerId: string): boolean {
    const removed = this.players.delete(playerId);
    if (removed) {
      this.updateGameState();
    }
    return removed;
  }

  getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  getAllPlayers(): Player[] {
    return Array.from(this.players.values());
  }

  getPlayerCount(): number {
    return this.players.size;
  }

  // Player actions
  updatePlayerPosition(playerId: string, position: Position): boolean {
    const player = this.players.get(playerId);
    if (player) {
      player.position = position;
      this.updateGameState();
      return true;
    }
    return false;
  }

  updatePlayerScore(playerId: string, score: number): boolean {
    const player = this.players.get(playerId);
    if (player) {
      player.score = score;
      this.updateGameState();
      return true;
    }
    return false;
  }

  setPlayerConnectionStatus(playerId: string, isConnected: boolean): boolean {
    const player = this.players.get(playerId);
    if (player) {
      player.isConnected = isConnected;
      this.updateGameState();
      return true;
    }
    return false;
  }

  // Game state management
  getCurrentState(): GameState {
    return { ...this.gameState };
  }

  getGameStatus(): string {
    return this.gameState.gameStatus;
  }

  startGame(): void {
    this.gameState.gameStatus = 'playing';
    this.updateGameState();
  }

  endGame(): void {
    this.gameState.gameStatus = 'finished';
    this.updateGameState();
  }

  pauseGame(): void {
    if (this.gameState.gameStatus === 'playing') {
      this.gameState.gameStatus = 'paused';
      this.updateGameState();
    }
  }

  resumeGame(): void {
    if (this.gameState.gameStatus === 'paused') {
      this.gameState.gameStatus = 'playing';
      this.updateGameState();
    }
  }

  resetGame(): void {
    this.gameState.gameStatus = 'waiting';
    this.players.forEach(player => {
      player.score = 0;
      player.position = { x: 0, y: 0 };
    });
    this.updateGameState();
  }

  private updateGameState(): void {
    this.gameState = {
      players: this.getAllPlayers(),
      gameStatus: this.gameState.gameStatus,
      timestamp: Date.now(),
    };
  }

  // Event handling
  handleGameEvent(eventType: GameEventType, playerId?: string, data?: unknown): void {
    console.log(`Game event: ${eventType}`, { playerId, data });

    switch (eventType) {
      case GameEventType.PLAYER_JOIN:
        // Player join logic handled by addPlayer
        break;
      
      case GameEventType.PLAYER_LEAVE:
        if (playerId) {
          this.removePlayer(playerId);
        }
        break;
      
      case GameEventType.PLAYER_MOVE:
        if (playerId && data && typeof data === 'object' && 'position' in data) {
          this.updatePlayerPosition(playerId, (data as { position: Position }).position);
        }
        break;
      
      case GameEventType.PLAYER_SCORE:
        if (playerId && data && typeof data === 'object' && 'score' in data) {
          this.updatePlayerScore(playerId, (data as { score: number }).score);
        }
        break;
      
      case GameEventType.GAME_START:
        this.startGame();
        break;
      
      case GameEventType.GAME_END:
        this.endGame();
        break;
      
      default:
        console.warn(`Unhandled game event type: ${eventType}`);
    }
  }
}
