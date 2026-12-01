/**
 * Which saved keys travel with an account (see docs/accounts_PLAN.md).
 * Every `studylofi.*` key must be listed in exactly one of these; a test enforces it.
 */

/** Synced across signed-in devices: your stuff and your preferences. */
export const SYNCED_KEYS = [
  // todos
  "studylofi.todo.lists",
  "studylofi.todo.activeList",
  "studylofi.todo.hideProgress",
  "studylofi.todo.focus",
  // notes
  "studylofi.notes",
  // habits
  "studylofi.habits",
  // phone home screen
  "studylofi.phone.home",
  // pets
  "studylofi.pets",
  "studylofi.pet.wallet",
  "studylofi.pet.places",
  // look
  "studylofi.theme",
  "studylofi.font",
  "studylofi.customFont",
  "studylofi.background",
  "studylofi.hour12",
  "studylofi.clock.date",
  // tools
  "studylofi.pomodoro.lengths",
  "studylofi.radio.favorites",
  "studylofi.radio.mood",
  "studylofi.radio.spotify",
  "studylofi.radio.station",
  "studylofi.radio.volume",
  "studylofi.videoWallpaper",
  "studylofi.scene",
  "studylofi.weather.unit",
  // games
  "studylofi.paint.picture",
  "studylofi.paint.progress",
  "studylofi.games.best",
  "studylofi.games.difficulty",
  "studylofi.snake.best",
  "studylofi.snake.options",
  "studylofi.blocks.best",
  "studylofi.blocks.options",
  "studylofi.sudoku.level",
  "studylofi.sudoku.game",
  "studylofi.sudoku.best",
  "studylofi.double.game",
  "studylofi.double.best",
] as const;

/** Stay on this device: tied to the screen, the room or the moment. */
export const DEVICE_KEYS = [
  "studylofi.windows", // layout depends on screen size
  "studylofi.settings.open",
  "studylofi.pet.roam",
  "studylofi.weather.place", // where this device is
  "studylofi.calendar.google", // short-lived Google Calendar access for this browser
  "studylofi.pet", // legacy single pet, migrated into studylofi.pets
  "studylofi.sketch", // drawings stay on the device, like images
  "studylofi.sync.meta", // which account this device syncs with + when each key changed
] as const;

export type SyncedKey = (typeof SYNCED_KEYS)[number];

const synced = new Set<string>(SYNCED_KEYS);
export const isSynced = (key: string): key is SyncedKey => synced.has(key);
