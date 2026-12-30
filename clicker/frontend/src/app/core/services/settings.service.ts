import { Injectable, effect, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export const SETTINGS_KEY = 'coinforge.settings.v1';

interface StoredSettings {
  muted: boolean;
  reducedMotion: boolean;
}

/** Device preferences, kept apart from the save so reset and import leave them alone. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly stored = readStoredSettings();

  /** The game has no audio yet. Any sound added later must check this flag. */
  readonly muted = signal(this.stored.muted);
  /** Adds to the operating system preference, which styles.css already respects. */
  readonly reducedMotion = signal(this.stored.reducedMotion);

  constructor() {
    const root = inject(DOCUMENT).documentElement;

    effect(() => {
      root.classList.toggle('reducedMotion', this.reducedMotion());
      try {
        localStorage.setItem(
          SETTINGS_KEY,
          JSON.stringify({ muted: this.muted(), reducedMotion: this.reducedMotion() })
        );
      } catch {
        // Storage is blocked; the preferences still apply until the page closes.
      }
    });
  }
}

function readStoredSettings(): StoredSettings {
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    return { muted: stored?.muted === true, reducedMotion: stored?.reducedMotion === true };
  } catch {
    return { muted: false, reducedMotion: false };
  }
}
