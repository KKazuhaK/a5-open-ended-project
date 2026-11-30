import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule } from '@angular/router';

/**
 * Shared title bar. Every page uses it so the settings gear and the back
 * button sit in the same place throughout the app.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-buttons slot="start" *ngIf="backHref">
          <ion-back-button [defaultHref]="backHref" text="Back"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ title }}</ion-title>
        <ion-buttons slot="end" *ngIf="showSettings">
          <ion-button routerLink="/settings" aria-label="Settings">
            <ion-icon slot="icon-only" name="settings-outline" aria-hidden="true"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `
})
export class AppHeaderComponent {
  /** Text shown in the toolbar. */
  @Input({ required: true }) title = '';
  /** When set, a back button is shown with this fallback route. */
  @Input() backHref?: string;
  /** Hidden on the settings page itself. */
  @Input() showSettings = true;
}
