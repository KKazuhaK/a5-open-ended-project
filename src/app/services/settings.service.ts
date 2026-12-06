import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';

export interface Settings {
  largeText: boolean;
  highContrast: boolean;
  sound: boolean;
  haptics: boolean;
}

const STORAGE_KEY = 'settings';

const DEFAULTS: Settings = {
  largeText: false,
  highContrast: false,
  sound: true,
  haptics: true
};

/**
 * App-wide preferences, persisted with Capacitor Preferences (UserDefaults on
 * iOS, localStorage in the browser) so they survive a cold start.
 *
 * The two accessibility flags are applied as classes on <html>; the whole
 * theme reacts through CSS variables (see theme/variables.scss).
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly settings$ = new BehaviorSubject<Settings>(DEFAULTS);
  private loaded?: Promise<Settings>;

  readonly changes = this.settings$.asObservable();

  get snapshot(): Settings {
    return this.settings$.value;
  }

  /**
   * Reads stored settings once and applies them to the document. Resolves to
   * the current settings, not the startup read: later set() calls change them.
   */
  async load(): Promise<Settings> {
    this.loaded ??= this.readFromStorage();
    await this.loaded;
    return this.settings$.value;
  }

  async get(): Promise<Settings> {
    return await this.load();
  }

  async set(patch: Partial<Settings>): Promise<Settings> {
    await this.load();
    // Read after the await, so two set() calls in a row both keep their change.
    const next: Settings = { ...this.settings$.value, ...patch };
    this.settings$.next(next);
    this.apply(next);
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(next) });
    return next;
  }

  private async readFromStorage(): Promise<Settings> {
    let stored: Partial<Settings> = {};
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (value) stored = JSON.parse(value) as Partial<Settings>;
    } catch {
      // Corrupt or unavailable storage: fall back to defaults rather than
      // blocking app start.
      stored = {};
    }
    const settings: Settings = { ...DEFAULTS, ...stored };
    this.settings$.next(settings);
    this.apply(settings);
    return settings;
  }

  private apply(settings: Settings): void {
    const root = document.documentElement;
    root.classList.toggle('app-large-text', settings.largeText);
    root.classList.toggle('app-high-contrast', settings.highContrast);
  }
}
