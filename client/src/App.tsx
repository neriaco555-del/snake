import React, { useState, useEffect, useCallback } from 'react';
import { socketService } from './services/socketService';
import { Player, GameState, Position, PlayerJoinEvent } from '@realtime-game/shared';
import { ConnectionStatus } from './components/ConnectionStatus';
import { PlayerList } from './components/PlayerList';
import { GameCanvas } from './components/GameCanvas';
import { GameControls } from './components/GameControls';
import { StatusMessage } from './components/StatusMessage';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('info');

  // Initialize connection
  useEffect(() => {
    socketService.onConnectionChange((connected) => {
      setIsConnected(connected);
      if (connected) {
        showStatus('Connected to server', 'success');
      } else {
        showStatus('Disconnected from server', 'error');
      }
    });

    // Listen for game state updates
    socketService.onGameStateUpdate((newGameState: GameState) => {
      setGameState(newGameState);
      setPlayers(newGameState.players);
    });

    // Listen for other players joining
    socketService.onPlayerJoined((player: Player) => {
      if (currentPlayer && player.id !== currentPlayer.id) {
        showStatus(`${player.name} joined the game`, 'info');
      }
    });

    // Listen for other players leaving
    socketService.onPlayerLeft(({ playerId }) => {
      const player = players.find(p => p.id === playerId);
      if (player && currentPlayer && player.id !== currentPlayer.id) {
        showStatus(`${player.name} left the game`, 'info');
      }
    });

    // Listen for errors
    socketService.onError(({ message }) => {
      showStatus(message, 'error');
    });

    return () => {
      socketService.disconnect();
    };
  }, [currentPlayer, players]);

  const showStatus = (message: string, type: 'success' | 'error' | 'info') => {
    setStatusMessage(message);
    setStatusType(type);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleJoinGame = async (playerName: string) => {
    if (!playerName.trim()) {
      showStatus('Please enter a player name', 'error');
      return;
    }

    try {
      const player = await socketService.joinGame(playerName.trim());
      if (player) {
        setCurrentPlayer(player);
        showStatus(`Welcome, ${player.name}!`, 'success');
      }
    } catch (error) {
      showStatus(error instanceof Error ? error.message : 'Failed to join game', 'error');
    }
  };

  const handleLeaveGame = async () => {
    if (currentPlayer) {
      await socketService.leaveGame();
      setCurrentPlayer(null);
      showStatus('You left the game', 'info');
    }
  };

  const handlePlayerMove = useCallback((position: Position) => {
    if (currentPlayer) {
      socketService.movePlayer(position);
    }
  }, [currentPlayer]);

  const handleStartGame = () => {
    // This would typically be an admin action
    showStatus('Game started!', 'success');
  };

  const handleEndGame = () => {
    // This would typically be an admin action
    showStatus('Game ended!', 'info');
  };

  return (
    <div className="container">
      <h1>🎮 Realtime Game</h1>
      
      <ConnectionStatus isConnected={isConnected} />
      
      {statusMessage && (
        <StatusMessage message={statusMessage} type={statusType} />
      )}

      {!currentPlayer ? (
        <div className="card">
          <h2>Join Game</h2>
          <PlayerJoinForm onJoinGame={handleJoinGame} isDisabled={!isConnected} />
        </div>
      ) : (
        <div className="game-interface">
          <div className="card">
            <h2>Welcome, {currentPlayer.name}!</h2>
            <button className="button danger" onClick={handleLeaveGame}>
              Leave Game
            </button>
          </div>

          <div className="card">
            <h3>Game Status</h3>
            <p><strong>Status:</strong> {gameState?.gameStatus || 'Loading...'}</p>
            <p><strong>Players:</strong> {players.length}</p>
            <p><strong>Your Score:</strong> {currentPlayer.score}</p>
            <p><strong>Your Position:</strong> ({currentPlayer.position.x}, {currentPlayer.position.y})</p>
          </div>

          <GameCanvas
            currentPlayer={currentPlayer}
            players={players}
            onPlayerMove={handlePlayerMove}
            disabled={gameState?.gameStatus !== 'playing'}
          />

          <div className="player-management">
            <PlayerList players={players} currentPlayerId={currentPlayer.id} />
          </div>

          <div className="game-controls">
            <GameControls
              gameStatus={gameState?.gameStatus || 'waiting'}
              onStartGame={handleStartGame}
              onEndGame={handleEndGame}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Player Join Form Component
interface PlayerJoinFormProps {
  onJoinGame: (playerName: string) => void;
  isDisabled: boolean;
}

function PlayerJoinForm({ onJoinGame, isDisabled }: PlayerJoinFormProps) {
  const [playerName, setPlayerName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onJoinGame(playerName);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        className="input"
        placeholder="Enter your player name"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
        disabled={isDisabled}
        maxLength={20}
      />
      <button 
        type="submit" 
        className="button" 
        disabled={isDisabled || !playerName.trim()}
      >
        {isDisabled ? 'Connecting...' : 'Join Game'}
      </button>
    </form>
  );
}

export default App;
