import type { Direction, Point } from './types';

export function point(x: number, y: number): Point {
  return { x, y };
}

export function clonePoint(p: Point): Point {
  return { x: p.x, y: p.y };
}

export function arePointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

export function pointKey(p: Point): string {
  return `${p.x},${p.y}`;
}

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return (
    (a === 'up' && b === 'down') ||
    (a === 'down' && b === 'up') ||
    (a === 'left' && b === 'right') ||
    (a === 'right' && b === 'left')
  );
}

export function normalizeDirectionUpdate(
  current: Direction,
  next: Direction
): Direction {
  if (isOppositeDirection(current, next)) return current;
  return next;
}

export function getNextHead(head: Point, direction: Direction): Point {
  switch (direction) {
    case 'up':
      return { x: head.x, y: head.y - 1 };
    case 'down':
      return { x: head.x, y: head.y + 1 };
    case 'left':
      return { x: head.x - 1, y: head.y };
    case 'right':
      return { x: head.x + 1, y: head.y };
    default: {
      const _exhaustive: never = direction;
      return _exhaustive;
    }
  }
}

export function advanceSnakeBody(
  body: Point[],
  newHead: Point,
  willGrow: boolean
): Point[] {
  const next = [clonePoint(newHead), ...body.map(clonePoint)];
  if (!willGrow) next.pop();
  return next;
}

export function isOutOfBounds(
  p: Point,
  width: number,
  height: number
): boolean {
  return p.x < 0 || p.y < 0 || p.x >= width || p.y >= height;
}

export function hasSelfCollision(body: Point[]): boolean {
  const seen = new Set<string>();
  for (const segment of body) {
    const key = pointKey(segment);
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

export function findAppleIndex(apples: Point[], p: Point): number {
  for (let i = 0; i < apples.length; i++) {
    if (arePointsEqual(apples[i], p)) return i;
  }
  return -1;
}

export function pickRandomEmptyCell(
  width: number,
  height: number,
  occupied: ReadonlySet<string>,
  rng: () => number = Math.random
): Point | null {
  const empty: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = { x, y };
      if (!occupied.has(pointKey(p))) empty.push(p);
    }
  }

  if (empty.length === 0) return null;
  const idx = Math.floor(rng() * empty.length);
  return empty[idx];
}

export function buildOccupiedSet(
  bodies: Iterable<ReadonlyArray<Point>>
): Set<string> {
  const occupied = new Set<string>();
  for (const body of bodies) {
    for (const segment of body) occupied.add(pointKey(segment));
  }
  return occupied;
}

export function detectInterSnakeHeadCollisions(
  snakes: Array<{ id: string; body: ReadonlyArray<Point> }>
): Set<string> {
  const occupants = new Map<string, Set<string>>();

  for (const snake of snakes) {
    for (const segment of snake.body) {
      const key = pointKey(segment);
      const set = occupants.get(key) ?? new Set<string>();
      set.add(snake.id);
      occupants.set(key, set);
    }
  }

  const collided = new Set<string>();

  for (const snake of snakes) {
    const head = snake.body[0];
    if (!head) continue;

    const headKey = pointKey(head);
    const ids = occupants.get(headKey);
    if (!ids) continue;

    if (ids.size > 1) collided.add(snake.id);
  }

  return collided;
}

export function createInitialSnakeBody(
  head: Point,
  direction: Direction,
  length: number
): Point[] {
  const body: Point[] = [clonePoint(head)];

  const opposite: Direction =
    direction === 'up'
      ? 'down'
      : direction === 'down'
        ? 'up'
        : direction === 'left'
          ? 'right'
          : 'left';

  let current = head;
  for (let i = 1; i < length; i++) {
    current = getNextHead(current, opposite);
    body.push(clonePoint(current));
  }

  return body;
}
