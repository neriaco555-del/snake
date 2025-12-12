import {
  advanceSnakeBody,
  arePointsEqual,
  detectInterSnakeHeadCollisions,
  getNextHead,
  hasSelfCollision,
  isOppositeDirection,
  isOutOfBounds,
  normalizeDirectionUpdate,
  pickRandomEmptyCell,
  point
} from '../src/game/helpers';

describe('game helpers', () => {
  test('getNextHead moves one cell in the requested direction', () => {
    expect(getNextHead(point(2, 2), 'up')).toEqual({ x: 2, y: 1 });
    expect(getNextHead(point(2, 2), 'down')).toEqual({ x: 2, y: 3 });
    expect(getNextHead(point(2, 2), 'left')).toEqual({ x: 1, y: 2 });
    expect(getNextHead(point(2, 2), 'right')).toEqual({ x: 3, y: 2 });
  });

  test('isOppositeDirection detects invalid reversals', () => {
    expect(isOppositeDirection('up', 'down')).toBe(true);
    expect(isOppositeDirection('left', 'right')).toBe(true);
    expect(isOppositeDirection('up', 'left')).toBe(false);
  });

  test('normalizeDirectionUpdate keeps direction when asked to reverse', () => {
    expect(normalizeDirectionUpdate('up', 'down')).toBe('up');
    expect(normalizeDirectionUpdate('left', 'up')).toBe('up');
  });

  test('advanceSnakeBody moves the head and removes tail when not growing', () => {
    const body = [point(1, 1), point(0, 1), point(0, 0)];
    const newBody = advanceSnakeBody(body, point(2, 1), false);
    expect(newBody).toEqual([point(2, 1), point(1, 1), point(0, 1)]);
  });

  test('advanceSnakeBody grows when willGrow=true', () => {
    const body = [point(1, 1), point(0, 1), point(0, 0)];
    const newBody = advanceSnakeBody(body, point(2, 1), true);
    expect(newBody).toEqual([point(2, 1), point(1, 1), point(0, 1), point(0, 0)]);
  });

  test('moving into the cell vacated by the tail is not a self-collision', () => {
    const body = [point(1, 1), point(1, 2), point(1, 3)];
    const newBody = advanceSnakeBody(body, point(1, 3), false);
    expect(hasSelfCollision(newBody)).toBe(false);
  });

  test('hasSelfCollision detects overlapping segments', () => {
    const body = [point(1, 1), point(2, 1), point(1, 1)];
    expect(hasSelfCollision(body)).toBe(true);
  });

  test('isOutOfBounds detects wall hits', () => {
    expect(isOutOfBounds(point(-1, 0), 10, 10)).toBe(true);
    expect(isOutOfBounds(point(0, -1), 10, 10)).toBe(true);
    expect(isOutOfBounds(point(10, 0), 10, 10)).toBe(true);
    expect(isOutOfBounds(point(0, 10), 10, 10)).toBe(true);
    expect(isOutOfBounds(point(9, 9), 10, 10)).toBe(false);
  });

  test('detectInterSnakeHeadCollisions flags head-to-body collisions', () => {
    const collisions = detectInterSnakeHeadCollisions([
      { id: 'a', body: [point(2, 2), point(2, 3)] },
      { id: 'b', body: [point(0, 0), point(2, 2), point(3, 2)] }
    ]);

    expect(Array.from(collisions).sort()).toEqual(['a']);
  });

  test('detectInterSnakeHeadCollisions flags head-to-head collisions for both snakes', () => {
    const collisions = detectInterSnakeHeadCollisions([
      { id: 'a', body: [point(1, 1), point(1, 2)] },
      { id: 'b', body: [point(1, 1), point(2, 1)] }
    ]);

    expect(Array.from(collisions).sort()).toEqual(['a', 'b']);
  });

  test('pickRandomEmptyCell returns a non-occupied cell (deterministic rng)', () => {
    const occupied = new Set<string>(['0,0', '1,0', '0,1']);

    // The only empty cell is (1,1) in a 2x2.
    const rng = () => 0.123;
    const cell = pickRandomEmptyCell(2, 2, occupied, rng);

    expect(cell).not.toBeNull();
    expect(arePointsEqual(cell!, point(1, 1))).toBe(true);
  });
});
