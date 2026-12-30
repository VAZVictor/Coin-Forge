import { TestBed } from '@angular/core/testing';
import { GameStateService } from './gameState.service';
import {
  CORRUPT_SAVE_KEY,
  LocalPersistenceService,
  RELOAD_PAGE,
  SAVE_KEY
} from './local-persistence.service';

const NOW = new Date('2026-01-10T12:00:00Z').getTime();

const reload = vi.fn();

function start() {
  TestBed.configureTestingModule({ providers: [{ provide: RELOAD_PAGE, useValue: reload }] });
  const game = TestBed.inject(GameStateService);
  const persistence = TestBed.inject(LocalPersistenceService);
  return { game, persistence };
}

function restart() {
  TestBed.inject(GameStateService).stopGameLoop();
  TestBed.resetTestingModule();
  return start();
}

/** Writes a save holding one Assistant (1 coin per second), made `ageSeconds` ago. */
function storeSaveAged(ageSeconds: number): void {
  const { game, persistence } = start();
  game.upgrades.update(list =>
    list.map(upgrade => (upgrade.id === 'assistant' ? { ...upgrade, owned: 1 } : upgrade))
  );
  vi.setSystemTime(NOW - ageSeconds * 1000);
  persistence.save();
  vi.setSystemTime(NOW);
}

describe('LocalPersistenceService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    TestBed.inject(GameStateService).stopGameLoop();
    TestBed.resetTestingModule();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('restores the exact state after a restart', () => {
    const { game, persistence } = start();
    game.coins.set(1234.5);
    game.rebirthTokens.set(3);
    game.taskCompletions.set({ soloActAssistant: 2 });
    game.autoBuyEnabled.set(true);
    const before = game.serializeState();
    persistence.save();

    expect(restart().game.serializeState()).toEqual(before);
  });

  it('keeps Infinity and NaN across a restart', () => {
    const { game, persistence } = start();
    game.coins.set(Infinity);
    game.totalCoinsEarnedAllTime.set(NaN);
    persistence.save();

    const loaded = restart().game;
    expect(loaded.coins()).toBe(Infinity);
    expect(loaded.totalCoinsEarnedAllTime()).toBeNaN();
  });

  it('saves every 10 seconds', () => {
    start();
    vi.advanceTimersByTime(9999);
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
    vi.advanceTimersByTime(1);
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).schemaVersion).toBe(1);
  });

  it('saves when the page is hidden or unloaded', () => {
    start();
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();

    localStorage.clear();
    window.dispatchEvent(new Event('beforeunload'));
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();
  });

  it.each(['not json', '{}', 'null', '{"schemaVersion":1,"updatedAt":1,"payload":{"coins":"5"}}'])(
    'starts fresh and keeps a copy of a corrupt save: %s',
    text => {
      localStorage.setItem(SAVE_KEY, text);
      const { game } = start();

      expect(game.coins()).toBe(0);
      expect(game.saveResolved()).toBe(true);
      expect(localStorage.getItem(CORRUPT_SAVE_KEY)).toBe(text);
    }
  );

  it('pays offline earnings for the time away', () => {
    storeSaveAged(3600);
    const { game, persistence } = restart();

    expect(game.coins()).toBeCloseTo(3600);
    expect(persistence.lastOfflineGain()).toBeCloseTo(3600);
  });

  it('caps offline earnings at 24 hours', () => {
    storeSaveAged(72 * 3600);

    expect(restart().game.coins()).toBeCloseTo(24 * 3600);
  });

  it('imports an export as the exact state, without offline earnings', () => {
    const { game, persistence } = start();
    game.coins.set(5000);
    game.souls.set(Infinity);
    game.upgrades.update(list => list.map(upgrade => ({ ...upgrade, owned: 2 })));
    const before = game.serializeState();
    const exported = persistence.exportSave();

    vi.setSystemTime(NOW + 3600_000);
    game.coins.set(1);
    expect(persistence.importSave(persistence.readExport(exported)!)).toBe(true);
    window.dispatchEvent(new Event('beforeunload'));

    expect(reload).toHaveBeenCalled();
    vi.advanceTimersByTime(0);
    vi.setSystemTime(Date.now() + 5000);
    expect(restart().game.serializeState()).toEqual(before);
  });

  it('gives a fresh game after a hard reset, then accepts the export again', () => {
    const { game, persistence } = start();
    game.coins.set(777);
    const before = game.serializeState();
    const exported = persistence.exportSave();
    persistence.save();

    expect(persistence.hardReset()).toBe(true);
    window.dispatchEvent(new Event('beforeunload'));
    const fresh = restart();
    expect(fresh.game.coins()).toBe(0);

    fresh.persistence.importSave(fresh.persistence.readExport(exported)!);
    expect(restart().game.serializeState()).toEqual(before);
  });

  it('rejects invalid import strings', () => {
    const { persistence } = start();

    for (const text of ['', 'not base64!', btoa('{}'), btoa('hello')]) {
      expect(persistence.readExport(text)).toBeNull();
    }
  });

  it('runs without storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { game, persistence } = start();

    expect(game.saveResolved()).toBe(true);
    expect(persistence.isStorageAvailable()).toBe(false);
  });
});
