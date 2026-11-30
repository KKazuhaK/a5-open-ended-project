import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  SimpleChanges,
  OnChanges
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
    <div class="timer" [class.is-done]="done">
      <svg viewBox="0 0 120 120" class="ring" aria-hidden="true">
        <circle class="ring-track" cx="60" cy="60" [attr.r]="radius"></circle>
        <circle
          class="ring-progress"
          cx="60"
          cy="60"
          [attr.r]="radius"
          [attr.stroke-dasharray]="circumference"
          [attr.stroke-dashoffset]="dashOffset"></circle>
      </svg>

      <div class="readout">
        <span class="clock">{{ display }}</span>
        <span class="caption">{{ done ? 'Done' : running ? 'Counting down' : 'Timer' }}</span>
      </div>
    </div>

    <!--
      Screen-reader announcements. The clock itself is never a live region: a
      per-second announcement would talk over everything. Only the one-minute
      warning and the finish are spoken.
    -->
    <p class="sr-only" aria-live="assertive">{{ announcement }}</p>

    <div class="controls">
      <ion-button
        expand="block"
        (click)="toggle()"
        [attr.aria-label]="running ? 'Pause timer' : done ? 'Start timer again' : 'Start timer'">
        <ion-icon slot="start" [name]="running ? 'pause' : 'play'" aria-hidden="true"></ion-icon>
        {{ running ? 'Pause' : done ? 'Start again' : 'Start ' + totalLabel + ' timer' }}
      </ion-button>
      <ion-button
        fill="outline"
        expand="block"
        (click)="reset()"
        [disabled]="!running && remainingSeconds === totalSeconds"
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
      margin: 8px auto 16px;
      width: 160px;
      height: 160px;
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
      font-size: 2.3rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .caption {
      font-size: 0.85rem;
      color: var(--ion-color-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .controls { display: grid; gap: 8px; }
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

  totalSeconds = 60;
  remainingSeconds = 60;
  running = false;
  done = false;
  announcement = '';

  private intervalId?: number;
  private endsAt?: number;
  private warnedOneMinute = false;

  constructor(private feedback: CookFeedbackService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['minutes'] || changes['stepIndex']) this.hardReset();
  }

  ngOnDestroy(): void {
    this.stopTicking();
    void this.feedback.cancelTimerEnd(this.stepIndex);
  }

  get display(): string {
    const seconds = Math.max(0, Math.ceil(this.remainingSeconds));
    const minutePart = Math.floor(seconds / 60);
    const secondPart = seconds % 60;
    return `${minutePart}:${String(secondPart).padStart(2, '0')}`;
  }

  get totalLabel(): string {
    const total = Math.round(this.totalSeconds / 60);
    return total >= 1 ? `${total} min` : `${this.totalSeconds} sec`;
  }

  get dashOffset(): number {
    const progress = this.totalSeconds ? this.remainingSeconds / this.totalSeconds : 0;
    return RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progress)));
  }

  toggle(): void {
    this.running ? this.pause() : void this.start();
  }

  private async start(): Promise<void> {
    if (this.done) this.hardReset();
    this.running = true;
    this.done = false;
    this.endsAt = Date.now() + this.remainingSeconds * 1000;
    this.announcement = `Timer started, ${this.display}.`;
    // Also alert from the background / lock screen.
    await this.feedback.scheduleTimerEnd(this.stepIndex, new Date(this.endsAt));
    this.startTicking();
  }

  private pause(): void {
    this.stopTicking();
    this.running = false;
    this.announcement = `Timer paused at ${this.display}.`;
    void this.feedback.cancelTimerEnd(this.stepIndex);
  }

  reset(): void {
    this.hardReset();
    this.announcement = `Timer reset to ${this.display}.`;
  }

  private hardReset(): void {
    this.stopTicking();
    void this.feedback.cancelTimerEnd(this.stepIndex);
    this.totalSeconds = Math.max(5, Math.round(this.minutes * 60));
    this.remainingSeconds = this.totalSeconds;
    this.running = false;
    this.done = false;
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
    this.remainingSeconds = Math.max(0, (this.endsAt - Date.now()) / 1000);

    if (!this.warnedOneMinute && this.remainingSeconds <= 60 && this.totalSeconds > 75) {
      this.warnedOneMinute = true;
      this.announcement = 'One minute left.';
    }

    if (this.remainingSeconds > 0) return;

    this.stopTicking();
    this.running = false;
    this.done = true;
    this.remainingSeconds = 0;
    this.announcement = 'Timer finished.';
    // The app is in front, so cancel the queued notification and alert here.
    void this.feedback.cancelTimerEnd(this.stepIndex);
    void this.feedback.timerDone();
    this.finished.emit();
  }
}
