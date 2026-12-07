import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';

@Component({
  selector: 'app-ingredient-chip',
  standalone: true,
  imports: [IonicModule],
  template: `
    <!--
      A removable chip is one button as a whole: the small close icon alone
      would be a 20px target with no name for screen readers or keyboard.
    -->
    @if (removable) {
      <ion-chip
        [color]="available ? 'success' : 'medium'"
        role="button"
        tabindex="0"
        [attr.aria-label]="'Remove ' + name"
        (click)="remove.emit(name)"
        (keydown.enter)="remove.emit(name)"
        (keydown.space)="$event.preventDefault(); remove.emit(name)">
        <ion-label>{{ name }}</ion-label>
        <ion-icon name="close-circle" aria-hidden="true"></ion-icon>
      </ion-chip>
    } @else {
      <ion-chip [color]="available ? 'success' : 'medium'">
        <ion-label>{{ name }}</ion-label>
      </ion-chip>
    }
  `
})
export class IngredientChipComponent {
  @Input({ required: true }) name = '';
  @Input() available = false;
  @Input() removable = false;
  @Output() remove = new EventEmitter<string>();
}
