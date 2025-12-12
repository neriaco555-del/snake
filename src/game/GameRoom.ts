import type {
  Direction,
  GamePhase,
  GameRoomConfig,
  GameRoomSnapshot,
  PlayerState,
  Point
} from './types';
import {
  advanceSnakeBody,
  buildOccupiedSet,
  clonePoint,
  createInitialSnakeBody,
  detectInterSnakeHeadCollisions,
  findAppleIndex,
  getNextHead,
  hasSelfCollision,
  isOutOfBounds,
  normalizeDirectionUpdate,
  pickRandomEmptyCell,
  pointKey
} from './helpers';

export interface JoinPlayerInput {
  id: string;
  name?: string;
}

export type SnapshotListener = (snapshot: GameRoomSnapshot) => void;

export class GameRoom {
  public readonly id: string;
  public readonly width: number;
  public readonly height: number;
  public readonly tickMs: number;
  public readonly initialSnakeLength: number;
  public readonly appleCount: number;

  private readonly rng: () => number;

  private tickNumber = 0;
  private interval: NodeJS.Timeout | null = null;

  private phase: GamePhase = 'lobby';
  private readonly players = new Map<string, PlayerState>();
  private apples: Point[] = [];

  private readonly listeners = new Set<SnapshotListener>();

  constructor(config: GameRoomConfig, options?: { rng?: () => number }) {
    this.id = config.id;
    this.width = config.width;
    this.height = config.height;
    this.tickMs = config.tickMs;
    this.initialSnakeLength = config.initialSnakeLength;
    this.appleCount = config.appleCount;

    this.rng = options?.rng ?? Math.random;

    this.ensureAppleCount();
  }

  getPhase(): GamePhase {
    return this.phase;
  }

  getPlayer(playerId: string): PlayerState | undefined {
    return this.players.get(playerId);
  }

  addPlayer(input: JoinPlayerInput): PlayerState {
    const existing = this.players.get(input.id);
    if (existing) return existing;

    const occupied = buildOccupiedSet(
      Array.from(this.players.values(), (p) => p.snake.body)
    );

    const snake = this.spawnSnake(occupied);
    const player: PlayerState = {
      id: input.id,
      name: input.name,
      score: 0,
      snake
    };

    this.players.set(player.id, player);
    this.ensureAppleCount();
    this.broadcast();
    return player;
  }

  removePlayer(playerId: string): void {
    const removed = this.players.delete(playerId);
    if (!removed) return;

    this.ensureAppleCount();
    this.broadcast();
  }

  setPlayerDirection(playerId: string, direction: Direction): void {
    const player = this.players.get(playerId);
    if (!player) return;
    if (!player.snake.alive) return;

    player.snake.pendingDirection = direction;
  }

  start(): void {
    if (this.interval) return;

    this.phase = 'running';
    this.interval = setInterval(() => this.tick(), this.tickMs);
    this.broadcast();
  }

  stop(): void {
    if (!this.interval) return;
    clearInterval(this.interval);
    this.interval = null;
  }

  onSnapshot(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());

    return () => {
      this.listeners.delete(listener);
    };
  }

  tick(): void {
    if (this.phase !== 'running') return;

    this.tickNumber += 1;

    type Proposal = {
      playerId: string;
      nextDirection: Direction;
      newBody: Point[];
      willGrow: boolean;
      hitWall: boolean;
      appleIndex: number;
    };

    const proposals = new Map<string, Proposal>();

    for (const player of this.players.values()) {
      if (!player.snake.alive) continue;

      const desired = player.snake.pendingDirection;
      const nextDirection = desired
        ? normalizeDirectionUpdate(player.snake.direction, desired)
        : player.snake.direction;

      player.snake.pendingDirection = undefined;

      const currentHead = player.snake.body[0];
      const nextHead = getNextHead(currentHead, nextDirection);
      const hitWall = isOutOfBounds(nextHead, this.width, this.height);

      const appleIndex = hitWall ? -1 : findAppleIndex(this.apples, nextHead);
      const willGrow = appleIndex !== -1;

      const newBody = advanceSnakeBody(player.snake.body, nextHead, willGrow);

      proposals.set(player.id, {
        playerId: player.id,
        nextDirection,
        newBody,
        willGrow,
        hitWall,
        appleIndex
      });
    }

    const dead = new Set<string>();

    for (const proposal of proposals.values()) {
      if (proposal.hitWall) dead.add(proposal.playerId);
      if (hasSelfCollision(proposal.newBody)) dead.add(proposal.playerId);
    }

    const aliveProposals = Array.from(proposals.values()).filter(
      (p) => !dead.has(p.playerId)
    );

    const headCollisions = detectInterSnakeHeadCollisions(
      aliveProposals.map((p) => ({ id: p.playerId, body: p.newBody }))
    );
    for (const playerId of headCollisions) dead.add(playerId);

    const consumedAppleKeys = new Set<string>();

    for (const proposal of proposals.values()) {
      const player = this.players.get(proposal.playerId);
      if (!player) continue;

      if (dead.has(proposal.playerId)) {
        player.snake.alive = false;
        continue;
      }

      player.snake.alive = true;
      player.snake.direction = proposal.nextDirection;
      player.snake.body = proposal.newBody;

      if (proposal.willGrow) {
        player.score += 1;
        consumedAppleKeys.add(pointKey(proposal.newBody[0]));
      }
    }

    if (consumedAppleKeys.size > 0) {
      this.apples = this.apples.filter((a) => !consumedAppleKeys.has(pointKey(a)));
    }

    this.ensureAppleCount();

    const aliveCount = Array.from(this.players.values()).filter(
      (p) => p.snake.alive
    ).length;

    if (aliveCount === 0) {
      this.phase = 'ended';
      this.stop();
    } else if (this.players.size > 1 && aliveCount <= 1) {
      this.phase = 'ended';
      this.stop();
    }

    this.broadcast();
  }

  getSnapshot(): GameRoomSnapshot {
    return {
      roomId: this.id,
      tick: this.tickNumber,
      phase: this.phase,
      width: this.width,
      height: this.height,
      apples: this.apples.map(clonePoint),
      players: Array.from(this.players.values()).map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score,
        alive: p.snake.alive,
        direction: p.snake.direction,
        body: p.snake.body.map(clonePoint)
      }))
    };
  }

  private broadcast(): void {
    if (this.listeners.size === 0) return;
    const snapshot = this.getSnapshot();
    for (const listener of this.listeners) listener(snapshot);
  }

  private ensureAppleCount(): void {
    const occupied = buildOccupiedSet(
      Array.from(this.players.values(), (p) => p.snake.body)
    );

    for (const apple of this.apples) occupied.add(pointKey(apple));

    while (this.apples.length < this.appleCount) {
      const cell = pickRandomEmptyCell(this.width, this.height, occupied, this.rng);
      if (!cell) break;
      this.apples.push(cell);
      occupied.add(pointKey(cell));
    }

    if (this.apples.length > this.appleCount) {
      this.apples = this.apples.slice(0, this.appleCount);
    }
  }

  private spawnSnake(occupied: Set<string>): PlayerState['snake'] {
    const directions: Direction[] = ['up', 'down', 'left', 'right'];

    for (let attempt = 0; attempt < 200; attempt++) {
      const direction = directions[Math.floor(this.rng() * directions.length)];

      const head: Point = {
        x: Math.floor(this.rng() * this.width),
        y: Math.floor(this.rng() * this.height)
      };

      const body = createInitialSnakeBody(head, direction, this.initialSnakeLength);

      const inBounds = body.every(
        (p) => !isOutOfBounds(p, this.width, this.height)
      );
      if (!inBounds) continue;

      const collides = body.some((p) => occupied.has(pointKey(p)));
      if (collides) continue;

      body.forEach((p) => occupied.add(pointKey(p)));

      return {
        body,
        direction,
        alive: true
      };
    }

    throw new Error('Unable to spawn snake: no free space');
  }
}
