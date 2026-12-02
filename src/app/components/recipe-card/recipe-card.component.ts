import { Component, Input } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule } from '@angular/router';
import { RecipeSummary } from '../../models/recipe';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [IonicModule, RouterModule],
  template: `
    <ion-card [routerLink]="['/recipe', recipe.id]" button>
      <img [src]="recipe.thumb" [alt]="recipe.title" />
      <ion-card-header>
        <ion-card-title>{{ recipe.title }}</ion-card-title>
        @if (recipe.matched !== undefined) {
          <ion-card-subtitle>Matched {{ recipe.matched }}/{{ recipe.total }}</ion-card-subtitle>
        }
      </ion-card-header>
    </ion-card>
  `
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: RecipeSummary;
}
