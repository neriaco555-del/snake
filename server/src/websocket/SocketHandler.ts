import { Server, Socket } from 'socket.io';
import { GameStateManager } from '../game/GameStateManager';
import {
  Player,
  PlayerJoinEvent,
  PlayerLeaveEvent,
  PlayerMoveEvent,
  GameEventType,
  SocketEvents,
  GameState
} from '@realtime-game/shared';

export class SocketHandler {
  private io: Server;
  private gameStateManager: GameStateManager;
  private playerSockets: Map<string, string> = new Map(); // playerId -> socketId

  constructor(io: Server, gameStateManager: GameStateManager) {
    this.io = io;
    this.gameStateManager = gameStateManager;
    this.setupSocketHandlers();
  }

  private setupSocketHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Handle player join
      socket.on('playerJoin', async (data: PlayerJoinEvent) => {
        try {
          console.log('Player joining:', data);
          const player = this.gameStateManager.addPlayer(data.playerName);
          this.playerSockets.set(player.id, socket.id);
          socket.data.playerId = player.id;

          // Acknowledge successful join
          socket.emit('playerJoined', player);

          // Broadcast updated game state to all clients
          this.broadcastGameStateUpdate();

          // Send current game state to the new player
          socket.emit('gameStateUpdate', this.gameStateManager.getCurrentState());

          console.log(`Player ${player.name} (${player.id}) joined from socket ${socket.id}`);
        } catch (error) {
          console.error('Error handling player join:', error);
          socket.emit('error', { message: 'Failed to join game' });
        }
      });

      // Handle player leave
      socket.on('playerLeave', async (data: PlayerLeaveEvent) => {
        try {
          console.log('Player leaving:', data);
          await this.handlePlayerLeave(socket, data.playerId);
        } catch (error) {
          console.error('Error handling player leave:', error);
          socket.emit('error', { message: 'Failed to leave game' });
        }
      });

      // Handle player movement
      socket.on('playerMove', async (data: PlayerMoveEvent) => {
        try {
          console.log('Player moving:', data);
          const playerId = data.playerId;
          
          if (!playerId) {
            socket.emit('error', { message: 'Player ID is required for movement' });
            return;
          }

          const player = this.gameStateManager.getPlayer(playerId);
          if (!player) {
            socket.emit('error', { message: 'Player not found' });
            return;
          }

          const success = this.gameStateManager.updatePlayerPosition(playerId, data.position);
          if (success) {
            // Broadcast player movement to all clients except the sender
            socket.broadcast.emit('playerMoved', data);
            
            // Also broadcast updated game state
            this.broadcastGameStateUpdate();
            
            console.log(`Player ${player.name} moved to:`, data.position);
          } else {
            socket.emit('error', { message: 'Failed to update player position' });
          }
        } catch (error) {
          console.error('Error handling player move:', error);
          socket.emit('error', { message: 'Failed to process movement' });
        }
      });

      // Handle disconnection
      socket.on('disconnect', async (reason) => {
        console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
        
        const playerId = socket.data.playerId;
        if (playerId) {
          await this.handlePlayerLeave(socket, playerId);
        }
      });

      // Handle connection errors
      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        socket.emit('error', { message: 'Connection failed' });
      });
    });
  }

  private async handlePlayerLeave(socket: Socket, playerId: string): Promise<void> {
    const player = this.gameStateManager.getPlayer(playerId);
    if (player) {
      // Update player's connection status
      this.gameStateManager.setPlayerConnectionStatus(playerId, false);
      
      // Remove player from active player map
      this.playerSockets.delete(playerId);
      
      // Broadcast player leave to other clients
      socket.broadcast.emit('playerLeft', { playerId });
      
      // Broadcast updated game state
      this.broadcastGameStateUpdate();
      
      console.log(`Player ${player.name} (${playerId}) left`);
    }
  }

  private broadcastGameStateUpdate(): void {
    const gameState: GameState = this.gameStateManager.getCurrentState();
    this.io.emit('gameStateUpdate', gameState);
  }

  // Admin methods for game control
  public startGame(): void {
    this.gameStateManager.startGame();
    this.broadcastGameStateUpdate();
  }

  public endGame(): void {
    this.gameStateManager.endGame();
    this.broadcastGameStateUpdate();
  }

  public pauseGame(): void {
    this.gameStateManager.pauseGame();
    this.broadcastGameStateUpdate();
  }

  public resumeGame(): void {
    this.gameStateManager.resumeGame();
    this.broadcastGameStateUpdate();
  }

  public resetGame(): void {
    this.gameStateManager.resetGame();
    this.broadcastGameStateUpdate();
  }
}
