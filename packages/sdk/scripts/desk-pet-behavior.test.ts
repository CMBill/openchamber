import { describe, expect, test } from 'bun:test';

import {
  lineMood,
  nextCelebration,
  overlayFrameFor,
  poseFor,
  projectIdForDirectory,
  runningChildIds,
} from '../../extensions/desk-pet/pet/behavior.ts';

const pose = (patch: Partial<Parameters<typeof poseFor>[0]> = {}) => poseFor({
  dragging: false,
  sliding: false,
  tapping: false,
  walking: false,
  activity: 'idle',
  toolName: null,
  celebrate: null,
  ...patch,
});

describe('desk pet behavior', () => {
  test('dragging wins, a running tool picks a pose, and a finished turn celebrates once', () => {
    expect(pose({ dragging: true, activity: 'running', toolName: 'bash' })).toBe('drag');
    expect(pose({ activity: 'running', toolName: 'bash' })).toBe('command');
    expect(pose({ activity: 'running', toolName: 'read' })).toBe('read');
    expect(pose({ activity: 'running', toolName: 'edit' })).toBe('edit');
    expect(pose({ activity: 'running', toolName: 'something-else' })).toBe('work');
    expect(pose({ activity: 'waiting-question' })).toBe('wait');
    expect(pose({ walking: true })).toBe('walk');
    expect(pose({ celebrate: 'done' })).toBe('done');
    expect(nextCelebration('running', 'idle', 'failed')).toBe('fail');
    expect(nextCelebration('running', 'idle', 'completed')).toBe('done');
    expect(nextCelebration('idle', 'idle', 'completed')).toBeNull();
    expect(lineMood('drag')).toBeNull();
    expect(lineMood('read')).toBe('work');
  });

  test('follows the project that contains the directory and lists running children', () => {
    expect(projectIdForDirectory([
      { id: 'root', directory: '/repo' },
      { id: 'nested', directory: '/repo/packages/web' },
    ], '/repo/packages/web/server')).toBe('nested');
    expect(projectIdForDirectory([{ id: 'win', directory: 'C:\\repo' }], 'C:\\repo\\src')).toBe('win');
    expect(runningChildIds([
      { id: 'parent', parentId: null, activity: 'running' },
      { id: 'child', parentId: 'parent', activity: 'running' },
      { id: 'done', parentId: 'parent', activity: 'idle' },
    ], 'parent')).toEqual(['child']);
  });

  test('a speech bubble grows the frame upward and leaves the sprite where it was', () => {
    const quiet = overlayFrameFor({ x: 100, y: 200, size: 128, bubble: 0, settings: 0, minis: 0, focus: false });
    const speaking = overlayFrameFor({ x: 100, y: 200, size: 128, bubble: 56, settings: 0, minis: 1, focus: true });
    expect(quiet).toEqual({ x: 100, y: 200, width: 128, height: 128 });
    expect(speaking.y).toBe(144);
    expect(speaking.y + speaking.height).toBe(quiet.y + quiet.height);
    expect(speaking.focus).toBe(true);
    expect(speaking.width).toBe(172);
  });
});
