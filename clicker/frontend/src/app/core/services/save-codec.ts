import { GameSavePayload } from '../models/save.model';

export const SAVE_SCHEMA_VERSION = 1;

export interface SaveFile {
  schemaVersion: number;
  updatedAt: number;
  /** Set on a freshly imported save, so the reload does not count as time away. */
  imported?: boolean;
  payload: GameSavePayload;
}

const NUMBER_FIELDS = [
  'coins',
  'rebirthTokens',
  'worldShards',
  'souls',
  'divinity',
  'legacy',
  'totalClicksAllTime',
  'totalCoinsEarnedAllTime',
  'totalUpgradesPurchasedAllTime',
  'rebirthCount',
  'prestigeCount',
  'reincarnationCount',
  'ascensionCount',
  'abdicationCount'
] as const;

// JSON turns Infinity and NaN into null, so they are written as tagged strings.
const NON_FINITE_TAG = '$nonFinite';

export function serializeSave(save: SaveFile): string {
  return JSON.stringify(save, (_key, value: unknown) =>
    typeof value === 'number' && !Number.isFinite(value) ? { [NON_FINITE_TAG]: String(value) } : value
  );
}

/** Returns null for anything that is not a readable save of the current version. */
export function parseSave(text: string): SaveFile | null {
  try {
    const save: unknown = JSON.parse(text, (_key, value: unknown) =>
      isRecord(value) && typeof value[NON_FINITE_TAG] === 'string'
        ? Number(value[NON_FINITE_TAG])
        : value
    );
    return isSaveFile(save) ? save : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSaveFile(save: unknown): save is SaveFile {
  if (!isRecord(save) || save['schemaVersion'] !== SAVE_SCHEMA_VERSION) return false;
  if (!Number.isFinite(save['updatedAt'])) return false;

  const payload = save['payload'];
  if (!isRecord(payload)) return false;

  const upgrades = payload['upgrades'];
  const tasks = payload['taskCompletions'] ?? {};
  const playtime = payload['totalPlaytimeSeconds'] ?? 0;
  const autoBuy = payload['autoBuyEnabled'] ?? false;

  return (
    NUMBER_FIELDS.every(field => typeof payload[field] === 'number') &&
    typeof playtime === 'number' &&
    typeof autoBuy === 'boolean' &&
    Array.isArray(upgrades) &&
    upgrades.every(
      entry => isRecord(entry) && typeof entry['id'] === 'string' && typeof entry['owned'] === 'number'
    ) &&
    isRecord(tasks) &&
    Object.values(tasks).every(count => typeof count === 'number')
  );
}
