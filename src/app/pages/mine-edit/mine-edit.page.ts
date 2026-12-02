import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { MealApiService } from '../../services/meal-api.service';
import { StorageService } from '../../services/storage.service';
import { MyRecipe, Ingredient } from '../../models/recipe';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';

@Component({
  selector: 'app-mine-edit',
  standalone: true,
  imports: [FormsModule, IonicModule, AppHeaderComponent],
  template: `
    <app-header title="Improve recipe" backHref="/tabs/mine"></app-header>

    <ion-content class="ion-padding">
      @if (draft(); as recipe) {
        <ion-item>
          <ion-input label="Title" labelPlacement="stacked" [(ngModel)]="recipe.title"></ion-input>
        </ion-item>
        <ion-item>
          <ion-textarea label="Notes" labelPlacement="stacked" autoGrow="true" [(ngModel)]="recipe.notes"></ion-textarea>
        </ion-item>
        <ion-item>
          <ion-label>Rating</ion-label>
          <ion-range [(ngModel)]="recipe.rating" min="1" max="5" snaps="true" [pin]="true"
            aria-label="Rating out of five"></ion-range>
        </ion-item>

        <h2>Ingredients</h2>
        @for (ingredient of recipe.ingredients; track $index) {
          <ion-item>
            <ion-input [(ngModel)]="ingredient.name" [label]="'Ingredient ' + ($index + 1)" labelPlacement="stacked"></ion-input>
            <ion-button slot="end" fill="clear" color="danger"
              (click)="removeIngredient($index)"
              [attr.aria-label]="'Remove ingredient ' + ($index + 1)">
              <ion-icon name="trash-outline" aria-hidden="true"></ion-icon>
            </ion-button>
          </ion-item>
        }
        <ion-button fill="outline" expand="block" (click)="addIngredient()">Add ingredient</ion-button>

        <h2>Steps</h2>
        @for (step of recipe.steps; track $index) {
          <ion-item>
            <ion-textarea
              [(ngModel)]="recipe.steps[$index]"
              [label]="'Step ' + ($index + 1)"
              labelPlacement="stacked"
              autoGrow="true"></ion-textarea>
            <ion-button slot="end" fill="clear" color="danger"
              (click)="removeStep($index)"
              [attr.aria-label]="'Remove step ' + ($index + 1)">
              <ion-icon name="trash-outline" aria-hidden="true"></ion-icon>
            </ion-button>
          </ion-item>
        }
        <ion-button fill="outline" expand="block" (click)="addStep()">Add step</ion-button>

        <ion-button expand="block" class="save" (click)="save()">Save improved recipe</ion-button>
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
    .save { margin-top: 24px; }
    .loading { display: grid; place-items: center; padding: 48px 16px; }
  `]
})
export class MineEditPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(MealApiService);
  private readonly storage = inject(StorageService);

  // The draft itself is a signal so the form appears once it is loaded; the
  // fields inside it are edited in place by ngModel, which is fine because
  // only this page reads them.
  readonly draft = signal<MyRecipe | undefined>(undefined);
  readonly error = signal('');

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('No recipe to improve.');
      return;
    }
    try {
      const existing = await this.storage.myRecipes.get(id);
      if (existing) {
        this.draft.set(structuredClone(existing));
        return;
      }
      // Starting from an API recipe: copy it, and keep a link back to the
      // original so the two can be told apart later.
      const base = await this.api.lookup(id);
      this.draft.set({
        ...structuredClone(base),
        id: `my-${crypto.randomUUID()}`,
        baseId: base.id,
        source: 'mine',
        notes: '',
        rating: 3,
        updatedAt: Date.now()
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load this recipe.');
    }
  }

  addIngredient(): void {
    this.draft.update(draft =>
      draft ? { ...draft, ingredients: [...draft.ingredients, { name: '', measure: '' }] } : draft
    );
  }

  removeIngredient(index: number): void {
    this.draft.update(draft =>
      draft ? { ...draft, ingredients: draft.ingredients.filter((_, i) => i !== index) } : draft
    );
  }

  addStep(): void {
    this.draft.update(draft => (draft ? { ...draft, steps: [...draft.steps, ''] } : draft));
  }

  removeStep(index: number): void {
    this.draft.update(draft =>
      draft ? { ...draft, steps: draft.steps.filter((_, i) => i !== index) } : draft
    );
  }

  async save(): Promise<void> {
    const draft = this.draft();
    if (!draft) return;
    const cleaned: MyRecipe = {
      ...draft,
      ingredients: draft.ingredients.filter((item: Ingredient) => item.name.trim()),
      steps: draft.steps.map(step => step.trim()).filter(Boolean),
      updatedAt: Date.now()
    };
    await this.storage.myRecipes.save(cleaned);
    await this.router.navigate(['/tabs/mine']);
  }
}
