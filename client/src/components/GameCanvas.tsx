import React, { useRef, useEffect, useState } from 'react';
import { Player, Position } from '@realtime-game/shared';

interface GameCanvasProps {
  currentPlayer: Player;
  players: Player[];
  onPlayerMove: (position: Position) => void;
  disabled: boolean;
}

export function GameCanvas({ currentPlayer, players, onPlayerMove, disabled }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid background
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw players
    players.forEach((player) => {
      const x = 50 + player.position.x * 20;
      const y = 50 + player.position.y * 20;
      const radius = 15;

      // Draw player circle
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      
      if (player.id === currentPlayer.id) {
        ctx.fillStyle = '#007bff'; // Current player in blue
      } else if (player.isConnected) {
        ctx.fillStyle = '#28a745'; // Connected players in green
      } else {
        ctx.fillStyle = '#6c757d'; // Disconnected players in gray
      }
      
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw player name
      ctx.fillStyle = '#333';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(player.name, x, y + radius + 15);

      // Draw score
      ctx.fillStyle = '#666';
      ctx.font = '10px Arial';
      ctx.fillText(`Score: ${player.score}`, x, y + radius + 30);
    });

    // Draw current player indicator
    if (currentPlayer) {
      const currentX = 50 + currentPlayer.position.x * 20;
      const currentY = 50 + currentPlayer.position.y * 20;
      
      ctx.strokeStyle = '#007bff';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(currentX, currentY, 25, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);
    }

  }, [players, currentPlayer]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled || !currentPlayer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert canvas coordinates to game coordinates
    const gameX = Math.round((x - 50) / 20);
    const gameY = Math.round((y - 50) / 20);

    // Ensure coordinates are within bounds
    if (gameX >= 0 && gameX <= 30 && gameY >= 0 && gameY <= 20) {
      onPlayerMove({ x: gameX, y: gameY });
    }
  };

  return (
    <div className="card">
      <h3>Game Canvas</h3>
      <p>Click on the canvas to move your player (when game is active)</p>
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="game-canvas"
        onClick={handleCanvasClick}
        style={{ 
          cursor: disabled ? 'not-allowed' : 'crosshair',
          opacity: disabled ? 0.6 : 1 
        }}
      />
      <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        <p><strong>Legend:</strong></p>
        <p>🔵 Blue = You | 🟢 Green = Other players | ⚫ Gray = Disconnected</p>
      </div>
    </div>
  );
}