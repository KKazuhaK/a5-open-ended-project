import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { CookFeedbackService } from '../../services/cook-feedback.service';

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Countdown ring for a single step, with start / pause / reset.
 *
 * Reused on every step of cooking mode that mentions a duration. While it runs
 * it also asks CookFeedbackService to schedule a local notification, so the
 * alert survives the app being backgrounded or the phone being locked.
 */
@Component({
  selector: 'app-step-timer',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="timer" [class.is-done]="done()">
      <svg viewBox="0 0 120 120" class="ring" aria-hidden="true">
        <circle class="ring-track" cx="60" cy="60" [attr.r]="radius"></circle>
        <circle
          class="ring-progress"
          cx="60"
          cy="60"
          [attr.r]="radius"
          [attr.stroke-dasharray]="circumference"
          [attr.stroke-dashoffset]="dashOffset()"></circle>
      </svg>

      <div class="readout">
        <span class="clock">{{ display() }}</span>
        <span class="caption">{{ done() ? 'Done' : running() ? 'Running' : paused() ? 'Paused' : 'Ready' }}</span>
      </div>
    </div>

    <!--
      Screen-reader announcements. The clock itself is never a live region: a
      per-second announcement would talk over everything. Only the one-minute
      warning and the finish are spoken.
    -->
    <p class="sr-only" aria-live="assertive">{{ announcement() }}</p>

    <div class="controls">
      <ion-button
        class="primary"
        expand="block"
        (click)="toggle()"
        [attr.aria-label]="primaryLabel()">
        <ion-icon slot="start" [name]="running() ? 'pause' : 'play'" aria-hidden="true"></ion-icon>
        {{ primaryText() }}
      </ion-button>
      <ion-button
        fill="outline"
        (click)="reset()"
        [disabled]="!running() && remainingSeconds() === totalSeconds()"
        aria-label="Reset timer">
        <ion-icon slot="start" name="refresh" aria-hidden="true"></ion-icon>
        Reset
      </ion-button>
    </div>
  `,
  styles: [`
    .timer {
      display: grid;
      place-items: center;
      position: relative;
      margin: 4px auto 12px;
      width: 132px;
      height: 132px;
    }
    .ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
    .ring-track {
      fill: none;
      stroke: var(--ion-border-color);
      stroke-width: 9;
    }
    .ring-progress {
      fill: none;
      stroke: var(--ion-color-primary);
      stroke-width: 9;
      stroke-linecap: round;
      transition: stroke-dashoffset 0.3s linear;
    }
    .is-done .ring-progress { stroke: var(--ion-color-secondary); }
    .readout { display: grid; place-items: center; z-index: 1; }
    .clock {
      font-family: var(--app-font-display);
      font-size: 1.9rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .caption {
      font-size: 0.7rem;
      color: var(--ion-color-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }
    .controls { display: flex; gap: 8px; }
    .controls .primary { flex: 1; }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }
  `]
})
export class StepTimerComponent implements OnChanges, OnDestroy {
  /** Duration parsed out of the step text. */
  @Input({ required: true }) minutes = 1;
  /** Index of the step this timer belongs to; keys the notification. */
  @Input({ required: true }) stepIndex = 0;
  @Output() finished = new EventEmitter<void>();

  readonly radius = RING_RADIUS;
  readonly circumference = RING_CIRCUMFERENCE;

  // Signals rather than plain fields: the app runs without zone.js, so a
  // value set from setInterval or from an await has to tell the view itself.
  readonly totalSeconds = signal(60);
  readonly remainingSeconds = signal(60);
  readonly running = signal(false);
  readonly done = signal(false);
  readonly announcement = signal('');

  private readonly feedback = inject(CookFeedbackService);
  private intervalId?: number;
  private endsAt?: number;
  private warnedOneMinute = false;

  ngOnChanges(changes: SimpleChanges): void {
    // The same component is reused when the cook moves between two timed
    // steps: drop the notification queued for the step being left.
    const previousStep = changes['stepIndex']?.previousValue as number | undefined;
    if (previousStep !== undefined && previousStep !== this.stepIndex) {
      void this.feedback.cancelTimerEnd(previousStep);
    }
    if (changes['minutes'] || changes['stepIndex']) this.hardReset();
  }

  ngOnDestroy(): void {
    this.stopTicking();
    // Marks the timer stopped, so a schedule call still pending cancels itself.
    this.running.set(false);
    void this.feedback.cancelTimerEnd(this.stepIndex);
  }

  readonly display = computed(() => {
    const seconds = Math.max(0, Math.ceil(this.remainingSeconds()));
    const minutePart = Math.floor(seconds / 60);
    const secondPart = seconds % 60;
    return `${minutePart}:${String(secondPart).padStart(2, '0')}`;
  });

  readonly totalLabel = computed(() => {
    const total = Math.round(this.totalSeconds() / 60);
    return total >= 1 ? `${total} min` : `${this.totalSeconds()} sec`;
  });

  /** Stopped part-way: the next press carries on from the time left. */
  readonly paused = computed(
    () => !this.running() && !this.done() && this.remainingSeconds() < this.totalSeconds()
  );

  readonly primaryText = computed(() => {
    if (this.running()) return 'Pause';
    if (this.done()) return 'Start again';
    if (this.paused()) return 'Resume';
    return `Start ${this.totalLabel()} timer`;
  });

  /** Starts with the visible text, so voice control can name the button by what it shows. */
  readonly primaryLabel = computed(() => {
    if (this.running()) return 'Pause timer';
    if (this.done()) return `Start again, ${this.totalLabel()} timer`;
    if (this.paused()) return `Resume timer, ${this.display()} left`;
    return `Start ${this.totalLabel()} timer`;
  });

  readonly dashOffset = computed(() => {
    const total = this.totalSeconds();
    const progress = total ? this.remainingSeconds() / total : 0;
    return RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progress)));
  });

  toggle(): void {
    this.running() ? this.pause() : void this.start();
  }

  private async start(): Promise<void> {
    if (this.done()) this.hardReset();
    const resuming = this.paused();
    this.running.set(true);
    this.done.set(false);
    this.endsAt = Date.now() + this.remainingSeconds() * 1000;
    this.announcement.set(`Timer ${resuming ? 'resumed' : 'started'}, ${this.display()}.`);
    // Count down at once: on the first timer, scheduling waits for the user to
    // answer the notification permission prompt, and the clock must not stand
    // still behind it.
    this.startTicking();

    // Also alert from the background / lock screen.
    const stepIndex = this.stepIndex;
    await this.feedback.scheduleTimerEnd(stepIndex, new Date(this.endsAt));
    // While that was pending the timer may have been paused, reset, finished,
    // moved to another step or destroyed. Keep the notification only if a
    // timer is still running on this step: that is either this run, or a newer
    // one whose own schedule call (same id, queued after this one) replaces it.
    if (!this.running() || this.stepIndex !== stepIndex) {
      void this.feedback.cancelTimerEnd(stepIndex);
    }
  }

  private pause(): void {
    // Keep the exact time left, not the last tick's (up to 250 ms old).
    if (this.endsAt) this.remainingSeconds.set(Math.max(0, (this.endsAt - Date.now()) / 1000));
    this.stopTicking();
    this.running.set(false);
    this.announcement.set(`Timer paused at ${this.display()}.`);
    void this.feedback.cancelTimerEnd(this.stepIndex);
  }

  reset(): void {
    this.hardReset();
    this.announcement.set(`Timer reset to ${this.display()}.`);
  }

  private hardReset(): void {
    this.stopTicking();
    void this.feedback.cancelTimerEnd(this.stepIndex);
    this.totalSeconds.set(Math.max(5, Math.round(this.minutes * 60)));
    this.remainingSeconds.set(this.totalSeconds());
    this.running.set(false);
    this.done.set(false);
    this.warnedOneMinute = false;
    this.endsAt = undefined;
  }

  /**
   * Ticks off wall-clock time rather than counting intervals, so a throttled
   * background tab or a locked screen cannot make the timer drift long.
   */
  private startTicking(): void {
    this.stopTicking();
    this.intervalId = window.setInterval(() => this.tick(), 250);
  }

  private stopTicking(): void {
    if (this.intervalId !== undefined) window.clearInterval(this.intervalId);
    this.intervalId = undefined;
  }

  private tick(): void {
    if (!this.endsAt) return;
    const remaining = Math.max(0, (this.endsAt - Date.now()) / 1000);
    this.remainingSeconds.set(remaining);

    if (!this.warnedOneMinute && remaining <= 60 && this.totalSeconds() > 75) {
      this.warnedOneMinute = true;
      this.announcement.set('One minute left.');
    }

    if (remaining > 0) return;

    this.stopTicking();
    this.running.set(false);
    this.done.set(true);
    this.remainingSeconds.set(0);
    this.announcement.set('Timer finished.');
    // The app is in front, so cancel the queued notification and alert here.
    void this.feedback.cancelTimerEnd(this.stepIndex);
    void this.feedback.timerDone();
    this.finished.emit();
  }
}
