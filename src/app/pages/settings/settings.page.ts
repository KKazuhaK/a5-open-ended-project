import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { Settings, SettingsService } from '../../services/settings.service';
import { CookFeedbackService } from '../../services/cook-feedback.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent],
  template: `
    <app-header title="Settings" backHref="/tabs/fridge" [showSettings]="false"></app-header>

    <ion-content class="ion-padding">
      @if (settings(); as current) {
      <ion-list inset="true" lines="full">
        <ion-list-header>Reading</ion-list-header>

        <ion-item>
          <ion-toggle
            [checked]="current.largeText"
            (ionChange)="update({ largeText: $any($event).detail.checked })">
            <ion-label>
              <h2>Large text</h2>
              <p>Bigger type everywhere, for reading steps from across the counter.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>

        <ion-item>
          <ion-toggle
            [checked]="current.highContrast"
            (ionChange)="update({ highContrast: $any($event).detail.checked })">
            <ion-label>
              <h2>High contrast</h2>
              <p>Stronger text and visible borders on every surface.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>

        <ion-list-header>Timer alerts</ion-list-header>

        <ion-item>
          <ion-toggle
            [checked]="current.sound"
            (ionChange)="update({ sound: $any($event).detail.checked })">
            <ion-label>
              <h2>Sound</h2>
              <p>A chime when a step timer finishes.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>

        <ion-item>
          <ion-toggle
            [checked]="current.haptics"
            (ionChange)="update({ haptics: $any($event).detail.checked })">
            <ion-label>
              <h2>Vibration</h2>
              <p>Buzz when a timer finishes. Works with the ringer switch off.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>
      </ion-list>
      }

      <ion-button expand="block" fill="outline" (click)="preview()">
        Test the timer alert
      </ion-button>

      <p class="note">
        A finished timer always flashes the screen as well, so the alert still
        lands with sound and vibration both switched off.
      </p>
    </ion-content>
  `,
  styles: [`
    /* Let the explanatory lines wrap: they are what large text is for.
       The label is slotted into ion-toggle's shadow DOM, so the wrapping has
       to be set on the exposed part, not on ion-label itself. */
    ion-toggle::part(label) {
      white-space: normal;
    }
    ion-item { --padding-top: 8px; --padding-bottom: 8px; }
    .note {
      color: var(--ion-color-medium);
      font-size: 0.9rem;
      padding: 8px 4px;
    }
    ion-button { margin-top: 16px; }
  `]
})
export class SettingsPage implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly feedback = inject(CookFeedbackService);

  // Undefined until the stored values are read: an ion-toggle created with
  // the wrong `checked` keeps showing it, so the list waits rather than
  // rendering defaults and correcting them.
  readonly settings = signal<Settings | undefined>(undefined);

  async ngOnInit(): Promise<void> {
    this.settings.set(await this.settingsService.get());
  }

  async update(patch: Partial<Settings>): Promise<void> {
    this.settings.set(await this.settingsService.set(patch));
  }

  /** Lets the user feel the alert while standing still, before they cook. */
  async preview(): Promise<void> {
    await this.feedback.timerDone();
  }
}
