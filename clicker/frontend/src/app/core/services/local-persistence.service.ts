import { DestroyRef, Injectable, InjectionToken, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { GameStateService } from './gameState.service';
import { SAVE_SCHEMA_VERSION, SaveFile, parseSave, serializeSave } from './save-codec';

export const SAVE_KEY = 'coinforge.save.v1';
export const CORRUPT_SAVE_KEY = 'coinforge.save.corrupt';
const AUTOSAVE_INTERVAL_MS = 10000;

export const RELOAD_PAGE = new InjectionToken<() => void>('reloadPage', {
  factory: () => {
    const document = inject(DOCUMENT);
    return () => document.defaultView!.location.reload();
  }
});

@Injectable({ providedIn: 'root' })
export class LocalPersistenceService {
  private readonly gameState = inject(GameStateService);
  private readonly document = inject(DOCUMENT);
  private readonly reloadPage = inject(RELOAD_PAGE);
  /** Set before a reload so the unload handlers cannot overwrite what was just stored. */
  private isSavingSuspended = false;

  /** Coins gained while the game was closed, shown once as a welcome back banner. */
  readonly lastOfflineGain = signal<number | null>(null);
  /** False when the browser refuses storage, so progress will not survive a reload. */
  readonly isStorageAvailable = signal(true);

  constructor() {
    this.load();

    const window = this.document.defaultView!;
    const autosave = setInterval(() => this.save(), AUTOSAVE_INTERVAL_MS);
    const saveNow = () => this.save();
    const saveWhenHidden = () => {
      if (this.document.visibilityState === 'hidden') this.save();
    };
    window.addEventListener('beforeunload', saveNow);
    window.addEventListener('pagehide', saveNow);
    this.document.addEventListener('visibilitychange', saveWhenHidden);

    inject(DestroyRef).onDestroy(() => {
      clearInterval(autosave);
      window.removeEventListener('beforeunload', saveNow);
      window.removeEventListener('pagehide', saveNow);
      this.document.removeEventListener('visibilitychange', saveWhenHidden);
    });
  }

  save(): void {
    if (!this.isSavingSuspended) this.write(SAVE_KEY, this.snapshot());
  }

  exportSave(): string {
    return btoa(this.snapshot());
  }

  /** Decodes an exported string, or returns null if it is not a valid save. */
  readExport(text: string): SaveFile | null {
    try {
      return parseSave(atob(text.replace(/\s/g, '')));
    } catch {
      return null;
    }
  }

  /** Replaces the stored save and reloads. An import never pays offline earnings. */
  importSave(save: SaveFile): boolean {
    const stored = this.write(SAVE_KEY, serializeSave({ ...save, updatedAt: Date.now(), imported: true }));
    if (stored) this.reloadAfterStorageChange();
    return stored;
  }

  dismissOfflineBanner(): void {
    this.lastOfflineGain.set(null);
  }

  hardReset(): boolean {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(CORRUPT_SAVE_KEY);
    } catch {
      return false;
    }
    this.reloadAfterStorageChange();
    return true;
  }

  private reloadAfterStorageChange(): void {
    this.isSavingSuspended = true;
    this.reloadPage();
  }

  private snapshot(): string {
    return serializeSave({
      schemaVersion: SAVE_SCHEMA_VERSION,
      updatedAt: Date.now(),
      payload: this.gameState.serializeState()
    });
  }

  private load(): void {
    try {
      const text = localStorage.getItem(SAVE_KEY);
      if (text === null) return;

      const save = parseSave(text);
      if (!save) {
        // Keep the unreadable text, because the next autosave replaces the main key.
        this.write(CORRUPT_SAVE_KEY, text);
        return;
      }

      this.gameState.loadState(save.payload);
      if (save.imported) {
        this.save();
        return;
      }

      const gained = this.gameState.applyOfflineProgress((Date.now() - save.updatedAt) / 1000);
      if (gained > 0) this.lastOfflineGain.set(gained);
    } catch {
      this.isStorageAvailable.set(false);
    } finally {
      this.gameState.markSaveResolved();
    }
  }

  private write(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      this.isStorageAvailable.set(true);
      return true;
    } catch {
      this.isStorageAvailable.set(false);
      return false;
    }
  }
}
