import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SettingsService } from './settings.service';

/** Offset so our timer notification ids cannot collide with anything else. */
const NOTIFICATION_ID_BASE = 7100;

/**
 * Device-facing side of cooking mode: keeping the screen on, and telling the
 * cook that a timer finished.
 *
 * A finished timer is announced three ways at once — vibration, sound and a
 * full-screen flash — because any single channel can be unavailable: the iPhone
 * ringer switch silences the chime, a phone on a towel swallows the buzz, and a
 * cook across the kitchen never sees the screen. Whichever lands, the message
 * gets through.
 */
@Injectable({ providedIn: 'root' })
export class CookFeedbackService {
  private wakeLock?: WakeLockSentinel;
  private audioContext?: AudioContext;
  private notificationsReady?: Promise<boolean>;
  private flashElement?: HTMLElement;

  private readonly settings = inject(SettingsService);

  private get isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  // --- Screen ---------------------------------------------------------------

  /**
   * Holds the screen awake while a recipe is open, so the step the cook is on
   * stays readable with both hands busy. Uses the native plugin on device and
   * the Screen Wake Lock API in the browser.
   */
  async keepAwake(on: boolean): Promise<void> {
    if (this.isNative) {
      try {
        const { isSupported } = await KeepAwake.isSupported();
        if (!isSupported) return;
        await (on ? KeepAwake.keepAwake() : KeepAwake.allowSleep());
      } catch {
        // Screen sleeping is a comfort problem, never a crash.
      }
      return;
    }

    try {
      if (on) {
        this.wakeLock ??= await navigator.wakeLock?.request('screen');
        this.wakeLock?.addEventListener('release', () => (this.wakeLock = undefined));
      } else {
        await this.wakeLock?.release();
        this.wakeLock = undefined;
      }
    } catch {
      // Not supported (or denied) in this browser.
    }
  }

  // --- Background notification ---------------------------------------------

  /**
   * Schedules a local notification for the moment a timer runs out, so the
   * alert still arrives when the app is backgrounded or the phone is locked.
   * Permission is requested here — on the first timer — rather than at launch.
   */
  async scheduleTimerEnd(stepIndex: number, endsAt: Date): Promise<void> {
    if (!(await this.ensureNotificationPermission())) return;
    if (endsAt.getTime() <= Date.now()) return;

    const { sound } = await this.settings.get();
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: NOTIFICATION_ID_BASE + stepIndex,
            title: 'Timer finished',
            body: `Step ${stepIndex + 1} is done — back to the kitchen.`,
            schedule: { at: endsAt, allowWhileIdle: true },
            sound: sound ? undefined : 'none'
          }
        ]
      });
    } catch {
      // Scheduling can fail if permission was revoked between calls.
    }
  }

  /** Cancels a pending timer notification (timer reset, or finished in-app). */
  async cancelTimerEnd(stepIndex: number): Promise<void> {
    try {
      await LocalNotifications.cancel({
        notifications: [{ id: NOTIFICATION_ID_BASE + stepIndex }]
      });
    } catch {
      // Nothing scheduled: fine.
    }
  }

  private async ensureNotificationPermission(): Promise<boolean> {
    if (!this.isNative) return false;
    this.notificationsReady ??= (async () => {
      try {
        let status = await LocalNotifications.checkPermissions();
        if (status.display === 'prompt' || status.display === 'prompt-with-rationale') {
          status = await LocalNotifications.requestPermissions();
        }
        return status.display === 'granted';
      } catch {
        return false;
      }
    })();
    return await this.notificationsReady;
  }

  // --- Foreground alert -----------------------------------------------------

  /** Fires the in-app alert: vibration, chime and a visible flash. */
  async timerDone(): Promise<void> {
    const { haptics, sound } = await this.settings.get();
    this.flash();
    if (haptics) await this.vibrate();
    if (sound) this.chime();
  }

  private async vibrate(): Promise<void> {
    try {
      if (this.isNative) {
        await Haptics.notification({ type: NotificationType.Success });
        return;
      }
      // Browsers: the Vibration API where it exists, otherwise nothing.
      navigator.vibrate?.([180, 90, 180]);
    } catch {
      // Device has no haptics engine.
    }
  }

  /**
   * Three short rising tones, synthesised with the Web Audio API so the app
   * ships no audio file and the chime works offline.
   */
  private chime(): void {
    try {
      this.audioContext ??= new AudioContext();
      const context = this.audioContext;
      void context.resume();

      const start = context.currentTime;
      [880, 1108, 1318].forEach((frequency, index) => {
        const at = start + index * 0.22;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + 0.22);
      });
    } catch {
      // Audio blocked until the next user gesture.
    }
  }

  /**
   * Flashes a full-screen colour wash. This is the channel that still works
   * with the ringer switch off and vibration disabled, and the one a cook
   * notices from the sink.
   */
  private flash(): void {
    if (!this.flashElement) {
      this.flashElement = document.createElement('div');
      this.flashElement.className = 'app-timer-flash';
      this.flashElement.setAttribute('aria-hidden', 'true');
      document.body.appendChild(this.flashElement);
    }
    const element = this.flashElement;
    element.classList.remove('is-flashing');
    // Force a reflow so the animation restarts on a repeated alert.
    void element.offsetWidth;
    element.classList.add('is-flashing');
    window.setTimeout(() => element.classList.remove('is-flashing'), 1600);
  }
}
