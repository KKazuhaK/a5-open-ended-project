import { Component, OnInit } from '@angular/core';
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
      <ion-list inset="true" lines="full">
        <ion-list-header>Reading</ion-list-header>

        <ion-item>
          <ion-toggle
            [checked]="settings.largeText"
            (ionChange)="update({ largeText: $any($event).detail.checked })">
            <ion-label>
              <h2>Large text</h2>
              <p>Bigger type everywhere, for reading steps from across the counter.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>

        <ion-item>
          <ion-toggle
            [checked]="settings.highContrast"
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
            [checked]="settings.sound"
            (ionChange)="update({ sound: $any($event).detail.checked })">
            <ion-label>
              <h2>Sound</h2>
              <p>A chime when a step timer finishes.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>

        <ion-item>
          <ion-toggle
            [checked]="settings.haptics"
            (ionChange)="update({ haptics: $any($event).detail.checked })">
            <ion-label>
              <h2>Vibration</h2>
              <p>Buzz when a timer finishes. Works with the ringer switch off.</p>
            </ion-label>
          </ion-toggle>
        </ion-item>
      </ion-list>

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
    .note {
      color: var(--ion-color-medium);
      font-size: 0.9rem;
      padding: 8px 4px;
    }
    ion-button { margin-top: 16px; }
  `]
})
export class SettingsPage implements OnInit {
  settings: Settings = { largeText: false, highContrast: false, sound: true, haptics: true };

  constructor(
    private settingsService: SettingsService,
    private feedback: CookFeedbackService
  ) {}

  async ngOnInit(): Promise<void> {
    this.settings = await this.settingsService.get();
  }

  async update(patch: Partial<Settings>): Promise<void> {
    this.settings = await this.settingsService.set(patch);
  }

  /** Lets the user feel the alert while standing still, before they cook. */
  async preview(): Promise<void> {
    await this.feedback.timerDone();
  }
}
