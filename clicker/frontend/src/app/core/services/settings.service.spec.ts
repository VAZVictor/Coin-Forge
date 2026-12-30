import { TestBed } from '@angular/core/testing';
import { SETTINGS_KEY, SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => localStorage.clear());

  it('persists the toggles and applies reduced motion', () => {
    const settings = TestBed.inject(SettingsService);
    settings.muted.set(true);
    settings.reducedMotion.set(true);
    TestBed.tick();

    expect(document.documentElement.classList.contains('reducedMotion')).toBe(true);
    TestBed.resetTestingModule();
    expect(TestBed.inject(SettingsService).muted()).toBe(true);
  });

  it('falls back to defaults for corrupt settings', () => {
    localStorage.setItem(SETTINGS_KEY, 'null{');

    expect(TestBed.inject(SettingsService).muted()).toBe(false);
  });
});
