import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';

@Component({
  selector: 'app-ingredient-chip',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-chip [color]="available ? 'success' : 'medium'">
      <ion-label>{{ name }}</ion-label>
      <ion-icon *ngIf="removable" name="close-circle" (click)="remove.emit(name)"></ion-icon>
    </ion-chip>
  `
})
export class IngredientChipComponent {
  @Input({ required: true }) name = '';
  @Input() available = false;
  @Input() removable = false;
  @Output() remove = new EventEmitter<string>();
}
