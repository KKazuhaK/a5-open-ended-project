import { Component, Input } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [IonicModule],
  template: `
    <div class="empty-state" role="status">
      <ion-icon [name]="icon" aria-hidden="true"></ion-icon>
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
    </div>
  `,
  styles: [`
    .empty-state { text-align: center; padding: 3rem 1rem; color: var(--ion-color-medium); }
    ion-icon { font-size: 3rem; }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'restaurant-outline';
  @Input() title = 'Nothing here';
  @Input() message = '';
}
