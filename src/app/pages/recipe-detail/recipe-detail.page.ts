import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { MealApiService } from '../../services/meal-api.service';
import { StorageService } from '../../services/storage.service';
import { Recipe } from '../../models/recipe';
import { IngredientChipComponent } from '../../components/ingredient-chip/ingredient-chip.component';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, IngredientChipComponent],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/discover"></ion-back-button></ion-buttons>
        <ion-title>{{ recipe?.title || 'Recipe' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content *ngIf="recipe">
      <img class="hero" [src]="recipe.thumb" [alt]="recipe.title" />
      <ion-card>
        <ion-card-header><ion-card-title>Ingredients</ion-card-title></ion-card-header>
        <ion-card-content>
          <app-ingredient-chip
            *ngFor="let ingredient of recipe.ingredients"
            [name]="ingredient.name + (ingredient.measure ? ' — ' + ingredient.measure : '')"
            [available]="fridgeNames.includes(ingredient.name)">
          </app-ingredient-chip>
        </ion-card-content>
      </ion-card>
      <ion-card>
        <ion-card-header><ion-card-title>Steps</ion-card-title></ion-card-header>
        <ion-card-content>
          <ol><li *ngFor="let step of recipe.steps">{{ step }}</li></ol>
        </ion-card-content>
      </ion-card>
      <div class="actions">
        <ion-button fill="outline" (click)="toggleFavorite()">
          <ion-icon [name]="favorited ? 'heart' : 'heart-outline'" slot="start"></ion-icon>
          {{ favorited ? 'Saved' : 'Favorite' }}
        </ion-button>
        <ion-button [routerLink]="['/mine/edit', recipe.id]">Improve</ion-button>
        <ion-button expand="block" [routerLink]="['/cook', recipe.id]">Start cooking</ion-button>
      </div>
    </ion-content>
  `,
  styles: [`
    .hero { width: 100%; max-height: 280px; object-fit: cover; }
    .actions { display: grid; gap: 8px; padding: 16px; }
  `]
})
export class RecipeDetailPage implements OnInit {
  recipe?: Recipe;
  fridgeNames: string[] = [];
  favorited = false;

  constructor(
    private route: ActivatedRoute,
    private api: MealApiService,
    private storage: StorageService
  ) {}

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    [this.recipe, this.fridgeNames, this.favorited] = await Promise.all([
      this.api.lookup(id),
      this.storage.fridge.list(),
      this.storage.favorites.has(id)
    ]);
  }

  async toggleFavorite(): Promise<void> {
    if (!this.recipe) return;
    this.favorited = await this.storage.favorites.toggle(this.recipe);
  }
}
