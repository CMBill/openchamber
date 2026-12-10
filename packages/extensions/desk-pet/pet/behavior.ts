import type { OverlayBox } from '@openchamber/sdk';

export const PET_SIZES = { s: 96, m: 128, l: 168 } as const;
export type PetSize = keyof typeof PET_SIZES;
export type PetChatter = 'off' | 'low' | 'high';
export type PetActivity = 'unknown' | 'idle' | 'running' | 'retrying' | 'waiting-permission' | 'waiting-question';
export type PetPose =
  | 'idle' | 'walk' | 'drag' | 'slide' | 'tap'
  | 'read' | 'edit' | 'command' | 'work' | 'wait' | 'done' | 'fail';
export type PetLineMood = 'idle' | 'work' | 'wait' | 'done' | 'fail' | 'tap';

const READ_TOOLS = new Set(['read', 'grep', 'glob', 'list', 'webfetch', 'websearch', 'codesearch', 'lsp']);
const EDIT_TOOLS = new Set(['edit', 'write', 'apply_patch', 'multiedit', 'strreplace']);
const COMMAND_TOOLS = new Set(['bash', 'shell']);
const RUNNING = new Set(['running', 'retrying']);

const normalizePath = (value: string): string => value.replaceAll('\\', '/').replace(/\/+$/, '');

export const projectIdForDirectory = (
  projects: readonly { id: string; directory: string }[],
  directory: string | null,
): string | null => {
  if (!directory) return null;
  const dir = normalizePath(directory);
  let best: { id: string; length: number } | null = null;
  for (const project of projects) {
    const root = normalizePath(project.directory);
    if (!root) continue;
    if (dir === root || dir.startsWith(`${root}/`)) {
      if (!best || root.length > best.length) best = { id: project.id, length: root.length };
    }
  }
  return best?.id ?? null;
};

export const runningChildIds = (
  sessions: readonly { id: string; parentId: string | null; activity: string }[],
  parentId: string,
  limit = 3,
): string[] => sessions
  .filter((session) => session.parentId === parentId && RUNNING.has(session.activity))
  .slice(0, limit)
  .map((session) => session.id);

export const toolPose = (name: string | null): 'read' | 'edit' | 'command' | 'work' => {
  const tool = name?.toLowerCase() ?? '';
  if (READ_TOOLS.has(tool)) return 'read';
  if (EDIT_TOOLS.has(tool)) return 'edit';
  if (COMMAND_TOOLS.has(tool)) return 'command';
  return 'work';
};

export const poseFor = (input: {
  dragging: boolean;
  sliding: boolean;
  tapping: boolean;
  walking: boolean;
  activity: PetActivity | null;
  toolName: string | null;
  celebrate: 'done' | 'fail' | null;
}): PetPose => {
  if (input.dragging) return 'drag';
  if (input.sliding) return 'slide';
  if (input.tapping) return 'tap';
  if (input.activity === 'waiting-permission' || input.activity === 'waiting-question') return 'wait';
  if (input.activity === 'running' || input.activity === 'retrying') return toolPose(input.toolName);
  if (input.celebrate === 'fail') return 'fail';
  if (input.celebrate === 'done') return 'done';
  if (input.walking) return 'walk';
  return 'idle';
};

export const lineMood = (pose: PetPose): PetLineMood | null => {
  if (pose === 'drag' || pose === 'slide') return null;
  if (pose === 'read' || pose === 'edit' || pose === 'command' || pose === 'walk' || pose === 'work') return 'work';
  return pose;
};

export const overlayFrameFor = (input: {
  x: number;
  y: number;
  size: number;
  bubble: number;
  settings: number;
  minis: number;
  focus: boolean;
}): OverlayBox => {
  const box: OverlayBox = {
    x: input.x,
    y: input.y - input.bubble,
    width: input.size + input.minis * 44,
    height: input.bubble + input.size + input.settings,
  };
  if (input.focus) box.focus = true;
  return box;
};

export const nextCelebration = (
  previous: PetActivity | null,
  activity: PetActivity | null,
  outcome: 'completed' | 'failed' | null,
): 'done' | 'fail' | null => {
  const wasRunning = previous === 'running' || previous === 'retrying';
  const stopped = activity === 'idle' || activity === 'unknown' || activity === null;
  if (!wasRunning || !stopped) return null;
  return outcome === 'failed' ? 'fail' : 'done';
};
