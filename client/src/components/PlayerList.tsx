import React from 'react';
import { Player } from '@realtime-game/shared';

interface PlayerListProps {
  players: Player[];
  currentPlayerId: string;
}

export function PlayerList({ players, currentPlayerId }: PlayerListProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="card">
      <h3>Players ({players.length})</h3>
      <ul className="player-list">
        {sortedPlayers.map((player) => (
          <li key={player.id} className="player-item">
            <div>
              <span className="player-name">
                {player.name}
                {player.id === currentPlayerId && ' (You)'}
              </span>
              <div className="player-position">
                Position: ({player.position.x}, {player.position.y})
              </div>
            </div>
            <div className="player-score">
              {player.score}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}