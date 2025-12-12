# Realtime Game Fullstack

A complete fullstack realtime game application with Node.js/TypeScript server and React/TypeScript client, featuring Socket.IO for real-time communication.

## 🏗️ Architecture

- **Server**: Node.js + Express + Socket.IO + TypeScript
- **Client**: React + Vite + TypeScript  
- **Shared**: Type definitions and utilities shared between client and server
- **Workspaces**: Monorepo structure with npm workspaces

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

### Development

Run both server and client in development mode:

```bash
npm run dev
```

This will start:
- Server on http://localhost:3001
- Client on http://localhost:5173

### Building

Build all packages:

```bash
npm run build
```

### Production

Start the production server:

```bash
npm start
```

## 📁 Project Structure

```
realtime-game-fullstack/
├── shared/                    # Shared types and utilities
│   ├── src/
│   │   └── index.ts          # Shared type definitions
│   ├── package.json
│   └── tsconfig.json
├── server/                    # Node.js/Express server
│   ├── src/
│   │   ├── index.ts          # Server entry point
│   │   ├── game/             # Game logic
│   │   │   └── GameStateManager.ts
│   │   ├── routes/           # HTTP routes
│   │   │   ├── health.ts     # Health check endpoints
│   │   │   └── game.ts       # Game management endpoints
│   │   └── websocket/        # Socket.IO handlers
│   │       └── SocketHandler.ts
│   ├── package.json
│   └── tsconfig.json
├── client/                    # React client application
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ConnectionStatus.tsx
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── GameControls.tsx
│   │   │   ├── PlayerList.tsx
│   │   │   └── StatusMessage.tsx
│   │   ├── services/         # API and socket services
│   │   │   └── socketService.ts
│   │   ├── App.tsx           # Main application component
│   │   ├── main.tsx          # Application entry point
│   │   └── index.css         # Global styles
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── index.html
├── package.json               # Root package.json with workspaces
├── tsconfig.json              # Root TypeScript configuration
├── tsconfig.base.json         # Base TypeScript config for all packages
├── .eslintrc.js               # Root ESLint configuration
├── .prettierrc               # Prettier configuration
├── .editorconfig             # Editor configuration
└── .gitignore                # Git ignore rules
```

## 🔧 Available Scripts

### Root Level Scripts

- `npm run dev` - Start both server and client in development mode
- `npm run build` - Build all packages (shared, server, client)
- `npm run start` - Start the production server
- `npm run lint` - Lint all packages
- `npm run clean` - Clean all build outputs
- `npm run type-check` - Type check all packages

### Individual Package Scripts

#### Server (`npm run -w server`)
- `dev` - Start server in development mode with hot reload
- `build` - Build server for production
- `start` - Start production server
- `clean` - Clean build output
- `lint` - Lint server code
- `type-check` - Type check server code

#### Client (`npm run -w client`)
- `dev` - Start Vite development server
- `build` - Build client for production
- `preview` - Preview production build
- `clean` - Clean build output
- `lint` - Lint client code
- `type-check` - Type check client code

#### Shared (`npm run -w shared`)
- `build` - Build shared types
- `dev` - Watch and rebuild shared types
- `clean` - Clean build output
- `lint` - Lint shared code
- `type-check` - Type check shared code

## 🌍 Environment Variables

### Server Environment Variables

- `PORT` - Server port (default: 3001)
- `CLIENT_ORIGIN` - Client origin for CORS (default: http://localhost:5173)
- `NODE_ENV` - Environment (development/production)

### Client Environment Variables

Create a `.env` file in the client directory:

```env
VITE_SERVER_URL=http://localhost:3001
```

## 🌐 API Endpoints

### Health Check Endpoints

- `GET /health` - Basic health check
- `GET /health/detailed` - Detailed system information

### Game Management Endpoints

- `GET /api/game/state` - Get current game state
- `GET /api/game/status` - Get game status
- `GET /api/game/players/count` - Get player count
- `GET /api/game/players` - Get all players
- `POST /api/game/start` - Start game (admin)
- `POST /api/game/end` - End game (admin)

## 🔌 WebSocket Events

### Client to Server Events

- `playerJoin` - Join the game with player name
- `playerLeave` - Leave the game
- `playerMove` - Move player to new position

### Server to Client Events

- `playerJoined` - New player joined
- `playerLeft` - Player left the game
- `playerMoved` - Player moved to new position
- `gameStateUpdate` - Game state has been updated
- `error` - Error message

## 🎮 Game Features

- **Realtime Player Movement**: Click on the game canvas to move your player
- **Player Management**: Join/leave game functionality
- **Game State Management**: Start, pause, resume, and end games
- **Player List**: View all connected players and their scores
- **Connection Status**: Real-time connection status monitoring
- **Health Monitoring**: Server health check endpoints

## 🏥 Health Checks

The application includes comprehensive health monitoring:

- Basic health endpoint: `GET /health`
- Detailed health with system metrics: `GET /health/detailed`

Health checks return:
- Service status
- Uptime information
- Memory usage
- CPU usage
- Environment information

## 🛠️ Development Tools

### Code Quality

- **ESLint**: TypeScript-aware linting for code quality
- **Prettier**: Consistent code formatting
- **TypeScript**: Full type safety across the stack

### Development Experience

- **Hot Reload**: Automatic server and client restart on code changes
- **Type Safety**: Shared type definitions between client and server
- **Workspace Support**: Efficient dependency management with npm workspaces
- **Path Aliases**: Clean import paths with `@realtime-game/shared`

## 🚦 Testing the Application

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Open your browser** to http://localhost:5173

3. **Join a game**:
   - Enter a player name
   - Click "Join Game"

4. **Test WebSocket connection**:
   - Open browser developer tools
   - Check console for connection messages
   - Observe player list updates

5. **Test movement**:
   - Click on the game canvas to move your player
   - Watch position updates in real-time

6. **Test multiple players**:
   - Open the application in multiple browser tabs
   - Join with different player names
   - See real-time player updates

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**:
   - Change `PORT` environment variable
   - Kill processes using the port: `lsof -ti:3001 | xargs kill`

2. **Module not found errors**:
   - Run `npm install` in the root directory
   - Ensure all workspaces are properly installed

3. **TypeScript errors**:
   - Run `npm run type-check` to identify issues
   - Check shared types are properly built

4. **WebSocket connection fails**:
   - Ensure server is running on port 3001
   - Check CORS settings match your client origin
   - Verify firewall settings

### Logs

- Server logs appear in the terminal where `npm run dev` was executed
- Client logs appear in the browser console
- Check for WebSocket connection messages and error details

## 📦 Deployment

### Building for Production

```bash
npm run build
npm run start
```

### Environment Configuration

Set the following environment variables for production:

```bash
export NODE_ENV=production
export PORT=3001
export CLIENT_ORIGIN=https://your-client-domain.com
```

### Docker (Optional)

You can containerize the application using Docker. Create a `Dockerfile` in the root directory:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
```

## 🤝 Contributing

1. Ensure all tests pass: `npm run type-check && npm run lint`
2. Follow the existing code style and patterns
3. Add appropriate TypeScript types
4. Update documentation as needed

## 📄 License

This project is licensed under the MIT License.