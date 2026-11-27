import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-cook-placeholder',
  standalone: true,
  imports: [IonicModule, RouterModule],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/discover"></ion-back-button></ion-buttons>
      <ion-title>Cooking mode</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <h1>Cooking mode integration</h1>
      <p>This route is ready for Kazuha's cook mode implementation.</p>
    </ion-content>
  `
})
export class CookPlaceholderPage {}
