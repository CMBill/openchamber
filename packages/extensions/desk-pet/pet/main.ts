import { connectHost, type HostClient, type SessionSnapshot } from '@openchamber/sdk';
import { applyHostReady, mountButton } from '@openchamber/sdk/ui';

import {
  PET_SIZES,
  lineMood,
  nextCelebration,
  overlayFrameFor,
  poseFor,
  projectIdForDirectory,
  runningChildIds,
  type PetActivity,
  type PetChatter,
  type PetPose,
  type PetSize,
} from './behavior.ts';
import { isRightToLeftLocale, petCopy, petLine } from './lines.ts';

type Saved = { x: number; y: number; size: PetSize; chatter: PetChatter; hidden: boolean };
type Project = { id: string; directory: string };
type SessionRow = { id: string; parentId: string | null; activity: string; outcome: 'completed' | 'failed' | null; tool?: { name: string } | null };

const BUBBLE = 56;
const SETTINGS = 148;
const HIDDEN_SIZE = 64;
const STORAGE_KEY = 'desk-pet';

const isSize = (value: unknown): value is PetSize => value === 's' || value === 'm' || value === 'l';
const isChatter = (value: unknown): value is PetChatter => value === 'off' || value === 'low' || value === 'high';
const isActivity = (value: string | null): value is PetActivity => (
  value === 'unknown' || value === 'idle' || value === 'running' || value === 'retrying'
  || value === 'waiting-permission' || value === 'waiting-question'
);

const root = document.querySelector('#root');
if (!root) throw new Error('Desk pet page is missing its root.');

const bubble = document.createElement('p');
bubble.className = 'bubble';
const row = document.createElement('div');
row.className = 'row';
const pet = document.createElement('button');
pet.type = 'button';
pet.className = 'pet';
pet.innerHTML = `<svg viewBox="0 0 80 88" aria-hidden="true">
  <ellipse class="shadow" cx="40" cy="80" rx="18" ry="4"/>
  <ellipse class="body" cx="40" cy="46" rx="28" ry="26"/>
  <circle class="eye left" cx="30" cy="42" r="3.2"/>
  <circle class="eye right" cx="50" cy="42" r="3.2"/>
  <path class="mouth smile" d="M32 56 Q40 62 48 56"/>
  <path class="mouth flat" d="M30 58 H50"/>
  <path class="mouth frown" d="M30 62 Q40 54 50 62"/>
</svg>`;
const minis = document.createElement('div');
minis.className = 'minis';
const settings = document.createElement('div');
settings.className = 'settings';
row.append(pet, minis);
root.append(bubble, row, settings);

const host: HostClient = connectHost();
let locale = 'en';
let directory: string | null = null;
let projects: Project[] = [];
let records: SessionRow[] = [];
let openSession: SessionSnapshot | null = null;
let watchedProject: string | null = null;
let unsubscribeSessions: (() => void) | null = null;
let viewport = { width: 0, height: 0 };
let place = { x: 24, y: 80 };
let size: PetSize = 'm';
let chatter: PetChatter = 'low';
let hidden = false;
let settingsOpen = false;
let dragging = false;
let sliding = false;
let tapping = false;
let walking = false;
let celebrate: 'done' | 'fail' | null = null;
let previousActivity: PetActivity | null = null;
let line = '';
let lineSalt = 0;
let spoken: 'work' | 'wait' | 'done' | 'fail' | null = null;
let storageReady = false;
let placed = false;
let settingsStamp = '';
let saveTimer = 0;
let walkTimer = 0;
let chatterTimer = 0;
let celebrateTimer = 0;
let slideFrame = 0;
let walkFrame = 0;
let velocity = { x: 0, y: 0 };
let boxSending = false;
let pendingBox = false;

const spriteSize = (): number => (hidden ? HIDDEN_SIZE : PET_SIZES[size]);

const currentRow = (): SessionRow | null => (
  openSession ? records.find((session) => session.id === openSession?.id) ?? null : null
);

const activityOf = (): PetActivity | null => {
  const rowActivity = currentRow()?.activity ?? null;
  if (isActivity(rowActivity)) return rowActivity;
  if (!openSession) return null;
  return openSession.busy ? 'running' : 'idle';
};

const poseNow = (): PetPose => poseFor({
  dragging,
  sliding,
  tapping,
  walking,
  activity: hidden ? 'idle' : activityOf(),
  toolName: hidden ? null : currentRow()?.tool?.name ?? null,
  celebrate: hidden ? null : celebrate,
});

const sendBox = (): void => {
  pendingBox = true;
  if (boxSending) return;
  boxSending = true;
  const pump = (): void => {
    if (!pendingBox) {
      boxSending = false;
      return;
    }
    pendingBox = false;
    const pose = poseNow();
    const mood = lineMood(pose);
    const bubbleHeight = line && mood ? BUBBLE : 0;
    const box = overlayFrameFor({
      x: place.x,
      y: place.y,
      size: spriteSize(),
      bubble: bubbleHeight,
      settings: settingsOpen ? SETTINGS : 0,
      minis: hidden ? 0 : runningChildIds(records, openSession?.id ?? '', 3).length,
      focus: settingsOpen,
    });
    void host.setOverlayBox(box).then(pump, pump);
  };
  pump();
};

const paintMinis = (): void => {
  const count = hidden || !openSession ? 0 : runningChildIds(records, openSession.id, 3).length;
  while (minis.childElementCount < count) {
    const mini = document.createElement('span');
    mini.className = 'mini';
    mini.innerHTML = pet.innerHTML;
    minis.append(mini);
  }
  while (minis.childElementCount > count) minis.lastElementChild?.remove();
};

const paintSettings = (): void => {
  const stamp = `${locale}|${size}|${chatter}|${hidden}|${settingsOpen}`;
  if (stamp === settingsStamp) return;
  settingsStamp = stamp;
  settings.replaceChildren();
  settings.hidden = !settingsOpen;
  if (!settingsOpen) return;
  const text = petCopy(locale);
  const title = document.createElement('p');
  title.className = 'settings-title';
  title.textContent = text.name;
  const sizeRow = document.createElement('div');
  sizeRow.className = 'choices';
  const chatterRow = document.createElement('div');
  chatterRow.className = 'choices';
  settings.append(title, label(text.size), sizeRow, label(text.chatter), chatterRow);
  const sizes: Array<[PetSize, string]> = [['s', text.small], ['m', text.medium], ['l', text.large]];
  for (const [value, name] of sizes) {
    mountButton(sizeRow, {
      label: name,
      size: 'xs',
      variant: size === value ? 'default' : 'ghost',
      onClick: () => { size = value; paint(); save(); },
    });
  }
  const chatters: Array<[PetChatter, string]> = [['off', text.off], ['low', text.quiet], ['high', text.chatty]];
  for (const [value, name] of chatters) {
    mountButton(chatterRow, {
      label: name,
      size: 'xs',
      variant: chatter === value ? 'default' : 'ghost',
      onClick: () => { chatter = value; scheduleChatter(); paint(); save(); },
    });
  }
  const actions = document.createElement('div');
  actions.className = 'choices';
  settings.append(actions);
  mountButton(actions, {
    label: hidden ? text.show : text.hide,
    size: 'xs',
    variant: 'secondary',
    onClick: () => { hidden = !hidden; if (hidden) settingsOpen = false; paint(); save(); },
  });
  mountButton(actions, {
    label: text.close,
    size: 'xs',
    variant: 'ghost',
    onClick: () => { settingsOpen = false; paint(); },
  });
};

const label = (text: string): HTMLParagraphElement => {
  const node = document.createElement('p');
  node.className = 'settings-label';
  node.textContent = text;
  return node;
};

const speakForPose = (): void => {
  const mood = lineMood(poseNow());
  if (mood !== 'work' && mood !== 'wait' && mood !== 'done' && mood !== 'fail') return;
  if (mood === spoken) return;
  spoken = mood;
  say(mood);
};

const paint = (): void => {
  if (hidden) { line = ''; spoken = null; }
  speakForPose();
  const pose = poseNow();
  const mood = lineMood(pose);
  const text = petCopy(locale);
  pet.dataset.pose = pose;
  pet.setAttribute('aria-label', text.name);
  pet.style.width = `${spriteSize()}px`;
  pet.style.height = `${spriteSize()}px`;
  bubble.hidden = !line || !mood;
  bubble.textContent = bubble.hidden ? '' : line;
  paintMinis();
  paintSettings();
  sendBox();
};

const say = (mood: ReturnType<typeof lineMood>): void => {
  if (!mood || chatter === 'off' || hidden) {
    if (chatter === 'off' || hidden) line = '';
    return;
  }
  lineSalt += 1;
  line = petLine(locale, mood, lineSalt);
};

const save = (): void => {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    const value: Saved = { x: place.x, y: place.y, size, chatter, hidden };
    void host.storage.set(STORAGE_KEY, value).catch(() => undefined);
  }, 300);
};

const noteActivity = (): void => {
  const activity = activityOf();
  const next = nextCelebration(previousActivity, activity, currentRow()?.outcome ?? null);
  previousActivity = activity;
  if (!next || hidden) return;
  celebrate = next;
  window.clearTimeout(celebrateTimer);
  celebrateTimer = window.setTimeout(() => { celebrate = null; paint(); }, 2600);
  say(next);
};

const scheduleWalk = (): void => {
  window.clearTimeout(walkTimer);
  if (hidden || settingsOpen) return;
  const wait = (chatter === 'high' ? 7000 : 14000) + Math.random() * 5000;
  walkTimer = window.setTimeout(() => {
    if (document.hidden || hidden || dragging || sliding || settingsOpen || poseNow() !== 'idle' || viewport.width < 1) {
      scheduleWalk();
      return;
    }
    const reach = Math.max(16, viewport.width - spriteSize() - 16);
    const target = Math.round(Math.random() * reach);
    walking = true;
    const step = (): void => {
      if (!walking || document.hidden || dragging) {
        walking = false;
        paint();
        scheduleWalk();
        return;
      }
      const delta = target - place.x;
      place.x += Math.sign(delta) * Math.min(4, Math.abs(delta));
      paint();
      if (Math.abs(delta) <= 4) {
        walking = false;
        save();
        paint();
        scheduleWalk();
        return;
      }
      walkFrame = window.requestAnimationFrame(step);
    };
    walkFrame = window.requestAnimationFrame(step);
  }, wait);
};

const scheduleChatter = (): void => {
  window.clearTimeout(chatterTimer);
  if (chatter === 'off' || hidden) return;
  const wait = chatter === 'high' ? 16000 : 48000;
  chatterTimer = window.setTimeout(() => {
    if (!document.hidden && !hidden && !dragging && poseNow() === 'idle') say('idle');
    paint();
    scheduleChatter();
  }, wait);
};

const placeDefault = (): void => {
  if (placed || !storageReady || viewport.width < 1) return;
  placed = true;
  place = { x: Math.max(16, viewport.width - spriteSize() - 28), y: 72 };
  paint();
};

const readSaved = (value: unknown): void => {
  if (!value || typeof value !== 'object') return;
  const saved = value as Partial<Saved>;
  if (typeof saved.x === 'number' && Number.isFinite(saved.x)) place.x = saved.x;
  if (typeof saved.y === 'number' && Number.isFinite(saved.y)) place.y = saved.y;
  if (isSize(saved.size)) size = saved.size;
  if (isChatter(saved.chatter)) chatter = saved.chatter;
  if (saved.hidden === true) hidden = true;
  if (typeof saved.x === 'number') placed = true;
};

let drag: { screenX: number; screenY: number; x: number; y: number; moved: number } | null = null;

pet.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  try { pet.setPointerCapture(event.pointerId); } catch { /* the drag still follows the pointer when capture is refused */ }
  drag = { screenX: event.screenX, screenY: event.screenY, x: place.x, y: place.y, moved: 0 };
  dragging = true;
  sliding = false;
  walking = false;
  window.cancelAnimationFrame(slideFrame);
  window.cancelAnimationFrame(walkFrame);
  velocity = { x: 0, y: 0 };
  paint();
});

pet.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const dx = event.screenX - drag.screenX;
  const dy = event.screenY - drag.screenY;
  drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
  velocity = { x: event.movementX || dx * 0.2, y: event.movementY || dy * 0.2 };
  place = { x: drag.x + dx, y: drag.y + dy };
  paint();
});

const release = (event: PointerEvent): void => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  dragging = false;
  if (moved < 6) {
    tapping = true;
    window.setTimeout(() => { tapping = false; paint(); }, 700);
    say('tap');
    if (event.detail === 2) settingsOpen = true;
  } else {
    sliding = true;
    const coast = (): void => {
      if (!sliding || document.hidden) {
        sliding = false;
        save();
        paint();
        return;
      }
      place = { x: place.x + velocity.x, y: place.y + velocity.y };
      velocity = { x: velocity.x * 0.86, y: velocity.y * 0.86 };
      paint();
      if (Math.hypot(velocity.x, velocity.y) < 0.45) {
        sliding = false;
        save();
        paint();
        return;
      }
      slideFrame = window.requestAnimationFrame(coast);
    };
    slideFrame = window.requestAnimationFrame(coast);
  }
  paint();
  save();
};

pet.addEventListener('pointerup', release);
pet.addEventListener('pointercancel', release);
pet.addEventListener('dblclick', () => {
  settingsOpen = true;
  paint();
});
pet.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  settingsOpen = true;
  paint();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && settingsOpen) {
    settingsOpen = false;
    paint();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sliding = false;
    walking = false;
    window.cancelAnimationFrame(slideFrame);
    window.cancelAnimationFrame(walkFrame);
    return;
  }
  scheduleWalk();
  scheduleChatter();
  paint();
});

host.onReady((ready) => {
  locale = ready.locale;
  document.documentElement.lang = locale;
  document.documentElement.dir = isRightToLeftLocale(locale) ? 'rtl' : 'ltr';
  applyHostReady(ready, document.documentElement);
  if (spoken) line = petLine(locale, spoken, lineSalt);
  paint();
});

host.onOverlayViewport((next) => {
  viewport = next;
  placeDefault();
  paint();
});

const watchProject = async (): Promise<void> => {
  const projectId = projectIdForDirectory(projects, directory);
  if (projectId === watchedProject) {
    noteActivity();
    paint();
    return;
  }
  unsubscribeSessions?.();
  unsubscribeSessions = null;
  watchedProject = projectId;
  records = [];
  if (!projectId) {
    paint();
    return;
  }
  try {
    unsubscribeSessions = await host.onSessions(projectId, (snapshot) => {
      if (snapshot.projectId !== watchedProject || snapshot.state === 'error') return;
      records = snapshot.sessions.map((session) => ({
        id: session.id,
        parentId: session.parentId,
        activity: session.activity,
        outcome: session.outcome,
        tool: session.tool ? { name: session.tool.name } : null,
      }));
      noteActivity();
      paint();
    });
  } catch {
    watchedProject = null;
  }
};

host.onDirectory((next) => {
  directory = next;
  void watchProject();
});

host.onProjects((snapshot) => {
  if (snapshot.state === 'error') return;
  projects = snapshot.projects;
  void watchProject();
});

host.onSession((session) => {
  openSession = session;
  noteActivity();
  paint();
});

void host.storage.get(STORAGE_KEY).then((value) => {
  readSaved(value);
  storageReady = true;
  placeDefault();
  scheduleWalk();
  scheduleChatter();
  paint();
}, () => {
  storageReady = true;
  placeDefault();
  scheduleWalk();
  scheduleChatter();
  paint();
});

paint();
