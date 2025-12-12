import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { GameStateManager } from './game/GameStateManager';
import { SocketHandler } from './websocket/SocketHandler';
import { healthRouter } from './routes/health';
import { gameRouter } from './routes/game';
import { Player, GameState, GameEventType } from '@realtime-game/shared';

const PORT = process.env.PORT || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

async function createServer() {
  const app = express();
  const httpServer = createServer(app);
  
  // Configure Socket.IO with CORS
  const io = new Server(httpServer, {
    cors: {
      origin: CLIENT_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Middleware
  app.use(helmet());
  app.use(cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  }));
  app.use(morgan('combined'));
  app.use(express.json());

  // Routes
  app.use('/health', healthRouter);
  app.use('/api/game', gameRouter);

  // Game state manager
  const gameStateManager = new GameStateManager();

  // Socket handler
  const socketHandler = new SocketHandler(io, gameStateManager);

  // Basic health check endpoint
  app.get('/', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: Date.now(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
    });
  });

  // Start server
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Client origin: ${CLIENT_ORIGIN}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    httpServer.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    httpServer.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  return { app, httpServer, io };
}

if (require.main === module) {
  createServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export { createServer };
