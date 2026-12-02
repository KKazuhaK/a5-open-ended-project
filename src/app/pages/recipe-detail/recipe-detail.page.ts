import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { MealApiService } from '../../services/meal-api.service';
import { StorageService } from '../../services/storage.service';
import { Recipe } from '../../models/recipe';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { IngredientChipComponent } from '../../components/ingredient-chip/ingredient-chip.component';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [IonicModule, RouterModule, AppHeaderComponent, IngredientChipComponent],
  template: `
    <app-header [title]="recipe()?.title ?? 'Recipe'" backHref="/tabs/discover"></app-header>

    <ion-content>
      @if (recipe(); as loaded) {
        <img class="hero" [src]="loaded.thumb" [alt]="loaded.title" />

        <ion-card>
          <ion-card-header><ion-card-title>Ingredients</ion-card-title></ion-card-header>
          <ion-card-content>
            <!-- Chips mark what is already in the fridge, so the gap is the
                 first thing read rather than the whole list. -->
            @for (ingredient of loaded.ingredients; track ingredient.name) {
              <app-ingredient-chip
                [name]="ingredient.name + (ingredient.measure ? ' — ' + ingredient.measure : '')"
                [available]="isInFridge(ingredient.name)">
              </app-ingredient-chip>
            }
            @if (missingCount(); as missing) {
              <p class="missing">Missing {{ missing }} of {{ loaded.ingredients.length }}.</p>
            }
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header><ion-card-title>Steps</ion-card-title></ion-card-header>
          <ion-card-content>
            <ol>
              @for (step of loaded.steps; track $index) {
                <li>{{ step }}</li>
              }
            </ol>
          </ion-card-content>
        </ion-card>

        <div class="actions">
          <ion-button
            fill="outline"
            (click)="toggleFavorite()"
            [attr.aria-label]="favorited() ? 'Remove from favorites' : 'Save to favorites'">
            <ion-icon [name]="favorited() ? 'heart' : 'heart-outline'" slot="start" aria-hidden="true"></ion-icon>
            {{ favorited() ? 'Saved' : 'Favorite' }}
          </ion-button>
          <ion-button fill="outline" [routerLink]="['/mine/edit', loaded.id]">Improve</ion-button>
          <ion-button expand="block" [routerLink]="['/cook', loaded.id]">Start cooking</ion-button>
        </div>
      } @else {
        <div class="loading">
          @if (error()) {
            <ion-text color="danger"><p>{{ error() }}</p></ion-text>
          } @else {
            <ion-spinner name="crescent" aria-label="Loading recipe"></ion-spinner>
          }
        </div>
      }
    </ion-content>
  `,
  styles: [`
    .hero { width: 100%; max-height: 280px; object-fit: cover; }
    .actions { display: grid; gap: 8px; padding: 16px; }
    .missing { color: var(--ion-color-secondary); font-weight: 600; margin: 12px 0 0; }
    .loading { display: grid; place-items: center; padding: 48px 16px; }
  `]
})
export class RecipeDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(MealApiService);
  private readonly storage = inject(StorageService);

  // Signals: the recipe, the fridge and the favourite flag all arrive after
  // the first render, and without zone.js nothing else would redraw the view.
  readonly recipe = signal<Recipe | undefined>(undefined);
  readonly fridgeNames = signal<string[]>([]);
  readonly favorited = signal(false);
  readonly error = signal('');

  /** Fridge names, lower-cased: TheMealDB writes 'Onion' in the ingredient
      list and 'onion' inside a recipe, so an exact match misses half of them. */
  private readonly fridgeKeys = computed(
    () => new Set(this.fridgeNames().map(name => name.trim().toLowerCase()))
  );

  readonly missingCount = computed(() => {
    const recipe = this.recipe();
    if (!recipe) return 0;
    return recipe.ingredients.filter(ingredient => !this.isInFridge(ingredient.name)).length;
  });

  isInFridge(name: string): boolean {
    return this.fridgeKeys().has(name.trim().toLowerCase());
  }

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('No recipe to show.');
      return;
    }
    try {
      const [recipe, fridgeNames, favorited] = await Promise.all([
        this.api.lookup(id),
        this.storage.fridge.list(),
        this.storage.favorites.has(id)
      ]);
      this.fridgeNames.set(fridgeNames);
      this.favorited.set(favorited);
      this.recipe.set(recipe);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load this recipe.');
    }
  }

  async toggleFavorite(): Promise<void> {
    const recipe = this.recipe();
    if (!recipe) return;
    this.favorited.set(await this.storage.favorites.toggle(recipe));
  }
}
