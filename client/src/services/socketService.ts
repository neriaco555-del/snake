import { io, Socket } from 'socket.io-client';
import { 
  Player, 
  GameState, 
  PlayerJoinEvent, 
  PlayerLeaveEvent, 
  PlayerMoveEvent, 
  SocketEvents 
} from '@realtime-game/shared';

export type ServerToClientEvents = {
  playerJoined: (player: Player) => void;
  playerLeft: (data: { playerId: string }) => void;
  playerMoved: (data: PlayerMoveEvent) => void;
  gameStateUpdate: (gameState: GameState) => void;
  error: (data: { message: string }) => void;
};

export type ClientToServerEvents = {
  playerJoin: (data: PlayerJoinEvent) => void;
  playerLeave: (data: PlayerLeaveEvent) => void;
  playerMove: (data: PlayerMoveEvent) => void;
};

type SocketInstance = Socket<ServerToClientEvents, ClientToServerEvents>;

class SocketService {
  private socket: SocketInstance | null = null;
  private isConnected = false;
  private currentPlayer: Player | null = null;

  constructor() {
    // Initialize socket connection
    this.connect();
  }

  private connect(): void {
    const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';
    
    this.socket = io(SERVER_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.isConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from server:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.isConnected = false;
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  // Connection status
  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  public onConnectionChange(callback: (connected: boolean) => void): void {
    if (!this.socket) return;

    this.socket.on('connect', () => callback(true));
    this.socket.on('disconnect', () => callback(false));
  }

  // Player management
  public async joinGame(playerName: string): Promise<Player | null> {
    if (!this.socket || !this.isConnected) {
      throw new Error('Not connected to server');
    }

    return new Promise((resolve, reject) => {
      this.socket!.emit('playerJoin', { playerName });
      
      this.socket!.once('playerJoined', (player: Player) => {
        this.currentPlayer = player;
        resolve(player);
      });
      
      this.socket!.once('error', (error: { message: string }) => {
        reject(new Error(error.message));
      });
    });
  }

  public async leaveGame(): Promise<void> {
    if (!this.socket || !this.currentPlayer) {
      return;
    }

    this.socket.emit('playerLeave', { playerId: this.currentPlayer.id });
    this.currentPlayer = null;
  }

  public getCurrentPlayer(): Player | null {
    return this.currentPlayer;
  }

  // Player movement
  public movePlayer(position: { x: number; y: number; z?: number }): void {
    if (!this.socket || !this.currentPlayer || !this.isConnected) {
      return;
    }

    this.socket.emit('playerMove', {
      playerId: this.currentPlayer.id,
      position,
    });
  }

  // Event listeners
  public onPlayerJoined(callback: (player: Player) => void): void {
    if (!this.socket) return;
    this.socket.on('playerJoined', callback);
  }

  public onPlayerLeft(callback: (data: { playerId: string }) => void): void {
    if (!this.socket) return;
    this.socket.on('playerLeft', callback);
  }

  public onPlayerMoved(callback: (data: PlayerMoveEvent) => void): void {
    if (!this.socket) return;
    this.socket.on('playerMoved', callback);
  }

  public onGameStateUpdate(callback: (gameState: GameState) => void): void {
    if (!this.socket) return;
    this.socket.on('gameStateUpdate', callback);
  }

  public onError(callback: (data: { message: string }) => void): void {
    if (!this.socket) return;
    this.socket.on('error', callback);
  }

  // Remove event listeners
  public removePlayerJoinedListener(callback?: (player: Player) => void): void {
    if (!this.socket) return;
    this.socket.off('playerJoined', callback);
  }

  public removePlayerLeftListener(callback?: (data: { playerId: string }) => void): void {
    if (!this.socket) return;
    this.socket.off('playerLeft', callback);
  }

  public removePlayerMovedListener(callback?: (data: PlayerMoveEvent) => void): void {
    if (!this.socket) return;
    this.socket.off('playerMoved', callback);
  }

  public removeGameStateUpdateListener(callback?: (gameState: GameState) => void): void {
    if (!this.socket) return;
    this.socket.off('gameStateUpdate', callback);
  }

  public removeErrorListener(callback?: (data: { message: string }) => void): void {
    if (!this.socket) return;
    this.socket.off('error', callback);
  }

  // Cleanup
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.currentPlayer = null;
    }
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;
