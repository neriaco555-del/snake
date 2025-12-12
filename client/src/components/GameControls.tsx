import React from 'react';

interface GameControlsProps {
  gameStatus: string;
  onStartGame: () => void;
  onEndGame: () => void;
}

export function GameControls({ gameStatus, onStartGame, onEndGame }: GameControlsProps) {
  const isGameActive = gameStatus === 'playing';
  const isGameFinished = gameStatus === 'finished';
  const canStartGame = gameStatus === 'waiting' || gameStatus === 'finished';

  return (
    <div className="card">
      <h3>Game Controls</h3>
      <p><strong>Current Status:</strong> <span className={`status ${gameStatus}`}>{gameStatus}</span></p>
      
      <div style={{ marginTop: '15px' }}>
        {canStartGame && (
          <button 
            className="button success" 
            onClick={onStartGame}
            disabled={isGameActive}
          >
            Start Game
          </button>
        )}
        
        {isGameActive && (
          <button 
            className="button danger" 
            onClick={onEndGame}
          >
            End Game
          </button>
        )}
        
        {!canStartGame && !isGameActive && (
          <button className="button" disabled>
            Game In Progress
          </button>
        )}
      </div>
      
      <div style={{ marginTop: '15px', fontSize: '14px', color: '#666' }}>
        <p><strong>Game States:</strong></p>
        <ul>
          <li><span className="status waiting">waiting</span> - Waiting for players</li>
          <li><span className="status playing">playing</span> - Game is active</li>
          <li><span className="status">paused</span> - Game paused</li>
          <li><span className="status">finished</span> - Game completed</li>
        </ul>
      </div>
    </div>
  );
}