import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { MealApiService } from '../../services/meal-api.service';
import { StorageService } from '../../services/storage.service';
import { MyRecipe, Ingredient } from '../../models/recipe';

@Component({
  selector: 'app-mine-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/mine"></ion-back-button></ion-buttons>
        <ion-title>Improve recipe</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content *ngIf="draft" class="ion-padding">
      <ion-item><ion-label position="stacked">Title</ion-label><ion-input [(ngModel)]="draft.title"></ion-input></ion-item>
      <ion-item><ion-label position="stacked">Notes</ion-label><ion-textarea [(ngModel)]="draft.notes"></ion-textarea></ion-item>
      <ion-item>
        <ion-label>Rating</ion-label>
        <ion-range [(ngModel)]="draft.rating" min="1" max="5" snaps="true" [pin]="true"></ion-range>
      </ion-item>
      <h2>Ingredients</h2>
      <ion-item *ngFor="let ingredient of draft.ingredients; let i = index">
        <ion-input [(ngModel)]="ingredient.name" [label]="'Ingredient ' + (i + 1)" labelPlacement="stacked"></ion-input>
        <ion-button slot="end" fill="clear" color="danger" (click)="draft.ingredients.splice(i, 1)">
          <ion-icon name="trash-outline"></ion-icon>
        </ion-button>
      </ion-item>
      <ion-button fill="outline" expand="block" (click)="addIngredient()">Add ingredient</ion-button>
      <h2>Steps</h2>
      <ion-item *ngFor="let step of draft.steps; let i = index">
        <ion-textarea [(ngModel)]="draft.steps[i]" [label]="'Step ' + (i + 1)" labelPlacement="stacked"></ion-textarea>
        <ion-button slot="end" fill="clear" color="danger" (click)="draft.steps.splice(i, 1)">
          <ion-icon name="trash-outline"></ion-icon>
        </ion-button>
      </ion-item>
      <ion-button fill="outline" expand="block" (click)="draft.steps.push('')">Add step</ion-button>
      <ion-button expand="block" class="save" (click)="save()">Save improved recipe</ion-button>
    </ion-content>
  `,
  styles: [`.save { margin-top: 24px; }`]
})
export class MineEditPage implements OnInit {
  draft?: MyRecipe;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: MealApiService,
    private storage: StorageService
  ) {}

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    const existing = await this.storage.myRecipes.get(id);
    if (existing) {
      this.draft = structuredClone(existing);
      return;
    }
    const base = await this.api.lookup(id);
    this.draft = {
      ...structuredClone(base),
      id: `my-${crypto.randomUUID()}`,
      baseId: base.id,
      notes: '',
      rating: 3,
      updatedAt: Date.now()
    };
  }

  addIngredient(): void {
    this.draft?.ingredients.push({ name: '', measure: '' });
  }

  async save(): Promise<void> {
    if (!this.draft) return;
    this.draft.ingredients = this.draft.ingredients.filter((item: Ingredient) => item.name.trim());
    this.draft.steps = this.draft.steps.map(step => step.trim()).filter(Boolean);
    this.draft.updatedAt = Date.now();
    await this.storage.myRecipes.save(this.draft);
    await this.router.navigate(['/tabs/mine']);
  }
}
