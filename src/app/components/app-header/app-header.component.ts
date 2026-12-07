import { Component, Input } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule } from '@angular/router';

/**
 * Shared title bar. Every page uses it so the settings gear and the back
 * button sit in the same place throughout the app.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IonicModule, RouterModule],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        @if (backHref) {
          <ion-buttons slot="start">
            <ion-back-button [defaultHref]="backHref" text="Back"></ion-back-button>
          </ion-buttons>
        }
        <ion-title>{{ title }}</ion-title>
        @if (showSettings) {
          <ion-buttons slot="end">
            <ion-button class="header-action" routerLink="/settings" aria-label="Settings">
              <ion-icon slot="icon-only" name="settings-outline" aria-hidden="true"></ion-icon>
            </ion-button>
          </ion-buttons>
        }
      </ion-toolbar>
    </ion-header>
  `,
  styles: [`
    /* Ionic shrinks toolbar buttons to 32px; keep them at the 44pt HIG minimum. */
    ion-back-button { --min-height: 44px; }
    ion-buttons ion-button.header-action { min-height: 44px; min-width: 44px; }
  `]
})
export class AppHeaderComponent {
  /** Text shown in the toolbar. */
  @Input({ required: true }) title = '';
  /** When set, a back button is shown with this fallback route. */
  @Input() backHref?: string;
  /** Hidden on the settings page itself. */
  @Input() showSettings = true;
}
