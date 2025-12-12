import { Router, Request, Response } from 'express';
import { GameStateManager } from '../game/GameStateManager';

const router = Router();

// In a real application, you would inject this dependency
const gameStateManager = new GameStateManager();

// Get current game state
router.get('/state', (req: Request, res: Response) => {
  try {
    const gameState = gameStateManager.getCurrentState();
    res.json(gameState);
  } catch (error) {
    console.error('Error getting game state:', error);
    res.status(500).json({ error: 'Failed to get game state' });
  }
});

// Get game status
router.get('/status', (req: Request, res: Response) => {
  try {
    const status = gameStateManager.getGameStatus();
    res.json({ status });
  } catch (error) {
    console.error('Error getting game status:', error);
    res.status(500).json({ error: 'Failed to get game status' });
  }
});

// Get player count
router.get('/players/count', (req: Request, res: Response) => {
  try {
    const playerCount = gameStateManager.getPlayerCount();
    res.json({ count: playerCount });
  } catch (error) {
    console.error('Error getting player count:', error);
    res.status(500).json({ error: 'Failed to get player count' });
  }
});

// Get all players
router.get('/players', (req: Request, res: Response) => {
  try {
    const players = gameStateManager.getAllPlayers();
    res.json({ players });
  } catch (error) {
    console.error('Error getting players:', error);
    res.status(500).json({ error: 'Failed to get players' });
  }
});

// Start game (admin endpoint)
router.post('/start', (req: Request, res: Response) => {
  try {
    gameStateManager.startGame();
    res.json({ message: 'Game started successfully' });
  } catch (error) {
    console.error('Error starting game:', error);
    res.status(500).json({ error: 'Failed to start game' });
  }
});

// End game (admin endpoint)
router.post('/end', (req: Request, res: Response) => {
  try {
    gameStateManager.endGame();
    res.json({ message: 'Game ended successfully' });
  } catch (error) {
    console.error('Error ending game:', error);
    res.status(500).json({ error: 'Failed to end game' });
  }
});

export { router as gameRouter };
